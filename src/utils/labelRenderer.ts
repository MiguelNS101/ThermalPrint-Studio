import {
  LabelProject,
  CanvasElement,
  TextElement,
  ImageElement,
  BarcodeElement,
  QrCodeElement,
  IconElement,
  BorderElement,
  ShapeElement,
} from '../types/label';
import { renderBarcodeCanvas, renderQrCodeCanvas } from './codeRenderer';
import { drawThermalBorder } from './borderRenderer';
import { createLabelShapePath } from './shapeRenderer';
import { applyFloydSteinbergToCanvas } from './thermalDither';

// Bounded caches to prevent unbounded memory growth during continuous editing
const MAX_CACHE_ENTRIES = 200;
const svgCache = new Map<string, HTMLImageElement>();

function setBoundedCache<K, V>(cache: Map<K, V>, key: K, value: V) {
  if (cache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey !== undefined) {
      cache.delete(oldestKey);
    }
  }
  cache.set(key, value);
}

/**
 * Strips potentially unsafe script/event markup from imported SVG strings.
 */
export function sanitizeSvgMarkup(rawSvg: string): string {
  return (rawSvg || '')
    .replace(/<\?xml[^>]*\?>/gi, '')
    .replace(/<!DOCTYPE[^>]*>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '')
    .trim();
}

/**
 * Normalizes an SVG string (either full <svg> or inner paths) into a safe SVG data URL,
 * modifying ONLY the root <svg> opening tag so inner element dimensions are preserved.
 */
