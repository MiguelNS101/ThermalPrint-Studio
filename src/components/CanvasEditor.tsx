import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useLabel } from '../context/LabelContext';
import {
  CanvasElement,
  TextElement,
  ImageElement,
  BarcodeElement,
  QrCodeElement,
  IconElement,
  BorderElement,
  ShapeElement,
} from '../types/label';
import { renderBarcodeCanvas, renderQrCodeCanvas } from '../utils/codeRenderer';
import { drawThermalBorder } from '../utils/borderRenderer';
import { createLabelShapePath, drawDieCutGuides, getShapeInfo } from '../utils/shapeRenderer';
import { applyFloydSteinbergToCanvas } from '../utils/thermalDither';
import { getCachedSvg } from '../utils/labelRenderer';
import { RulerOverlay } from './RulerOverlay';
import { Flame, Maximize2 } from 'lucide-react';

// Preload image elements cache
const imageBitmapCache = new Map<string, HTMLImageElement>();
function getImageBitmap(src: string): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  if (imageBitmapCache.has(src)) {
    return Promise.resolve(imageBitmapCache.get(src)!);
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imageBitmapCache.set(src, img);
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export interface SmartAlignmentGuide {
  type: 'x' | 'y';
  pos: number; // in mm
  source: 'center' | 'edge' | 'canvas-edge';
  label?: string;
  from?: number;
  to?: number;
}

interface DragState {
  type: 'move' | 'resize-nw' | 'resize-ne' | 'resize-se' | 'resize-sw' | 'rotate';
  elementId: string;
  startX: number; // in canvas mm
  startY: number; // in canvas mm
  initialElX: number;
  initialElY: number;
  initialElW: number;
  initialElH: number;
  initialRotation: number;
  centerX: number;
  centerY: number;
}

interface CanvasEditorProps {
  onCanvasReady?: (canvas: HTMLCanvasElement) => void;
}

export const CanvasEditor: React.FC<CanvasEditorProps> = ({ onCanvasReady }) => {
  const {
    project,
    selectedElementId,
    selectedElement,
    setSelectedElementId,
    updateElement,
    zoom,
    setZoom,
    gridSnap,
    showGuides,
    snapToGrid,
    gridSizeMm,
    showGrid,
    showRulers,
    realThermalPreview,
    toggleRealThermalPreview,
  } = useLabel();

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [smartGuides, setSmartGuides] = useState<SmartAlignmentGuide[]>([]);
  const [cursorMm, setCursorMm] = useState<{ x: number; y: number } | null>(null);

  // Multi-touch gestures tracking (Pinch-to-zoom & Multi-finger rotate)
  const activePointersRef = useRef<Map<number, { clientX: number; clientY: number }>>(new Map());
  const gestureRef = useRef<{
    initialDist: number;
    initialAngle: number;
    initialZoom: number;
    initialElRotation: number;
    elementId?: string;
  } | null>(null);
  const [gestureNotice, setGestureNotice] = useState<string | null>(null);

  // Conversion factor: screen pixels per mm
  // At zoom = 1, we set 1mm = 6 pixels for a comfortable responsive canvas workspace
  const pxPerMm = 6 * zoom;

  const canvasWidthPx = Math.round(project.widthMm * pxPerMm);
  const canvasHeightPx = Math.round(project.heightMm * pxPerMm);

  // Auto-fit label to container (especially useful on mobile)
  const fitToScreen = useCallback(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const isMobile = window.innerWidth < 768;
    const paddingX = isMobile ? 24 : 48;
    const paddingY = isMobile ? 120 : 80;
    const availW = Math.max(160, container.clientWidth - paddingX);
    const availH = Math.max(160, container.clientHeight - paddingY);
    const baseW = project.widthMm * 6;
    const baseH = project.heightMm * 6;
    const scale = Math.min(2.5, Math.max(0.4, Math.min(availW / baseW, availH / baseH) * 0.95));
    setZoom(Math.round(scale * 20) / 20);
  }, [project.widthMm, project.heightMm, setZoom]);

  // Initial fit on mobile viewport
  useEffect(() => {
    if (window.innerWidth < 768) {
      fitToScreen();
    }
  }, [project.widthMm, project.heightMm, fitToScreen]);

  // Prevent default browser viewport pinch-zoom on mobile when manipulating canvas
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleTouch = (e: TouchEvent) => {
      if (e.touches.length >= 2) {
        e.preventDefault();
      }
    };

    container.addEventListener('touchstart', handleTouch, { passive: false });
    container.addEventListener('touchmove', handleTouch, { passive: false });

    return () => {
      container.removeEventListener('touchstart', handleTouch);
      container.removeEventListener('touchmove', handleTouch);
    };
  }, []);

  // Convert client mouse/touch point to canvas mm coordinates
  const getCanvasCoords = useCallback(
    (clientX: number, clientY: number): { x: number; y: number } => {
      if (!canvasRef.current) return { x: 0, y: 0 };
      const rect = canvasRef.current.getBoundingClientRect();
      const xPx = clientX - rect.left;
      const yPx = clientY - rect.top;
      return {
        x: xPx / pxPerMm,
        y: yPx / pxPerMm,
      };
    },
    [pxPerMm]
  );

  // Render elements onto Canvas
  const drawLabel = useCallback(
    async (ctx: CanvasRenderingContext2D, widthPx: number, heightPx: number, scaleFactor: number) => {
      ctx.clearRect(0, 0, widthPx, heightPx);

      // 1. Draw Paper Background & Shape clipping
      ctx.save();
      const radiusPx = (project.cornerRadiusMm || 0) * scaleFactor;

      createLabelShapePath(ctx, widthPx, heightPx, project.shape, radiusPx);

      // Background fill
      ctx.fillStyle = project.bgColor || '#ffffff';
      ctx.fill();

      // Clip canvas to die-cut paper shape
      ctx.clip();

      // Subtle millimeter grid if enabled
      if (showGrid) {
        ctx.save();
        const step = (gridSizeMm || 1) * scaleFactor;
        // Draw crisp dots on grid intersections
        ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
        for (let gx = step; gx < widthPx; gx += step) {
          for (let gy = step; gy < heightPx; gy += step) {
            // Highlight every 5mm / 10mm intersection slightly larger
            const isMajor = Math.round(gx / scaleFactor) % 5 === 0 && Math.round(gy / scaleFactor) % 5 === 0;
            const dotSize = isMajor ? 1.5 : 1;
            ctx.fillRect(gx - dotSize / 2, gy - dotSize / 2, dotSize, dotSize);
          }
        }
        ctx.restore();
      }

      // 2. Sort elements by zIndex
      const sorted = [...project.elements].sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0));

      for (const el of sorted) {
        if (el.hidden) continue;

        ctx.save();
        const x = el.x * scaleFactor;
        const y = el.y * scaleFactor;
        const w = el.width * scaleFactor;
        const h = el.height * scaleFactor;
        const cx = x + w / 2;
        const cy = y + h / 2;

        ctx.globalAlpha = el.opacity ?? 1;

        // Apply rotation around element center
        if (el.rotation) {
          ctx.translate(cx, cy);
          ctx.rotate((el.rotation * Math.PI) / 180);
          ctx.translate(-cx, -cy);
        }

        switch (el.type) {
          case 'text': {
            const textEl = el as TextElement;
            ctx.fillStyle = textEl.color || '#000000';
            const fontStyle = textEl.fontStyle === 'italic' ? 'italic' : 'normal';
            const fontWeight = textEl.fontWeight || 'normal';
            // 1pt ≈ 1.33px * scaleFactor / 2.83
            const fontSizePx = Math.max(8, textEl.fontSize * (scaleFactor / 2.2));
            ctx.font = `${fontStyle} ${fontWeight} ${fontSizePx}px "${textEl.fontFamily || 'Plus Jakarta Sans'}", sans-serif`;
            ctx.textBaseline = 'top';

            const lines = textEl.text.split('\n');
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
            if (imgEl.src) {
              if (w > 0 && h > 0) {
                try {
                  const img = await getImageBitmap(imgEl.src);
                  if (img && img.complete && img.naturalWidth > 0) {
                    // Thermal images: crisp rendering without blurry interpolation
                    ctx.imageSmoothingEnabled = false;
                    ctx.drawImage(img, x, y, w, h);
                    ctx.imageSmoothingEnabled = true;
                  }
                } catch (err) {
                  console.warn('Could not draw image on canvas:', err);
                }
              }
            } else if (w > 0 && h > 0) {
              // Placeholder box
              ctx.strokeStyle = '#cccccc';
              ctx.lineWidth = 1;
              ctx.strokeRect(x, y, w, h);
              ctx.fillStyle = '#888888';
              ctx.font = '11px sans-serif';
              ctx.textAlign = 'center';
              ctx.fillText('Logo / Imagem', cx, cy);
            }
            break;
          }

          case 'barcode': {
            if (w > 0 && h > 0) {
              try {
                const bcEl = el as BarcodeElement;
                const barcodeCanvas = renderBarcodeCanvas(
                  bcEl.data,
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
                console.warn('Could not draw barcode on canvas:', err);
              }
            }
            break;
          }

          case 'qrcode': {
            if (w > 0 && h > 0) {
              try {
                const qrEl = el as QrCodeElement;
                const qrCanvas = await renderQrCodeCanvas(
                  qrEl.data,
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
                console.warn('Could not draw QR code on canvas:', err);
              }
            }
            break;
          }

          case 'icon': {
            if (w > 0 && h > 0) {
              const iconEl = el as IconElement;
              try {
                const img = await getCachedSvg(iconEl.svgContent, iconEl.color || '#000000', w, h);
                if (img && img.complete && img.naturalWidth > 0) {
                  ctx.drawImage(img, x, y, w, h);
                } else {
                  // Fallback outline if loading
                  ctx.strokeStyle = '#cbd5e1';
                  ctx.lineWidth = 1;
                  ctx.strokeRect(x, y, w, h);
                }
              } catch (err) {
                console.warn('Could not draw icon on canvas:', err);
              }
            }
            break;
          }

          case 'border': {
            const borderEl = el as BorderElement;
            drawThermalBorder(ctx, borderEl, x, y, w, h, scaleFactor);
            break;
          }

          case 'shape': {
            const shapeEl = el as ShapeElement;
            ctx.save();
            ctx.fillStyle = shapeEl.fill;
            ctx.strokeStyle = shapeEl.stroke;
            ctx.lineWidth = shapeEl.strokeWidth * scaleFactor;

            if (shapeEl.shapeType === 'line') {
              ctx.beginPath();
              ctx.moveTo(x, cy);
              ctx.lineTo(x + w, cy);
              ctx.stroke();
            } else if (shapeEl.shapeType === 'circle') {
              ctx.beginPath();
              ctx.ellipse(cx, cy, w / 2, h / 2, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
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

      ctx.restore(); // Restore outer clip

      // Apply real thermal printer simulation (Floyd-Steinberg dithering) if enabled
      if (realThermalPreview && canvasRef.current) {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        applyFloydSteinbergToCanvas(ctx, canvasRef.current.width, canvasRef.current.height, 128);
        ctx.restore();
      }

      // Draw Die-Cut Boundary Guides (punch holes, fold lines, and cut contours)
      drawDieCutGuides(ctx, widthPx, heightPx, project.shape, radiusPx, scaleFactor);

      // 3. Draw Active Dynamic Smart Alignment Guides (Center, Edges, Margins and Object-to-Object)
      if (showGuides && smartGuides.length > 0) {
        ctx.save();
        smartGuides.forEach((g) => {
          const guideColor =
            g.source === 'center'
              ? '#0284c7'
              : g.source === 'canvas-edge'
              ? '#10b981'
              : '#d946ef';

          ctx.strokeStyle = guideColor;
          ctx.fillStyle = guideColor;
          ctx.lineWidth = 1.5;
          ctx.setLineDash([5, 3]);

          if (g.type === 'x') {
            const xPx = g.pos * scaleFactor;
            ctx.beginPath();
            ctx.moveTo(xPx, 0);
            ctx.lineTo(xPx, heightPx);
            ctx.stroke();

            // Diamond markers at top and bottom
            ctx.setLineDash([]);
            ctx.beginPath();
            ctx.moveTo(xPx, 0);
            ctx.lineTo(xPx + 3, 5);
            ctx.lineTo(xPx, 10);
            ctx.lineTo(xPx - 3, 5);
            ctx.closePath();
            ctx.fill();

            ctx.beginPath();
            ctx.moveTo(xPx, heightPx);
            ctx.lineTo(xPx + 3, heightPx - 5);
            ctx.lineTo(xPx, heightPx - 10);
            ctx.lineTo(xPx - 3, heightPx - 5);
            ctx.closePath();
            ctx.fill();

            if (g.label) {
              ctx.font = 'bold 9px sans-serif';
              const textW = ctx.measureText(g.label).width;
              ctx.fillStyle = 'rgba(0,0,0,0.8)';
              ctx.fillRect(xPx + 4, 8, textW + 6, 13);
              ctx.fillStyle = '#ffffff';
              ctx.fillText(g.label, xPx + 7, 18);
            }
          } else {
            const yPx = g.pos * scaleFactor;
            ctx.beginPath();
            ctx.moveTo(0, yPx);
            ctx.lineTo(widthPx, yPx);
            ctx.stroke();

            // Diamond markers at left and right
            ctx.setLineDash([]);
            ctx.beginPath();
            ctx.moveTo(0, yPx);
            ctx.lineTo(5, yPx + 3);
            ctx.lineTo(10, yPx);
            ctx.lineTo(5, yPx - 3);
            ctx.closePath();
            ctx.fill();

            ctx.beginPath();
            ctx.moveTo(widthPx, yPx);
            ctx.lineTo(widthPx - 5, yPx + 3);
            ctx.lineTo(widthPx - 10, yPx);
            ctx.lineTo(widthPx - 5, yPx - 3);
            ctx.closePath();
            ctx.fill();

            if (g.label) {
              ctx.font = 'bold 9px sans-serif';
              const textW = ctx.measureText(g.label).width;
              ctx.fillStyle = 'rgba(0,0,0,0.8)';
              ctx.fillRect(8, yPx + 4, textW + 6, 13);
              ctx.fillStyle = '#ffffff';
              ctx.fillText(g.label, 11, yPx + 14);
            }
          }
        });
        ctx.restore();
      }

      // 4. Draw Selection Bounding Box & Handles
      if (selectedElement && !selectedElement.hidden) {
        ctx.save();
        const selX = selectedElement.x * scaleFactor;
        const selY = selectedElement.y * scaleFactor;
        const selW = selectedElement.width * scaleFactor;
        const selH = selectedElement.height * scaleFactor;
        const selCx = selX + selW / 2;
        const selCy = selY + selH / 2;

        if (selectedElement.rotation) {
          ctx.translate(selCx, selCy);
          ctx.rotate((selectedElement.rotation * Math.PI) / 180);
          ctx.translate(-selCx, -selCy);
        }

        // Bounding box border
        ctx.strokeStyle = '#2563eb';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(selX, selY, selW, selH);
        ctx.setLineDash([]);

        if (!selectedElement.locked) {
          // Handle style
          const handleSize = 8;
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = '#2563eb';
          ctx.lineWidth = 2;

          // Corner handles: NW, NE, SE, SW
          const corners = [
            { x: selX, y: selY }, // NW
            { x: selX + selW, y: selY }, // NE
            { x: selX + selW, y: selY + selH }, // SE
            { x: selX, y: selY + selH }, // SW
          ];

          corners.forEach((c) => {
            ctx.beginPath();
            ctx.arc(c.x, c.y, handleSize / 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          });

          // Rotation handle stalk + circle at top
          const stalkHeight = 18;
          const rotHandleY = selY - stalkHeight;
          ctx.beginPath();
          ctx.moveTo(selCx, selY);
          ctx.lineTo(selCx, rotHandleY);
          ctx.strokeStyle = '#2563eb';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(selCx, rotHandleY, handleSize / 2 + 1, 0, Math.PI * 2);
          ctx.fillStyle = '#ffffff';
          ctx.fill();
          ctx.strokeStyle = '#2563eb';
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        ctx.restore();
      }
    },
    [project, selectedElement, zoom, showGuides, smartGuides, showGrid, gridSizeMm, realThermalPreview]
  );

  // Redraw canvas whenever dependencies update
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set real canvas resolution based on devicePixelRatio for retina crispness
    const dpr = window.devicePixelRatio || 1;
    canvas.width = canvasWidthPx * dpr;
    canvas.height = canvasHeightPx * dpr;
    canvas.style.width = `${canvasWidthPx}px`;
    canvas.style.height = `${canvasHeightPx}px`;

    ctx.scale(dpr, dpr);
    drawLabel(ctx, canvasWidthPx, canvasHeightPx, pxPerMm);

    if (onCanvasReady) {
      onCanvasReady(canvas);
    }
  }, [canvasWidthPx, canvasHeightPx, pxPerMm, drawLabel, onCanvasReady]);

  // Pointer Down (Drag, Resize, Rotate, Select + Multi-touch Tracking)
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    activePointersRef.current.set(e.pointerId, { clientX: e.clientX, clientY: e.clientY });

    // Multi-touch gesture mode (2 fingers on touch screens)
    if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      const p1 = pts[0];
      const p2 = pts[1];
      const initialDist = Math.hypot(p2.clientX - p1.clientX, p2.clientY - p1.clientY);
      const initialAngle = (Math.atan2(p2.clientY - p1.clientY, p2.clientX - p1.clientX) * 180) / Math.PI;

      gestureRef.current = {
        initialDist,
        initialAngle,
        initialZoom: zoom,
        initialElRotation: selectedElement?.rotation || 0,
        elementId: selectedElement?.locked ? undefined : selectedElement?.id,
      };

      setGestureNotice(
        selectedElement && !selectedElement.locked
          ? 'Pinça: Zoom | 2 Dedos: Rotação'
          : 'Pinça: Zoom da Etiqueta'
      );

      // Cancel single finger drag
      if (dragState) {
        try {
          (e.target as HTMLElement).releasePointerCapture(e.pointerId);
        } catch {
          // Safe fallback
        }
        setDragState(null);
      }
      return;
    }

    const { x: clickMmX, y: clickMmY } = getCanvasCoords(e.clientX, e.clientY);
    const isTouch = e.pointerType === 'touch';
    // Larger threshold on touch screens (6mm vs 3.5mm) for fingertip accuracy
    const handleThresholdMm = isTouch ? 6 : 3.5;

    // Check if clicked on selected element's handles first
    if (selectedElement && !selectedElement.locked) {
      const elX = selectedElement.x;
      const elY = selectedElement.y;
      const elW = selectedElement.width;
      const elH = selectedElement.height;
      const elCx = elX + elW / 2;
      const elCy = elY + elH / 2;

      // Transform click point by inverse rotation
      let testX = clickMmX;
      let testY = clickMmY;
      if (selectedElement.rotation) {
        const rad = (-selectedElement.rotation * Math.PI) / 180;
        const dx = clickMmX - elCx;
        const dy = clickMmY - elCy;
        testX = elCx + dx * Math.cos(rad) - dy * Math.sin(rad);
        testY = elCy + dx * Math.sin(rad) + dy * Math.cos(rad);
      }

      // Check rotation handle (top stalk)
      const rotHandleDist = Math.hypot(testX - elCx, testY - (elY - 18 / pxPerMm));
      if (rotHandleDist <= handleThresholdMm) {
        setDragState({
          type: 'rotate',
          elementId: selectedElement.id,
          startX: clickMmX,
          startY: clickMmY,
          initialElX: elX,
          initialElY: elY,
          initialElW: elW,
          initialElH: elH,
          initialRotation: selectedElement.rotation || 0,
          centerX: elCx,
          centerY: elCy,
        });
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
        return;
      }

      // Check corners for resize
      const nwDist = Math.hypot(testX - elX, testY - elY);
      if (nwDist <= handleThresholdMm) {
        startResize('resize-nw', selectedElement, clickMmX, clickMmY, e);
        return;
      }
      const neDist = Math.hypot(testX - (elX + elW), testY - elY);
      if (neDist <= handleThresholdMm) {
        startResize('resize-ne', selectedElement, clickMmX, clickMmY, e);
        return;
      }
      const seDist = Math.hypot(testX - (elX + elW), testY - (elY + elH));
      if (seDist <= handleThresholdMm) {
        startResize('resize-se', selectedElement, clickMmX, clickMmY, e);
        return;
      }
      const swDist = Math.hypot(testX - elX, testY - (elY + elH));
      if (swDist <= handleThresholdMm) {
        startResize('resize-sw', selectedElement, clickMmX, clickMmY, e);
        return;
      }
    }

    // Check hit test against elements (from top z-index downwards)
    const reversed = [...project.elements]
      .filter((el) => !el.hidden)
      .sort((a, b) => (b.zIndex || 0) - (a.zIndex || 0));

    let hitElement: CanvasElement | null = null;
    for (const el of reversed) {
      const cx = el.x + el.width / 2;
      const cy = el.y + el.height / 2;
      let tx = clickMmX;
      let ty = clickMmY;

      if (el.rotation) {
        const rad = (-el.rotation * Math.PI) / 180;
        const dx = clickMmX - cx;
        const dy = clickMmY - cy;
        tx = cx + dx * Math.cos(rad) - dy * Math.sin(rad);
        ty = cy + dx * Math.sin(rad) + dy * Math.cos(rad);
      }

      if (tx >= el.x && tx <= el.x + el.width && ty >= el.y && ty <= el.y + el.height) {
        hitElement = el;
        break;
      }
    }

    if (hitElement) {
      setSelectedElementId(hitElement.id);
      if (!hitElement.locked) {
        setDragState({
          type: 'move',
          elementId: hitElement.id,
          startX: clickMmX,
          startY: clickMmY,
          initialElX: hitElement.x,
          initialElY: hitElement.y,
          initialElW: hitElement.width,
          initialElH: hitElement.height,
          initialRotation: hitElement.rotation || 0,
          centerX: hitElement.x + hitElement.width / 2,
          centerY: hitElement.y + hitElement.height / 2,
        });
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
      }
    } else {
      setSelectedElementId(null);
    }
  };

  const startResize = (
    type: DragState['type'],
    el: CanvasElement,
    startX: number,
    startY: number,
    e: React.PointerEvent<HTMLCanvasElement>
  ) => {
    setDragState({
      type,
      elementId: el.id,
      startX,
      startY,
      initialElX: el.x,
      initialElY: el.y,
      initialElW: el.width,
      initialElH: el.height,
      initialRotation: el.rotation || 0,
      centerX: el.x + el.width / 2,
      centerY: el.y + el.height / 2,
    });
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  // Pointer Move (Apply Drag/Resize/Rotate with snap to grid, magnetic center, and multi-touch gestures)
  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointersRef.current.has(e.pointerId)) {
      activePointersRef.current.set(e.pointerId, { clientX: e.clientX, clientY: e.clientY });
    }

    // Handle 2-finger multi-touch gestures (Pinch-to-zoom & Multi-finger rotate)
    if (activePointersRef.current.size >= 2 && gestureRef.current) {
      const pts = Array.from(activePointersRef.current.values());
      const p1 = pts[0];
      const p2 = pts[1];
      const currDist = Math.hypot(p2.clientX - p1.clientX, p2.clientY - p1.clientY);
      const currAngle = (Math.atan2(p2.clientY - p1.clientY, p2.clientX - p1.clientX) * 180) / Math.PI;

      // 1. Pinch-to-zoom
      if (gestureRef.current.initialDist > 10) {
        const ratio = currDist / gestureRef.current.initialDist;
        const targetZoom = Math.min(2.5, Math.max(0.4, Math.round(gestureRef.current.initialZoom * ratio * 20) / 20));
        setZoom(targetZoom);
      }

      // 2. Multi-finger rotate element (if an unlocked element is selected)
      if (gestureRef.current.elementId) {
        const angleDiff = currAngle - gestureRef.current.initialAngle;
        let nextRot = Math.round((gestureRef.current.initialElRotation + angleDiff) % 360);
        if (nextRot < 0) nextRot += 360;

        // Angle snapping (0, 45, 90, 180, 270)
        if (gridSnap || snapToGrid) {
          const snapAngles = [0, 45, 90, 180, 270, 360];
          for (const sa of snapAngles) {
            if (Math.abs(nextRot - sa) < 5) {
              nextRot = sa % 360;
              break;
            }
          }
        }

        updateElement(gestureRef.current.elementId, { rotation: nextRot });
        setGestureNotice(`Zoom: ${Math.round(zoom * 100)}% · Rotação: ${nextRot}°`);
      } else {
        setGestureNotice(`Zoom: ${Math.round(zoom * 100)}%`);
      }
      return;
    }

    const { x: currMmX, y: currMmY } = getCanvasCoords(e.clientX, e.clientY);
    setCursorMm({ x: Math.round(currMmX * 10) / 10, y: Math.round(currMmY * 10) / 10 });

    if (!dragState) return;

    const deltaX = currMmX - dragState.startX;
    const deltaY = currMmY - dragState.startY;

    if (dragState.type === 'move') {
      let nextX = dragState.initialElX + deltaX;
      let nextY = dragState.initialElY + deltaY;

      // 1. Snap to Grid (mm steps)
      if (snapToGrid) {
        const step = gridSizeMm || 1;
        nextX = Math.round(nextX / step) * step;
        nextY = Math.round(nextY / step) * step;
      }

      // 2. Magnetic snap to center & margins
      const elW = dragState.initialElW;
      const elH = dragState.initialElH;
      const elMidX = nextX + elW / 2;
      const elMidY = nextY + elH / 2;
      const labelMidX = project.widthMm / 2;
      const labelMidY = project.heightMm / 2;
      // 2. Dynamic Smart Alignment Guides (Canvas Center & Other Objects)
      const guides: SmartAlignmentGuide[] = [];
      const snapDist = 1.2; // mm snap threshold

      if (showGuides || gridSnap || snapToGrid) {
        // A. Canvas Center X & Y
        if (Math.abs(elMidX - labelMidX) < snapDist) {
          nextX = labelMidX - elW / 2;
          guides.push({ type: 'x', pos: labelMidX, source: 'center', label: 'Centro X' });
        }
        if (Math.abs(elMidY - labelMidY) < snapDist) {
          nextY = labelMidY - elH / 2;
          guides.push({ type: 'y', pos: labelMidY, source: 'center', label: 'Centro Y' });
        }

        // B. Canvas Edges & Margins (0mm, project.widthMm, and 2mm safe zone)
        if (Math.abs(nextX) < snapDist) {
          nextX = 0;
          guides.push({ type: 'x', pos: 0, source: 'canvas-edge', label: 'Borda Esq' });
        } else if (Math.abs(nextX - 2) < snapDist) {
          nextX = 2;
          guides.push({ type: 'x', pos: 2, source: 'canvas-edge', label: 'Margem 2mm' });
        }

        if (Math.abs(nextX + elW - project.widthMm) < snapDist) {
          nextX = project.widthMm - elW;
          guides.push({ type: 'x', pos: project.widthMm, source: 'canvas-edge', label: 'Borda Dir' });
        } else if (Math.abs(nextX + elW - (project.widthMm - 2)) < snapDist) {
          nextX = project.widthMm - 2 - elW;
          guides.push({ type: 'x', pos: project.widthMm - 2, source: 'canvas-edge', label: 'Margem 2mm' });
        }

        if (Math.abs(nextY) < snapDist) {
          nextY = 0;
          guides.push({ type: 'y', pos: 0, source: 'canvas-edge', label: 'Borda Topo' });
        } else if (Math.abs(nextY - 2) < snapDist) {
          nextY = 2;
          guides.push({ type: 'y', pos: 2, source: 'canvas-edge', label: 'Margem 2mm' });
        }

        if (Math.abs(nextY + elH - project.heightMm) < snapDist) {
          nextY = project.heightMm - elH;
          guides.push({ type: 'y', pos: project.heightMm, source: 'canvas-edge', label: 'Borda Base' });
        } else if (Math.abs(nextY + elH - (project.heightMm - 2)) < snapDist) {
          nextY = project.heightMm - 2 - elH;
          guides.push({ type: 'y', pos: project.heightMm - 2, source: 'canvas-edge', label: 'Margem 2mm' });
        }

        // C. Dynamic alignment to other elements on the label
        const otherElements = project.elements.filter(
          (other) => other.id !== dragState.elementId && !other.hidden
        );

        for (const other of otherElements) {
          const oMidX = other.x + other.width / 2;
          const oMidY = other.y + other.height / 2;
          const oLeft = other.x;
          const oRight = other.x + other.width;
          const oTop = other.y;
          const oBottom = other.y + other.height;

          // Horizontal alignment checks (X axis)
          // Center-to-center
          if (Math.abs(nextX + elW / 2 - oMidX) < snapDist) {
            nextX = oMidX - elW / 2;
            guides.push({ type: 'x', pos: oMidX, source: 'center', label: 'Centro' });
          }
          // Left-to-left
          else if (Math.abs(nextX - oLeft) < snapDist) {
            nextX = oLeft;
            guides.push({ type: 'x', pos: oLeft, source: 'edge', label: 'Alinhado Esq' });
          }
          // Right-to-right
          else if (Math.abs(nextX + elW - oRight) < snapDist) {
            nextX = oRight - elW;
            guides.push({ type: 'x', pos: oRight, source: 'edge', label: 'Alinhado Dir' });
          }
          // Abutment: Left-to-Right
          else if (Math.abs(nextX - oRight) < snapDist) {
            nextX = oRight;
            guides.push({ type: 'x', pos: oRight, source: 'edge', label: 'Encostado' });
          }
          // Abutment: Right-to-Left
          else if (Math.abs(nextX + elW - oLeft) < snapDist) {
            nextX = oLeft - elW;
            guides.push({ type: 'x', pos: oLeft, source: 'edge', label: 'Encostado' });
          }

          // Vertical alignment checks (Y axis)
          // Center-to-center
          if (Math.abs(nextY + elH / 2 - oMidY) < snapDist) {
            nextY = oMidY - elH / 2;
            guides.push({ type: 'y', pos: oMidY, source: 'center', label: 'Centro' });
          }
          // Top-to-top
          else if (Math.abs(nextY - oTop) < snapDist) {
            nextY = oTop;
            guides.push({ type: 'y', pos: oTop, source: 'edge', label: 'Alinhado Topo' });
          }
          // Bottom-to-bottom
          else if (Math.abs(nextY + elH - oBottom) < snapDist) {
            nextY = oBottom - elH;
            guides.push({ type: 'y', pos: oBottom, source: 'edge', label: 'Alinhado Base' });
          }
          // Stacking: Top-to-Bottom
          else if (Math.abs(nextY - oBottom) < snapDist) {
            nextY = oBottom;
            guides.push({ type: 'y', pos: oBottom, source: 'edge', label: 'Abaixo' });
          }
          // Stacking: Bottom-to-Top
          else if (Math.abs(nextY + elH - oTop) < snapDist) {
            nextY = oTop - elH;
            guides.push({ type: 'y', pos: oTop, source: 'edge', label: 'Acima' });
          }
        }
      }

      setSmartGuides(guides);

      updateElement(dragState.elementId, {
        x: Math.round(nextX * 10) / 10,
        y: Math.round(nextY * 10) / 10,
      });
    } else if (dragState.type === 'rotate') {
      // Calculate angle from element center to cursor
      const angleRad = Math.atan2(currMmY - dragState.centerY, currMmX - dragState.centerX);
      let deg = Math.round((angleRad * 180) / Math.PI + 90);
      if (deg < 0) deg += 360;

      // Snap to 0, 45, 90, 180, 270 if close
      if (gridSnap || snapToGrid) {
        const snapAngles = [0, 45, 90, 180, 270, 360];
        for (const sa of snapAngles) {
          if (Math.abs(deg - sa) < 4) {
            deg = sa % 360;
            break;
          }
        }
      }

      updateElement(dragState.elementId, { rotation: deg });
    } else if (dragState.type.startsWith('resize')) {
      const minSize = 2; // mm
      let nextW = dragState.initialElW;
      let nextH = dragState.initialElH;
      let nextX = dragState.initialElX;
      let nextY = dragState.initialElY;

      if (dragState.type === 'resize-se') {
        nextW = Math.max(minSize, dragState.initialElW + deltaX);
        nextH = Math.max(minSize, dragState.initialElH + deltaY);
      } else if (dragState.type === 'resize-sw') {
        const wDelta = -deltaX;
        nextW = Math.max(minSize, dragState.initialElW + wDelta);
        nextX = dragState.initialElX + (dragState.initialElW - nextW);
        nextH = Math.max(minSize, dragState.initialElH + deltaY);
      } else if (dragState.type === 'resize-ne') {
        nextW = Math.max(minSize, dragState.initialElW + deltaX);
        const hDelta = -deltaY;
        nextH = Math.max(minSize, dragState.initialElH + hDelta);
        nextY = dragState.initialElY + (dragState.initialElH - nextH);
      } else if (dragState.type === 'resize-nw') {
        const wDelta = -deltaX;
        nextW = Math.max(minSize, dragState.initialElW + wDelta);
        nextX = dragState.initialElX + (dragState.initialElW - nextW);
        const hDelta = -deltaY;
        nextH = Math.max(minSize, dragState.initialElH + hDelta);
        nextY = dragState.initialElY + (dragState.initialElH - nextH);
      }

      if (snapToGrid) {
        const step = gridSizeMm || 1;
        nextW = Math.max(minSize, Math.max(step, Math.round(nextW / step) * step));
        nextH = Math.max(minSize, Math.max(step, Math.round(nextH / step) * step));
        nextX = Math.round(nextX / step) * step;
        nextY = Math.round(nextY / step) * step;
      }

      // Safeguard finite numbers
      if (Number.isFinite(nextX) && Number.isFinite(nextY) && Number.isFinite(nextW) && Number.isFinite(nextH)) {
        updateElement(dragState.elementId, {
          x: Math.round(nextX * 10) / 10,
          y: Math.round(nextY * 10) / 10,
          width: Math.max(minSize, Math.round(nextW * 10) / 10),
          height: Math.max(minSize, Math.round(nextH * 10) / 10),
        });
      }
    }
  };

  // Pointer Up & Cancel
  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size < 2) {
      gestureRef.current = null;
      setGestureNotice(null);
    }

    if (dragState) {
      try {
        (e.target as HTMLElement).releasePointerCapture(e.pointerId);
      } catch {
        // Safe fallback
      }
      setDragState(null);
      setSmartGuides([]);
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative flex-1 flex flex-col items-center justify-center p-4 sm:p-8 bg-neutral-100 overflow-auto select-none min-h-[420px] touch-none"
    >
      {/* Floating Multi-touch Gesture Notice HUD */}
      {gestureNotice && (
        <div className="absolute top-12 left-1/2 -translate-x-1/2 z-30 px-3.5 py-1.5 bg-neutral-900/90 backdrop-blur-md text-white text-xs font-mono rounded-full shadow-lg pointer-events-none flex items-center gap-2 animate-in fade-in zoom-in-95 duration-100 border border-neutral-700">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping shrink-0" />
          <span className="font-semibold">{gestureNotice}</span>
        </div>
      )}

      {/* Dimension & Shape Badge */}
      <div className="absolute top-2.5 left-2 sm:left-4 flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs font-mono text-neutral-600 bg-white/90 backdrop-blur-sm px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg border border-neutral-200 shadow-xs pointer-events-none z-10 max-w-[calc(100vw-16px)] overflow-hidden">
        <span>{project.widthMm} × {project.heightMm} mm</span>
        <span className="text-neutral-300">|</span>
        <span className="font-semibold text-neutral-800 flex items-center gap-1 font-sans truncate">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 inline-block shrink-0" />
          {getShapeInfo(project.shape).badge}
        </span>
        <span className="text-neutral-300 hidden sm:inline">|</span>
        <span className="hidden sm:inline">{Math.round(project.widthMm * 8)} × {Math.round(project.heightMm * 8)} px</span>
        {selectedElement && (
          <>
            <span className="text-neutral-300 hidden md:inline">|</span>
            <span className="text-blue-600 font-medium hidden md:inline truncate">
              Sel: {selectedElement.width}×{selectedElement.height}mm {selectedElement.rotation ? `(${selectedElement.rotation}°)` : ''}
            </span>
          </>
        )}
      </div>

      {/* Real Thermal Print Preview Notice Banner */}
      {realThermalPreview && (
        <div className="absolute top-11 sm:top-3 right-2 sm:right-4 flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs font-medium text-amber-950 bg-amber-50/95 border border-amber-300 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg shadow-xs z-10 backdrop-blur-xs">
          <Flame className="w-3.5 h-3.5 text-amber-600 fill-amber-500 animate-pulse shrink-0" />
          <span className="hidden xs:inline">Visualização Térmica Real</span>
          <span className="xs:hidden">Térmico Real</span>
          <button
            onClick={toggleRealThermalPreview}
            className="ml-1 text-[10px] sm:text-[11px] text-amber-800 hover:text-amber-950 underline font-semibold cursor-pointer"
          >
            Sair
          </button>
        </div>
      )}

      {/* Zoom & Quick Controls floating bar - elevated above mobile bottom bar */}
      <div className="absolute bottom-[68px] md:bottom-3 right-2 sm:right-4 flex items-center gap-1 bg-white/95 backdrop-blur-sm p-1 rounded-xl border border-neutral-200 shadow-md z-10 select-none">
        <button
          onClick={() => setZoom((z) => Math.max(0.4, Math.round((z - 0.25) * 100) / 100))}
          className="w-8 h-8 flex items-center justify-center text-sm font-bold text-neutral-700 hover:bg-neutral-100 rounded-lg transition-colors cursor-pointer"
          title="Diminuir Zoom"
          aria-label="Diminuir Zoom"
        >
          -
        </button>
        <span className="text-xs font-mono text-neutral-600 px-1 min-w-[42px] text-center">
          {Math.round(zoom * 100)}%
        </span>
        <button
          onClick={() => setZoom((z) => Math.min(2.5, Math.round((z + 0.25) * 100) / 100))}
          className="w-8 h-8 flex items-center justify-center text-sm font-bold text-neutral-700 hover:bg-neutral-100 rounded-lg transition-colors cursor-pointer"
          title="Aumentar Zoom"
          aria-label="Aumentar Zoom"
        >
          +
        </button>

        <button
          onClick={fitToScreen}
          className="px-2 py-1.5 rounded-lg text-xs font-medium text-neutral-700 hover:text-neutral-900 hover:bg-neutral-100 transition-colors cursor-pointer flex items-center gap-1 min-h-[32px]"
          title="Ajustar à Tela"
        >
          <Maximize2 className="w-3.5 h-3.5" />
          <span className="hidden xs:inline">Ajustar</span>
        </button>

        <div className="h-4 w-px bg-neutral-200 mx-0.5" />

        <button
          onClick={toggleRealThermalPreview}
          className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer min-h-[32px] ${
            realThermalPreview
              ? 'bg-amber-500 text-white font-medium shadow-2xs'
              : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
          }`}
          title="Alternar Visualização de Impressão Real com Dithering Floyd-Steinberg"
        >
          <Flame className={`w-3.5 h-3.5 ${realThermalPreview ? 'fill-white text-white' : 'text-amber-500'}`} />
          <span className="hidden sm:inline">Dithering</span>
        </button>
      </div>

      {/* Canvas Paper Container with realistic die-cut silhouette drop-shadow */}
      <div
        className="relative transition-transform duration-75 ease-out"
        style={{
          width: canvasWidthPx,
          height: canvasHeightPx,
          marginTop: showRulers ? 24 : 0,
          marginLeft: showRulers ? 24 : 0,
          filter:
            'drop-shadow(0 15px 25px rgba(0, 0, 0, 0.12)) drop-shadow(0 4px 6px rgba(0, 0, 0, 0.05))',
        }}
        onPointerLeave={() => setCursorMm(null)}
      >
        {/* Millimeter Ruler Overlay */}
        {showRulers && (
          <RulerOverlay
            widthMm={project.widthMm}
            heightMm={project.heightMm}
            pxPerMm={pxPerMm}
            selectedElement={selectedElement}
            cursorMm={cursorMm}
          />
        )}

        {/* Physical Paper Notch Mark for Mini Roll realism */}
        <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-4 h-1 bg-neutral-300 rounded-b-sm pointer-events-none" />

        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="block w-full h-full cursor-crosshair touch-none"
        />
      </div>
    </div>
  );
};
