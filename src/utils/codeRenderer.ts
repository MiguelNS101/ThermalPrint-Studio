import QRCode from 'qrcode';
import JsBarcode from 'jsbarcode';
import { BarcodeFormat } from '../types/label';

const MAX_CODE_CACHE = 150;
const qrCache = new Map<string, HTMLCanvasElement>();
const barcodeCache = new Map<string, HTMLCanvasElement>();

function setCodeCache(cache: Map<string, HTMLCanvasElement>, key: string, value: HTMLCanvasElement) {
  if (cache.size >= MAX_CODE_CACHE) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  cache.set(key, value);
}

/**
 * Generates a clean high-resolution canvas for a QR Code
 */
export async function renderQrCodeCanvas(
  data: string,
  errorCorrectionLevel: 'L' | 'M' | 'Q' | 'H' = 'M',
  color = '#000000',
  bgColor = '#ffffff',
  sizePx = 300
): Promise<HTMLCanvasElement> {
  const cacheKey = `${data}|${errorCorrectionLevel}|${color}|${bgColor}|${sizePx}`;
  if (qrCache.has(cacheKey)) {
    return qrCache.get(cacheKey)!;
  }

  const canvas = document.createElement('canvas');
  canvas.width = sizePx;
  canvas.height = sizePx;

  try {
    await QRCode.toCanvas(canvas, data || 'https://thermal.print', {
      errorCorrectionLevel,
      margin: 1,
      width: sizePx,
      color: {
        dark: color,
        light: bgColor === 'transparent' ? '#00000000' : bgColor,
      },
    });
    setCodeCache(qrCache, cacheKey, canvas);
    return canvas;
  } catch (err) {
    console.error('QR Code render error:', err);
    // Draw simple fallback error box
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#f0f0f0';
      ctx.fillRect(0, 0, sizePx, sizePx);
      ctx.fillStyle = '#000';
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Erro no QR Code', sizePx / 2, sizePx / 2);
    }
    return canvas;
  }
}

/**
 * Generates a clean high-resolution canvas for a 1D Barcode
 */
export function renderBarcodeCanvas(
  data: string,
  format: BarcodeFormat = 'CODE128',
  showText = true,
  lineColor = '#000000',
  widthPx = 400,
  heightPx = 150
): HTMLCanvasElement {
  const cacheKey = `${data}|${format}|${showText}|${lineColor}|${widthPx}|${heightPx}`;
  if (barcodeCache.has(cacheKey)) {
    return barcodeCache.get(cacheKey)!;
  }

  const canvas = document.createElement('canvas');
  canvas.width = widthPx;
  canvas.height = heightPx;

  try {
    const validData = data.trim() || '1234567890';
    JsBarcode(canvas, validData, {
      format: format,
      displayValue: showText,
      font: 'monospace',
      textAlign: 'center',
      textPosition: 'bottom',
      textMargin: 4,
      fontSize: 16,
      background: 'transparent',
      lineColor: lineColor,
      margin: 0,
      flat: true,
    });
    setCodeCache(barcodeCache, cacheKey, canvas);
    return canvas;
  } catch (err) {
    console.warn('Barcode generation warning (fallback):', err);
    // Render graceful visual placeholder
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, widthPx, heightPx);
      ctx.fillStyle = lineColor;
      // Draw placeholder bars
      const barCount = 30;
      const barW = widthPx / (barCount * 1.5);
      for (let i = 0; i < barCount; i++) {
        if (i % 2 === 0 || i % 5 === 0) {
          ctx.fillRect(i * barW * 1.5, 0, barW, heightPx - (showText ? 24 : 4));
        }
      }
      if (showText) {
        ctx.font = '14px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(data || '123456789', widthPx / 2, heightPx - 4);
      }
    }
    return canvas;
  }
}