export function buildSafeSvgDataUrl(
  svgContent: string,
  color: string,
  width = 128,
  height = 128
): string {
  const w = Math.max(1, Math.round(width));
  const h = Math.max(1, Math.round(height));
  const safeColor = color || '#000000';
  let fullSvg = sanitizeSvgMarkup(svgContent);

  if (!fullSvg) {
    fullSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${w}" height="${h}" fill="${safeColor}"><circle cx="12" cy="12" r="10"/></svg>`;
  } else if (!/<svg\b/i.test(fullSvg)) {
    fullSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${w}" height="${h}" fill="${safeColor}" style="color:${safeColor}">${fullSvg.replace(/currentColor/gi, safeColor)}</svg>`;
  } else {
    fullSvg = fullSvg.replace(/currentColor/gi, safeColor);
    fullSvg = fullSvg.replace(/<svg\b[^>]*>/i, (openTag) => {
      let tag = openTag;
      if (!/\bxmlns\s*=/i.test(tag)) {
        tag = tag.replace(/<svg\b/i, '<svg xmlns="http://www.w3.org/2000/svg"');
      }
      if (/\bwidth\s*=/i.test(tag)) {
        tag = tag.replace(/\bwidth\s*=\s*["'][^"']*["']/i, `width="${w}"`);
      } else {
        tag = tag.replace(/<svg\b/i, `<svg width="${w}"`);
      }
      if (/\bheight\s*=/i.test(tag)) {
        tag = tag.replace(/\bheight\s*=\s*["'][^"']*["']/i, `height="${h}"`);
      } else {
        tag = tag.replace(/<svg\b/i, `<svg height="${h}"`);
      }
      if (!/\bviewBox\s*=/i.test(tag)) {
        tag = tag.replace(/<svg\b/i, '<svg viewBox="0 0 24 24"');
      }
      return tag;
    });
  }

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(fullSvg)}`;
}

/**
 * Loads an SVG vector into an HTMLImageElement using a reliable data URI.
 * Avoids Blob URL revocation race conditions and ensures synchronous decoded paint readiness.
 */
export function getCachedSvg(
  svgContent: string,
  color: string,
  width: number,
  height: number
): Promise<HTMLImageElement> {
  const w = Math.max(1, Math.round(width));
  const h = Math.max(1, Math.round(height));
  const safeColor = color || '#000000';
  const key = `${svgContent}|${safeColor}|${w}|${h}`;
  if (svgCache.has(key)) return Promise.resolve(svgCache.get(key)!);

  return new Promise((resolve) => {
    const dataUrl = buildSafeSvgDataUrl(svgContent, safeColor, w, h);
    const img = new Image();
    img.crossOrigin = 'anonymous';

    const handleSuccess = () => {
      setBoundedCache(svgCache, key, img);
      resolve(img);
    };

    const handleFallback = () => {
      // Safe fallback vector image that never fails to decode
      const fallbackSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 24 24" fill="${safeColor}"><circle cx="12" cy="12" r="9"/></svg>`;
      const fallbackImg = new Image();
      fallbackImg.onload = () => {
        setBoundedCache(svgCache, key, fallbackImg);
        resolve(fallbackImg);
      };
      fallbackImg.onerror = () => resolve(fallbackImg);
      fallbackImg.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(fallbackSvg)}`;
    };

    img.onload = () => {
      if ('decode' in img) {
        img
          .decode()
          .then(handleSuccess)
          .catch(() => handleSuccess());
      } else {
        handleSuccess();
      }
    };
    img.onerror = (e) => {
      console.warn('Failed to load SVG data URL, applying safe fallback:', e);
      handleFallback();
    };
    img.src = dataUrl;
  });
}

// Image bitmap cache
const imgCache = new Map<string, HTMLImageElement>();
function getCachedImage(src: string): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  if (imgCache.has(src)) return Promise.resolve(imgCache.get(src)!);

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      setBoundedCache(imgCache, src, img);
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/**
 * Substitutes placeholder patterns like {{coluna}}, {coluna}, or [coluna] using row data
 */
export function substitutePlaceholders(
  templateString: string,
  row: Record<string, string>
): string {
  if (!templateString) return '';
  return templateString.replace(/\{\{\s*([^}]+)\s*\}\}|\{\s*([^}]+)\s*\}|\[\s*([^\]]+)\s*\]/g, (match, p1, p2, p3) => {
    const rawKey = (p1 || p2 || p3 || '').trim();
    if (!rawKey) return match;
    const foundKey = Object.keys(row).find((k) => k.toLowerCase() === rawKey.toLowerCase());
    return foundKey !== undefined && row[foundKey] !== undefined ? row[foundKey] : match;
  });
}

/**
 * Renders a label project to an HTMLCanvasElement with optional element overrides (e.g. for CSV variable data)
 */
export async function renderProjectToCanvas(
  project: LabelProject,
  dpi = 203,
  elementOverrides?: Map<string, string>, // elementId -> new text/barcode/qrcode value
  monochrome1Bit = false,
  rowData?: Record<string, string> // full row dictionary for placeholder substitution like {{Nome}}
): Promise<HTMLCanvasElement> {
  const pxPerMm = dpi / 25.4;
  const widthPx = Math.round(project.widthMm * pxPerMm);
  const heightPx = Math.round(project.heightMm * pxPerMm);

  const canvas = document.createElement('canvas');
  canvas.width = widthPx;
  canvas.height = heightPx;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // Wait for web fonts if available
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await (document as any).fonts.ready;
    } catch {
      // Continue anyway
    }
  }

  ctx.clearRect(0, 0, widthPx, heightPx);

  // Background and shape die-cut clipping
  ctx.save();
  const radiusPx = (project.cornerRadiusMm || 0) * pxPerMm;
  createLabelShapePath(ctx, widthPx, heightPx, project.shape, radiusPx);
  ctx.fillStyle = project.bgColor || '#ffffff';
  ctx.fill();
  ctx.clip();

  // Sort elements
  const sorted = [...project.elements].sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0));

  for (const el of sorted) {
    if (el.hidden) continue;

    ctx.save();
    const x = el.x * pxPerMm;
    const y = el.y * pxPerMm;
    const w = el.width * pxPerMm;
    const h = el.height * pxPerMm;
    const cx = x + w / 2;
    const cy = y + h / 2;

    ctx.globalAlpha = el.opacity ?? 1;

    if (el.rotation) {
      ctx.translate(cx, cy);
      ctx.rotate((el.rotation * Math.PI) / 180);
      ctx.translate(-cx, -cy);
    }

    // Check if element has an override value from CSV or placeholder replacement
    const overrideValue = elementOverrides?.get(el.id);

    switch (el.type) {
      case 'text': {
        const textEl = el as TextElement;
        let textContent = overrideValue !== undefined ? overrideValue : textEl.text;
        if (rowData) {
          textContent = substitutePlaceholders(textContent, rowData);
        }

        ctx.fillStyle = textEl.color || '#000000';
        const fontStyle = textEl.fontStyle === 'italic' ? 'italic' : 'normal';
        const fontWeight = textEl.fontWeight || 'normal';
        const fontSizePx = Math.max(8, textEl.fontSize * (pxPerMm / 2.2));
        ctx.font = `${fontStyle} ${fontWeight} ${fontSizePx}px "${textEl.fontFamily || 'Plus Jakarta Sans'}", sans-serif`;
        ctx.textBaseline = 'top';

        const lines = textContent.split('\n');
        const lineH = fontSizePx * (textEl.lineHeight || 1.15);

        lines.forEach((line, index) => {
          const lineY = y + index * lineH;
          if (textEl.textAlign === 'center') {
            ctx.textAlign = 'center';
            ctx.fillText(line, cx, lineY);
          } else if (textEl.textAlign === 'right') {
            ctx.textAlign = 'right';
            ctx.fillText(line, x + w, lineY);
          } else {
            ctx.textAlign = 'left';
            ctx.fillText(line, x, lineY);
          }
        });
        break;
      }

      case 'image': {
        const imgEl = el as ImageElement;
        if (imgEl.src && w > 0 && h > 0) {
          try {
            const img = await getCachedImage(imgEl.src);
            if (img && img.complete && img.naturalWidth > 0) {
              ctx.imageSmoothingEnabled = false;
              ctx.drawImage(img, x, y, w, h);
              ctx.imageSmoothingEnabled = true;
            }
          } catch (err) {
            console.warn('Failed to draw image in labelRenderer:', err);
          }
        }
        break;
      }

      case 'barcode': {
        const bcEl = el as BarcodeElement;
        let barcodeData = overrideValue !== undefined ? overrideValue : bcEl.data;
        if (rowData) {
          barcodeData = substitutePlaceholders(barcodeData, rowData);
        }

        if (w > 0 && h > 0) {
          try {
            const barcodeCanvas = renderBarcodeCanvas(
              barcodeData,
              bcEl.format,
              bcEl.showText,
              bcEl.lineColor,
              Math.max(200, Math.round(w * 2)),
              Math.max(80, Math.round(h * 2))
            );
            if (barcodeCanvas) {
              ctx.imageSmoothingEnabled = false;
              ctx.drawImage(barcodeCanvas, x, y, w, h);
              ctx.imageSmoothingEnabled = true;
            }
          } catch (err) {
            console.warn('Failed to draw barcode in labelRenderer:', err);
          }
        }
        break;
      }

      case 'qrcode': {
        const qrEl = el as QrCodeElement;
        let qrData = overrideValue !== undefined ? overrideValue : qrEl.data;
        if (rowData) {
          qrData = substitutePlaceholders(qrData, rowData);
        }

        if (w > 0 && h > 0) {
          try {
            const qrCanvas = await renderQrCodeCanvas(
              qrData,
              qrEl.errorCorrectionLevel,
              qrEl.color,
              qrEl.bgColor,
              Math.max(160, Math.round(w * 2))
            );
            if (qrCanvas) {
              ctx.imageSmoothingEnabled = false;
              ctx.drawImage(qrCanvas, x, y, w, h);
              ctx.imageSmoothingEnabled = true;
            }
          } catch (err) {
            console.warn('Failed to draw qrcode in labelRenderer:', err);
          }
        }
        break;
      }

      case 'icon': {
        const iconEl = el as IconElement;
        if (w > 0 && h > 0) {
          try {
            const img = await getCachedSvg(iconEl.svgContent, iconEl.color || '#000000', w, h);
            if (img && img.complete && img.naturalWidth > 0) {
              ctx.drawImage(img, x, y, w, h);
            }
          } catch (err) {
            console.warn('Failed to draw icon in labelRenderer:', err);
          }
        }
        break;
      }

      case 'border': {
        const borderEl = el as BorderElement;
        drawThermalBorder(ctx, borderEl, x, y, w, h, pxPerMm);
        break;
      }

      case 'shape': {
        const shapeEl = el as ShapeElement;
        ctx.save();
        ctx.fillStyle = shapeEl.fill;
        ctx.strokeStyle = shapeEl.stroke;
        ctx.lineWidth = shapeEl.strokeWidth * pxPerMm;

        if (shapeEl.shapeType === 'line') {
          ctx.beginPath();
          ctx.moveTo(x, cy);
          ctx.lineTo(x + w, cy);
          ctx.stroke();
        } else if (shapeEl.shapeType === 'circle') {
          ctx.beginPath();
          ctx.ellipse(cx, cy, Math.max(0.1, w / 2), Math.max(0.1, h / 2), 0, 0, Math.PI * 2);
          ctx.fill();
          if (shapeEl.strokeWidth > 0) ctx.stroke();
        } else {
          ctx.fillRect(x, y, w, h);
          if (shapeEl.strokeWidth > 0) ctx.strokeRect(x, y, w, h);
        }
        ctx.restore();
        break;
      }
    }

    ctx.restore();
  }

  ctx.restore();

  // 1-Bit pure monochrome binarization if requested (sharp, clean black & white for thermal prints, no dithering noise)
  if (monochrome1Bit) {
    const imgData = ctx.getImageData(0, 0, widthPx, heightPx);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      // If transparent (e.g. outside die-cut shape), preserve transparency
      if (d[i + 3] < 15) {
        d[i + 3] = 0;
        continue;
      }
      const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      const val = lum < 128 ? 0 : 255;
      d[i] = val;
      d[i + 1] = val;
      d[i + 2] = val;
      d[i + 3] = 255;
    }
    ctx.putImageData(imgData, 0, 0);
  }

  return canvas;
}
