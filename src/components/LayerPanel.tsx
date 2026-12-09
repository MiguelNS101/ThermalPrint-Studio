import React, { useState, useRef } from 'react';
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
import {
  Eye,
  EyeOff,
  Lock,
  Unlock,
  ChevronUp,
  ChevronDown,
  ArrowUpToLine,
  ArrowDownToLine,
  Trash2,
  Copy,
  Type,
  Image as ImageIcon,
  Barcode,
  QrCode,
  Smile,
  Square,
  Minus,
  Layers,
  GripVertical,
} from 'lucide-react';

export const LayerPanel: React.FC = () => {
  const {
    project,
    selectedElementId,
    setSelectedElementId,
    bringToFront,
    sendToBack,
    moveLayer,
    toggleElementVisibility,
    toggleElementLock,
    removeElement,
    duplicateElement,
    reorderElements,
  } = useLabel();

  // Layers ordered from top to bottom (visual order: top layer is index 0)
  const sortedLayers = [...project.elements].sort((a, b) => (b.zIndex || 0) - (a.zIndex || 0));

  // Drag and Drop States
  const [draggedElementId, setDraggedElementId] = useState<string | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [isPointerDragging, setIsPointerDragging] = useState(false);

  const itemRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const activePointerIdRef = useRef<number | null>(null);
  const dragStartIndexRef = useRef<number | null>(null);

  // Commit reorder helper: converts visual top-to-bottom order to zIndex base-to-top order
  const commitReorder = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return;
    const reordered = [...sortedLayers];
    const [movedItem] = reordered.splice(fromIndex, 1);
    reordered.splice(toIndex, 0, movedItem);

    // sortedLayers is visual top to bottom (highest zIndex at index 0)
    // reorderElements expects base-to-top (index 0 has lowest zIndex)
    const newOrderIds = [...reordered].reverse().map((item) => item.id);
    reorderElements(newOrderIds);

    if (navigator.vibrate) {
      try {
        navigator.vibrate([15, 30]);
      } catch {
        // Safe fallback
      }
    }
  };

  // --- Touch / Pointer Events (Grip Handle) ---
  const handlePointerDown = (e: React.PointerEvent, elementId: string, index: number) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();

    activePointerIdRef.current = e.pointerId;
    dragStartIndexRef.current = index;
    setDraggedElementId(elementId);
    setDragOverIndex(index);
    setIsPointerDragging(true);

    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {
      // Safe fallback
    }

    if (navigator.vibrate) {
      try {
        navigator.vibrate(20);
      } catch {
        // Safe fallback
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isPointerDragging || activePointerIdRef.current !== e.pointerId) return;

    // Detect which item the pointer is hovering over
    let newHoverIndex = dragOverIndex;
    for (let i = 0; i < sortedLayers.length; i++) {
      const el = sortedLayers[i];
      const domNode = itemRefs.current.get(el.id);
      if (domNode) {
        const rect = domNode.getBoundingClientRect();
        if (e.clientY >= rect.top && e.clientY <= rect.bottom) {
          newHoverIndex = i;
          break;
        } else if (i === 0 && e.clientY < rect.top) {
          newHoverIndex = 0;
          break;
        } else if (i === sortedLayers.length - 1 && e.clientY > rect.bottom) {
          newHoverIndex = sortedLayers.length - 1;
          break;
        }
      }
    }

    if (newHoverIndex !== null && newHoverIndex !== dragOverIndex) {
      setDragOverIndex(newHoverIndex);
      if (navigator.vibrate) {
        try {
          navigator.vibrate(10);
        } catch {
          // Safe fallback
        }
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isPointerDragging || activePointerIdRef.current !== e.pointerId) return;

    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // Safe fallback
    }

    if (dragStartIndexRef.current !== null && dragOverIndex !== null) {
      commitReorder(dragStartIndexRef.current, dragOverIndex);
    }

    setIsPointerDragging(false);
    setDraggedElementId(null);
    setDragOverIndex(null);
    activePointerIdRef.current = null;
    dragStartIndexRef.current = null;
  };

  // --- HTML5 Drag Events (for Desktop Mouse) ---
  const handleHtml5DragStart = (e: React.DragEvent, elementId: string, index: number) => {
    e.dataTransfer.setData('text/plain', elementId);
    e.dataTransfer.effectAllowed = 'move';
    setDraggedElementId(elementId);
    dragStartIndexRef.current = index;
    setDragOverIndex(index);
  };

  const handleHtml5DragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleHtml5Drop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    if (dragStartIndexRef.current !== null && dragStartIndexRef.current !== dropIndex) {
      commitReorder(dragStartIndexRef.current, dropIndex);
    }
    setDraggedElementId(null);
    setDragOverIndex(null);
    dragStartIndexRef.current = null;
  };

  const handleHtml5DragEnd = () => {
    setDraggedElementId(null);
    setDragOverIndex(null);
    dragStartIndexRef.current = null;
  };

  const getElementIcon = (el: CanvasElement) => {
    switch (el.type) {
      case 'text':
        return <Type className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />;
      case 'image':
        return <ImageIcon className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />;
      case 'barcode':
        return <Barcode className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />;
      case 'qrcode':
        return <QrCode className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />;
      case 'icon':
        return <Smile className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />;
      case 'border':
        return <Square className="w-3.5 h-3.5 text-neutral-600 dark:text-neutral-300 shrink-0" />;
      case 'shape':
        return <Minus className="w-3.5 h-3.5 text-neutral-600 dark:text-neutral-300 shrink-0" />;
      default:
        return <Layers className="w-3.5 h-3.5 text-neutral-400 shrink-0" />;
    }
  };

  const getElementLabel = (el: CanvasElement) => {
    switch (el.type) {
      case 'text':
        return (el as TextElement).text || 'Texto';
      case 'image':
        return (el as ImageElement).name || 'Imagem / Logo';
      case 'barcode':
        return `Cód: ${(el as BarcodeElement).data}`;
      case 'qrcode':
        return `QR: ${(el as QrCodeElement).data.substring(0, 16)}`;
      case 'icon':
        return (el as IconElement).iconId || 'Ícone';
      case 'border':
        return `Moldura ${(el as BorderElement).borderStyle}`;
      case 'shape':
        return `Linha / Forma`;
      default:
        return 'Elemento';
    }
  };

  if (project.elements.length === 0) {
    return (
      <div className="p-6 text-center text-neutral-400 dark:text-neutral-500 text-xs">
        <Layers className="w-8 h-8 mx-auto mb-2 opacity-40" />
        <p>Nenhuma camada no design.</p>
        <p className="text-[11px] mt-1 text-neutral-400 dark:text-neutral-500">Adicione textos, códigos ou imagens pela barra.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-hidden text-xs select-none">
      {/* Header Info with Reordering Hint */}
      <div className="p-2.5 px-3 border-b border-neutral-100 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/70 flex items-center justify-between text-neutral-600 dark:text-neutral-400 text-[11px] shrink-0">
        <div className="flex items-center gap-1.5 font-medium text-neutral-700 dark:text-neutral-300">
          <GripVertical className="w-3.5 h-3.5 text-neutral-400 dark:text-neutral-500" />
          <span>{sortedLayers.length} camadas · Arraste para reordenar</span>
        </div>
        <span className="text-[10px] text-neutral-400 dark:text-neutral-500 font-mono">Topo ➔ Base</span>
      </div>

      {/* Active dragging notification bar */}
      {isPointerDragging && (
        <div className="bg-blue-600 text-white text-[11px] font-medium py-1 px-3 text-center animate-in fade-in flex items-center justify-center gap-1.5 shadow-xs shrink-0">
          <GripVertical className="w-3.5 h-3.5" />
          <span>Solte na posição desejada para mudar a ordem das camadas</span>
        </div>
      )}

      {/* Layer List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1 touch-pan-y">
        {sortedLayers.map((el, index) => {
          const isSelected = el.id === selectedElementId;
          const isTop = index === 0;
          const isBottom = index === sortedLayers.length - 1;
          const isBeingDragged = draggedElementId === el.id;
          const isDropTarget = dragOverIndex === index && !isBeingDragged;

          return (
            <React.Fragment key={el.id}>
              {/* Drop Target Insertion Line (Top of item) */}
              {isDropTarget && dragStartIndexRef.current !== null && dragStartIndexRef.current > index && (
                <div className="h-1 bg-blue-600 rounded-full my-0.5 mx-1 shadow-xs animate-pulse" />
              )}

              <div
                ref={(node) => {
                  if (node) itemRefs.current.set(el.id, node);
                  else itemRefs.current.delete(el.id);
                }}
                draggable={!isPointerDragging}
                onDragStart={(e) => {
                  if (isPointerDragging) {
                    e.preventDefault();
                    return;
                  }
                  handleHtml5DragStart(e, el.id, index);
                }}
                onDragOver={(e) => handleHtml5DragOver(e, index)}
                onDrop={(e) => handleHtml5Drop(e, index)}
                onDragEnd={handleHtml5DragEnd}
                onClick={() => setSelectedElementId(el.id)}
                className={`group flex items-center justify-between p-2 rounded-lg border transition-all cursor-pointer ${
                  isBeingDragged
                    ? 'opacity-40 bg-blue-100/70 dark:bg-blue-950/60 border-blue-400 ring-2 ring-blue-500 scale-[0.98]'
                    : isSelected
                    ? 'border-blue-600 dark:border-blue-500 bg-blue-50/70 dark:bg-blue-950/40 shadow-2xs'
                    : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 bg-white dark:bg-neutral-800/60 hover:bg-neutral-50/50 dark:hover:bg-neutral-800'
                } ${el.hidden ? 'opacity-50' : ''}`}
              >
                {/* Drag Handle: Touch & Pointer Capture */}
                <div
                  draggable={false}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    handlePointerDown(e, el.id, index);
                  }}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  className="p-1 -ml-1 mr-1 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 active:text-blue-600 rounded cursor-grab active:cursor-grabbing touch-none flex items-center justify-center shrink-0 min-w-[28px] min-h-[36px]"
                  title="Segure e arraste para reordenar"
                  aria-label="Reordenar camada"
                >
                  <GripVertical className="w-4 h-4" />
                </div>

                {/* Left: Icon & Label */}
                <div className="flex items-center gap-2 min-w-0 flex-1 mr-2">
                  {getElementIcon(el)}
                  <div className="min-w-0 flex-1">
                    <span
                      className={`block truncate font-medium ${
                        isSelected ? 'text-blue-950 dark:text-blue-200 font-semibold' : 'text-neutral-800 dark:text-neutral-200'
                      }`}
                    >
                      {getElementLabel(el)}
                    </span>
                    <span className="text-[9px] font-mono text-neutral-400 dark:text-neutral-500">
                      {el.width}×{el.height}mm {el.rotation ? `· ${el.rotation}°` : ''} · zIndex: {el.zIndex}
                    </span>
                  </div>
                </div>

                {/* Right: Actions Bar */}
                <div
                  className="flex items-center gap-0.5 shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Visibility Toggle */}
                  <button
                    type="button"
                    onClick={() => toggleElementVisibility(el.id)}
                    className={`p-1 rounded transition-colors cursor-pointer ${
                      el.hidden
                        ? 'text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 bg-neutral-100 dark:bg-neutral-800'
                        : 'text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-700'
                    }`}
                    title={el.hidden ? 'Exibir elemento' : 'Ocultar elemento'}
                  >
                    {el.hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>

                  {/* Lock Toggle */}
                  <button
                    type="button"
                    onClick={() => toggleElementLock(el.id)}
                    className={`p-1 rounded transition-colors cursor-pointer ${
                      el.locked
                        ? 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60'
                        : 'text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-700'
                    }`}
                    title={el.locked ? 'Desbloquear elemento' : 'Bloquear elemento'}
                  >
                    {el.locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                  </button>

                  {/* Layer Up / Down step buttons */}
                  <button
                    type="button"
                    onClick={() => moveLayer(el.id, 'up')}
                    disabled={isTop}
                    className="p-1 text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-100 disabled:opacity-20 hover:bg-neutral-100 dark:hover:bg-neutral-700 rounded transition-colors cursor-pointer"
                    title="Subir camada um nível"
                  >
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => moveLayer(el.id, 'down')}
                    disabled={isBottom}
                    className="p-1 text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-100 disabled:opacity-20 hover:bg-neutral-100 dark:hover:bg-neutral-700 rounded transition-colors cursor-pointer"
                    title="Descer camada um nível"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>

                  {/* Bring to Front / Send to Back (Desktop) */}
                  <button
                    type="button"
                    onClick={() => bringToFront(el.id)}
                    disabled={isTop}
                    className="p-1 text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-100 disabled:opacity-20 hover:bg-neutral-100 dark:hover:bg-neutral-700 rounded transition-colors cursor-pointer hidden sm:block"
                    title="Trazer para o topo absoluto"
                  >
                    <ArrowUpToLine className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => sendToBack(el.id)}
                    disabled={isBottom}
                    className="p-1 text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-100 disabled:opacity-20 hover:bg-neutral-100 dark:hover:bg-neutral-700 rounded transition-colors cursor-pointer hidden sm:block"
                    title="Enviar para a base absoluta"
                  >
                    <ArrowDownToLine className="w-3.5 h-3.5" />
                  </button>

                  {/* Duplicate & Delete */}
                  <button
                    type="button"
                    onClick={() => duplicateElement(el.id)}
                    className="p-1 text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-700 rounded transition-colors cursor-pointer"
                    title="Duplicar camada"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => removeElement(el.id)}
                    className="p-1 text-neutral-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/60 rounded transition-colors cursor-pointer"
                    title="Excluir camada"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Drop Target Insertion Line (Bottom of item) */}
              {isDropTarget && dragStartIndexRef.current !== null && dragStartIndexRef.current < index && (
                <div className="h-1 bg-blue-600 rounded-full my-0.5 mx-1 shadow-xs animate-pulse" />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
