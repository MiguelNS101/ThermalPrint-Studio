import { DitherMode } from '../types/label';

export interface ProcessImageOptions {
  ditherMode: DitherMode;
  thresholdVal: number; // 0 - 255
  invert: boolean;
  removeBg: boolean;
  brightness: number; // -100 to 100
  contrast: number; // -100 to 100
}

/**
 * Loads an image from a dataUrl or URL into an HTMLImageElement
 */
export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = src;
  });
}

/**
 * Processes an image using thermal dithering, thresholding, contrast, and background removal
 */
export async function processThermalImage(
  imageSource: HTMLImageElement | string,
  options: ProcessImageOptions,
  targetWidth?: number,
  targetHeight?: number
): Promise<string> {
  const img = typeof imageSource === 'string' ? await loadImage(imageSource) : imageSource;
  const width = targetWidth || img.naturalWidth || img.width;
  const height = targetHeight || img.naturalHeight || img.height;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return typeof imageSource === 'string' ? imageSource : imageSource.src;

  // Draw clean source image
  ctx.drawImage(img, 0, 0, width, height);

  if (options.ditherMode === 'none' && !options.removeBg && options.brightness === 0 && options.contrast === 0 && !options.invert) {
    return canvas.toDataURL('image/png');
  }

  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  // Step 1: Contrast factor calculation
  // contrast: -100 to 100
  const factor = (259 * (options.contrast + 255)) / (255 * (259 - options.contrast));
  const brightnessOffset = options.brightness * 1.5;

  // Step 2: Grayscale + Brightness/Contrast + optional background removal
  // We'll keep a 2D luminance buffer for dithering
  const lumBuffer = new Float32Array(width * height);
  const alphaBuffer = new Uint8Array(width * height);

  for (let i = 0; i < data.length; i += 4) {
    let r = data[i];
    let g = data[i + 1];
    let b = data[i + 2];
    const a = data[i + 3];
    const pixelIndex = i / 4;

    if (a < 20) {
      // transparent pixel
      lumBuffer[pixelIndex] = 255;
      alphaBuffer[pixelIndex] = 0;
      continue;
    }

    // Apply brightness
    r = Math.min(255, Math.max(0, r + brightnessOffset));
    g = Math.min(255, Math.max(0, g + brightnessOffset));
    b = Math.min(255, Math.max(0, b + brightnessOffset));

    // Apply contrast
    r = Math.min(255, Math.max(0, factor * (r - 128) + 128));
    g = Math.min(255, Math.max(0, factor * (g - 128) + 128));
    b = Math.min(255, Math.max(0, factor * (b - 128) + 128));

    // Remove white background if requested
    if (options.removeBg && r > 235 && g > 235 && b > 235) {
      lumBuffer[pixelIndex] = 255;
      alphaBuffer[pixelIndex] = 0;
      continue;
    }

    // Standard perceived luminance
    let gray = 0.299 * r + 0.587 * g + 0.114 * b;
    if (options.invert) {
      gray = 255 - gray;
    }

    lumBuffer[pixelIndex] = gray;
    alphaBuffer[pixelIndex] = a;
  }

  // Step 3: Dithering or Thresholding
  if (options.ditherMode === 'threshold') {
    const thresh = options.thresholdVal;
    for (let i = 0; i < width * height; i++) {
      const idx = i * 4;
      if (alphaBuffer[i] === 0) {
        data[idx + 3] = 0;
        continue;
      }
      const val = lumBuffer[i] < thresh ? 0 : 255;
      data[idx] = val;
      data[idx + 1] = val;
      data[idx + 2] = val;
      data[idx + 3] = 255;
    }
  } else if (options.ditherMode === 'floyd-steinberg') {
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = y * width + x;
        if (alphaBuffer[i] === 0) continue;

        const oldPixel = lumBuffer[i];
        const newPixel = oldPixel < options.thresholdVal ? 0 : 255;
        lumBuffer[i] = newPixel;
        const quantError = oldPixel - newPixel;

        if (x + 1 < width) {
          lumBuffer[i + 1] += (quantError * 7) / 16;
        }
        if (x - 1 >= 0 && y + 1 < height) {
          lumBuffer[(y + 1) * width + (x - 1)] += (quantError * 3) / 16;
        }
        if (y + 1 < height) {
          lumBuffer[(y + 1) * width + x] += (quantError * 5) / 16;
        }
        if (x + 1 < width && y + 1 < height) {
          lumBuffer[(y + 1) * width + (x + 1)] += (quantError * 1) / 16;
        }
      }
    }

    for (let i = 0; i < width * height; i++) {
      const idx = i * 4;
      if (alphaBuffer[i] === 0) {
        data[idx + 3] = 0;
        continue;
      }
      const val = lumBuffer[i] < 128 ? 0 : 255;
      data[idx] = val;
      data[idx + 1] = val;
      data[idx + 2] = val;
      data[idx + 3] = 255;
    }
  } else if (options.ditherMode === 'atkinson') {
    // Atkinson dithering: 1/8 to 6 neighbors
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = y * width + x;
        if (alphaBuffer[i] === 0) continue;

        const oldPixel = lumBuffer[i];
        const newPixel = oldPixel < options.thresholdVal ? 0 : 255;
        lumBuffer[i] = newPixel;
        const quantError = (oldPixel - newPixel) >> 3; // divide by 8

        if (x + 1 < width) lumBuffer[i + 1] += quantError;
        if (x + 2 < width) lumBuffer[i + 2] += quantError;
        if (x - 1 >= 0 && y + 1 < height) lumBuffer[(y + 1) * width + (x - 1)] += quantError;
        if (y + 1 < height) lumBuffer[(y + 1) * width + x] += quantError;
        if (x + 1 < width && y + 1 < height) lumBuffer[(y + 1) * width + (x + 1)] += quantError;
        if (y + 2 < height) lumBuffer[(y + 2) * width + x] += quantError;
      }
    }

    for (let i = 0; i < width * height; i++) {
      const idx = i * 4;
      if (alphaBuffer[i] === 0) {
        data[idx + 3] = 0;
        continue;
      }
      const val = lumBuffer[i] < 128 ? 0 : 255;
      data[idx] = val;
      data[idx + 1] = val;
      data[idx + 2] = val;
      data[idx + 3] = 255;
    }
  } else {
    // Normal grayscale / contrast adjustment
    for (let i = 0; i < width * height; i++) {
      const idx = i * 4;
      if (alphaBuffer[i] === 0) {
        data[idx + 3] = 0;
        continue;
      }
      const val = Math.min(255, Math.max(0, lumBuffer[i]));
      data[idx] = val;
      data[idx + 1] = val;
      data[idx + 2] = val;
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
}

/**
 * Convert an HTML5 Canvas to a 1-bit monochrome raster buffer for ESC/POS thermal printers
 * Command: GS v 0 m xL xH yL yH d1...dk
 */
export function canvasToEscPosRaster(canvas: HTMLCanvasElement): Uint8Array {
  const width = canvas.width;
  const height = canvas.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new Uint8Array();

  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;

  // Width must be rounded up to multiple of 8
  const widthBytes = Math.ceil(width / 8);
  const rasterData = new Uint8Array(widthBytes * height);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const pixelIdx = (y * width + x) * 4;
      const r = data[pixelIdx];
      const g = data[pixelIdx + 1];
      const b = data[pixelIdx + 2];
      const a = data[pixelIdx + 3];

      // A dark pixel is printed (thermal dot heated = 1)
      const isBlack = a > 50 && (0.299 * r + 0.587 * g + 0.114 * b) < 128;

      if (isBlack) {
        const byteIndex = y * widthBytes + Math.floor(x / 8);
        const bitOffset = 7 - (x % 8);
        rasterData[byteIndex] |= (1 << bitOffset);
      }
    }
  }

  // Construct ESC/POS command:
  // Init: ESC @ [0x1B, 0x40]
  // Print raster bitmap: GS v 0 0 xL xH yL yH [rasterData]
  // Feed & Cut: ESC d 3 [0x1B, 0x64, 0x03] + GS V 66 0 [0x1D, 0x56, 0x42, 0x00]
  const xL = widthBytes & 0xff;
  const xH = (widthBytes >> 8) & 0xff;
  const yL = height & 0xff;
  const yH = (height >> 8) & 0xff;

  const header = new Uint8Array([
    0x1b, 0x40, // ESC @ (Initialize)
    0x1d, 0x76, 0x30, 0x00, // GS v 0 0 (Raster bit image normal mode)
    xL, xH, yL, yH
  ]);

  const footer = new Uint8Array([
    0x1b, 0x64, 0x03, // ESC d 3 (feed 3 lines)
    0x1d, 0x56, 0x42, 0x00 // GS V B 0 (Cut paper)
  ]);

  const fullPacket = new Uint8Array(header.length + rasterData.length + footer.length);
  fullPacket.set(header, 0);
  fullPacket.set(rasterData, header.length);
  fullPacket.set(footer, header.length + rasterData.length);

  return fullPacket;
}

