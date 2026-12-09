import { canvasToEscPosRaster } from './thermalDither';

export interface BluetoothPrinterDevice {
  device: BluetoothDevice;
  characteristic: BluetoothRemoteGATTCharacteristic;
  name: string;
}

// Well-known BLE Service UUIDs for thermal printers & BLE serial bridges
const KNOWN_SERVICES = [
  '000018f0-0000-1000-8000-00805f9b34fb', // Standard POS BLE
  'e7810a71-73ae-499d-8c15-faa9aef0c3f2',
  '49535343-fe7d-4e58-8110-999b451bc2c5', // Microchip ISSC
  '0000ff00-0000-1000-8000-00805f9b34fb',
  '0000fee7-0000-1000-8000-00805f9b34fb',
  '0000ae30-0000-1000-8000-00805f9b34fb',
];

export async function requestBluetoothPrinter(): Promise<BluetoothPrinterDevice> {
  if (!navigator.bluetooth) {
    throw new Error('Web Bluetooth não é suportado neste navegador. Utilize o Google Chrome, Edge ou Bluefy no iOS.');
  }

  const device = await navigator.bluetooth.requestDevice({
    acceptAllDevices: true,
    optionalServices: KNOWN_SERVICES,
  });

  if (!device.gatt) {
    throw new Error('GATT server não disponível no dispositivo selecionado.');
  }

  const server = await device.gatt.connect();

  // Find a writable characteristic
  let writeChar: BluetoothRemoteGATTCharacteristic | null = null;

  for (const serviceUuid of KNOWN_SERVICES) {
    try {
      const service = await server.getPrimaryService(serviceUuid);
      const characteristics = await service.getCharacteristics();
      for (const char of characteristics) {
        if (char.properties.write || char.properties.writeWithoutResponse) {
          writeChar = char;
          break;
        }
      }
      if (writeChar) break;
    } catch {
      // Continue to next service
    }
  }

  // If known services didn't match, attempt to search all services
  if (!writeChar) {
    try {
      const services = await server.getPrimaryServices();
      for (const service of services) {
        const chars = await service.getCharacteristics();
        for (const char of chars) {
          if (char.properties.write || char.properties.writeWithoutResponse) {
            writeChar = char;
            break;
          }
        }
        if (writeChar) break;
      }
    } catch (err) {
      console.warn('Falha ao listar serviços genéricos:', err);
    }
  }

  if (!writeChar) {
    throw new Error('Nenhuma característica de escrita (esc/pos) foi encontrada na impressora.');
  }

  return {
    device,
    characteristic: writeChar,
    name: device.name || 'Impressora Térmica Bluetooth',
  };
}

/**
 * Send raw binary ESC/POS data in chunks to the BLE characteristic
 */
export async function sendEscPosToPrinter(
  printer: BluetoothPrinterDevice,
  data: Uint8Array,
  onProgress?: (percent: number) => void
): Promise<void> {
  const CHUNK_SIZE = 100; // Safe MTU size for BLE packets
  const totalChunks = Math.ceil(data.length / CHUNK_SIZE);

  if (printer.device.gatt && !printer.device.gatt.connected) {
    await printer.device.gatt.connect();
  }

  for (let i = 0; i < totalChunks; i++) {
    const start = i * CHUNK_SIZE;
    const end = Math.min(start + CHUNK_SIZE, data.length);
    const chunk = data.slice(start, end);

    if (printer.characteristic.properties.writeWithoutResponse && printer.characteristic.writeValueWithoutResponse) {
      await printer.characteristic.writeValueWithoutResponse(chunk);
    } else if (printer.characteristic.writeValueWithResponse) {
      await printer.characteristic.writeValueWithResponse(chunk);
    } else {
      await printer.characteristic.writeValue(chunk);
    }

    if (onProgress) {
      onProgress(Math.round(((i + 1) / totalChunks) * 100));
    }

    // Small delay between packets to prevent buffer overflow on mini printer
    await new Promise((r) => setTimeout(r, 20));
  }
}

/**
 * Prints an HTML5 canvas directly to a Bluetooth thermal printer
 */
export async function printCanvasViaBluetooth(
  printer: BluetoothPrinterDevice,
  canvas: HTMLCanvasElement,
  onProgress?: (percent: number) => void
): Promise<void> {
  const escPosData = canvasToEscPosRaster(canvas);
  await sendEscPosToPrinter(printer, escPosData, onProgress);
}

/**
 * Feeds paper by specified gap in mm for continuous rolls
 * 8 dots per mm at 203 DPI standard thermal resolution
 */
export async function sendFeedGapToPrinter(
  printer: BluetoothPrinterDevice,
  gapMm: number
): Promise<void> {
  if (gapMm <= 0) return;
  const dots = Math.min(255, Math.max(8, Math.round(gapMm * 8)));
  // ESC J <dots>: print and feed paper by n motion units
  const feedCmd = new Uint8Array([0x1b, 0x4a, dots]);
  await sendEscPosToPrinter(printer, feedCmd);
}

/**
 * Feeds extra paper at end of job so the last label clears the tear-off cutter bar
 */
export async function sendTearOffFeed(
  printer: BluetoothPrinterDevice,
  feedMm: number = 10
): Promise<void> {
  if (feedMm <= 0) return;
  const dots = Math.min(255, Math.max(8, Math.round(feedMm * 8)));
  const feedCmd = new Uint8Array([0x1b, 0x4a, dots]);
  await sendEscPosToPrinter(printer, feedCmd);
}