/**
 * Calculates perceived luminance of a color string (0 - 255)
 */
export function getLuminance(color: string): number {
  if (!color || color === 'transparent') return 255;
  const c = color.trim().toLowerCase();
  if (c === '#000' || c === '#000000' || c === 'black') return 0;
  if (c === '#fff' || c === '#ffffff' || c === 'white') return 255;

  let r = 0, g = 0, b = 0;
  if (c.startsWith('#')) {
    const hex = c.slice(1);
    if (hex.length === 3) {
      r = parseInt(hex[0] + hex[0], 16);
      g = parseInt(hex[1] + hex[1], 16);
      b = parseInt(hex[2] + hex[2], 16);
    } else if (hex.length >= 6) {
      r = parseInt(hex.substring(0, 2), 16);
      g = parseInt(hex.substring(2, 4), 16);
      b = parseInt(hex.substring(4, 6), 16);
    }
  } else if (c.startsWith('rgb')) {
    const m = c.match(/\d+/g);
    if (m && m.length >= 3) {
      r = Number(m[0]);
      g = Number(m[1]);
      b = Number(m[2]);
    }
  } else {
    return 128;
  }
  return Math.round(0.299 * r + 0.587 * g + 0.114 * b);
}

/**
 * Converts any color to pure grayscale #RRGGBB
 */
export function colorToGrayscale(color: string): string {
  if (!color || color === 'transparent') return color;
  const lum = getLuminance(color);
  const hex = lum.toString(16).padStart(2, '0');
  return `#${hex}${hex}${hex}`;
}

/**
 * High contrast filter: dark colors (< threshold) become pure #000000, bright become #ffffff
 */
export function colorToHighContrast(color: string, threshold = 160): string {
  if (!color || color === 'transparent') return color;
  const lum = getLuminance(color);
  return lum < threshold ? '#000000' : '#ffffff';
}

/**
 * Inverts a color (e.g. #000000 -> #ffffff, white -> black)
 */
export function invertColor(color: string): string {
  if (!color || color === 'transparent') return color;
  const c = color.trim().toLowerCase();
  if (c === '#000' || c === '#000000' || c === 'black') return '#ffffff';
  if (c === '#fff' || c === '#ffffff' || c === 'white') return '#000000';

  let r = 0, g = 0, b = 0;
  if (c.startsWith('#')) {
    const hex = c.slice(1);
    if (hex.length === 3) {
      r = 255 - parseInt(hex[0] + hex[0], 16);
      g = 255 - parseInt(hex[1] + hex[1], 16);
      b = 255 - parseInt(hex[2] + hex[2], 16);
    } else if (hex.length >= 6) {
      r = 255 - parseInt(hex.substring(0, 2), 16);
      g = 255 - parseInt(hex.substring(2, 4), 16);
      b = 255 - parseInt(hex.substring(4, 6), 16);
    }
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  }
  return getLuminance(color) < 128 ? '#ffffff' : '#000000';
}

/**
 * Applies real-time Floyd-Steinberg error diffusion dithering directly to a canvas context.
 * Used for "Visualização de Impressão Real" (Real Thermal Print Preview).
 * Preserves transparency for die-cut shapes outside the label boundaries.
 */
export function applyFloydSteinbergToCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  threshold = 128
): void {
  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;

  // 2D luminance buffer
  const lumBuffer = new Float32Array(width * height);
  const alphaBuffer = new Uint8Array(width * height);

  for (let i = 0; i < data.length; i += 4) {
    const idx = i / 4;
    const a = data[i + 3];
    alphaBuffer[idx] = a;

    if (a < 15) {
      lumBuffer[idx] = 255;
      continue;
    }

    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    lumBuffer[idx] = 0.299 * r + 0.587 * g + 0.114 * b;
  }

  // Floyd-Steinberg error diffusion
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      if (alphaBuffer[idx] < 15) continue;

      const oldVal = lumBuffer[idx];
      // Clean paper background & deep dark ink protection: prevent spray noise on label canvas
      if (oldVal >= 245) {
        lumBuffer[idx] = 255;
        continue;
      }
      if (oldVal <= 12) {
        lumBuffer[idx] = 0;
        continue;
      }

      const newVal = oldVal < threshold ? 0 : 255;
      lumBuffer[idx] = newVal;
      const error = oldVal - newVal;

      if (x + 1 < width) {
        lumBuffer[idx + 1] += (error * 7) / 16;
      }
      if (x - 1 >= 0 && y + 1 < height) {
        lumBuffer[(y + 1) * width + (x - 1)] += (error * 3) / 16;
      }
      if (y + 1 < height) {
        lumBuffer[(y + 1) * width + x] += (error * 5) / 16;
      }
      if (x + 1 < width && y + 1 < height) {
        lumBuffer[(y + 1) * width + (x + 1)] += (error * 1) / 16;
      }
    }
  }

  // Write 1-bit thermal dots back
  for (let i = 0; i < width * height; i++) {
    const p = i * 4;
    if (alphaBuffer[i] < 15) {
      data[p + 3] = 0; // maintain die-cut transparency outside shape
      continue;
    }
    const val = lumBuffer[i] < 128 ? 0 : 255;
    data[p] = val;
    data[p + 1] = val;
    data[p + 2] = val;
    data[p + 3] = 255;
  }

  ctx.putImageData(imgData, 0, 0);
}

