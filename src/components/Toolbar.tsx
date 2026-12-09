import React, { useRef } from 'react';
import { useLabel } from '../context/LabelContext';
import {
  Type,
  Image as ImageIcon,
  Barcode,
  QrCode,
  Sparkles,
  Undo2,
  Redo2,
  Smile,
  Square,
  Minus,
  Magnet,
  Grid3X3,
  Eye,
  EyeOff,
  Ruler,
  Flame,
  FileSpreadsheet,
  ListOrdered,
  FileCode,
} from 'lucide-react';

interface ToolbarProps {
  onOpenImageModal: () => void;
  onOpenSvgModal?: () => void;
  onOpenElementLibrary: (tab?: 'icons' | 'borders') => void;
  onOpenFormatSelector: () => void;
  onOpenTemplates: () => void;
  onOpenHistory: () => void;
  onOpenBulk?: () => void;
  onOpenQueue?: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  onOpenImageModal,
  onOpenSvgModal,
  onOpenElementLibrary,
  onOpenFormatSelector,
  onOpenTemplates,
  onOpenHistory,
  onOpenBulk,
  onOpenQueue,
}) => {
  const {
    addElement,
    undo,
    redo,
    canUndo,
    canRedo,
    autoArrangeElements,
    gridSnap,
    setGridSnap,
    showGuides,
    setShowGuides,
    snapToGrid,
    setSnapToGrid,
    gridSizeMm,
    setGridSizeMm,
    showGrid,
    setShowGrid,
    showRulers,
    setShowRulers,
    realThermalPreview,
    toggleRealThermalPreview,
  } = useLabel();

  const toggleMagneticGuides = () => {
    const nextVal = !(gridSnap || showGuides);
    setGridSnap(nextVal);
    setShowGuides(nextVal);
  };

  return (
    <div className="hidden md:flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-white dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 text-xs shrink-0 select-none transition-colors">
      {/* Group 1: Add Elements */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
        <button
          onClick={() => addElement('text')}
          className="px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:border-neutral-900 dark:hover:border-neutral-400 bg-white dark:bg-neutral-800/80 hover:bg-neutral-50 dark:hover:bg-neutral-800 text-neutral-800 dark:text-neutral-100 font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          title="Adicionar Texto"
        >
          <Type className="w-3.5 h-3.5 text-neutral-600 dark:text-neutral-300" />
          <span>Texto</span>
        </button>

        <button
          onClick={onOpenImageModal}
          className="px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:border-neutral-900 dark:hover:border-neutral-400 bg-white dark:bg-neutral-800/80 hover:bg-neutral-50 dark:hover:bg-neutral-800 text-neutral-800 dark:text-neutral-100 font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          title="Importar Logotipo ou Foto Local"
        >
          <ImageIcon className="w-3.5 h-3.5 text-neutral-600 dark:text-neutral-300" />
          <span>Logo / Foto</span>
        </button>

        <button
          onClick={onOpenSvgModal || onOpenImageModal}
          className="px-2.5 py-1.5 rounded-lg border border-blue-200 dark:border-blue-800/80 bg-blue-50/50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/60 hover:border-blue-400 dark:hover:border-blue-600 text-blue-900 dark:text-blue-200 font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          title="Importar Vetor SVG puro (upload de .svg ou colar código) com nitidez infinita"
        >
          <FileCode className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
          <span>Vetor SVG</span>
        </button>

        <button
          onClick={() => addElement('barcode')}
          className="px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:border-neutral-900 dark:hover:border-neutral-400 bg-white dark:bg-neutral-800/80 hover:bg-neutral-50 dark:hover:bg-neutral-800 text-neutral-800 dark:text-neutral-100 font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          title="Adicionar Código de Barras (Code128, EAN13)"
        >
          <Barcode className="w-3.5 h-3.5 text-neutral-600 dark:text-neutral-300" />
          <span>Cód. Barras</span>
        </button>

        <button
          onClick={() => addElement('qrcode')}
          className="px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:border-neutral-900 dark:hover:border-neutral-400 bg-white dark:bg-neutral-800/80 hover:bg-neutral-50 dark:hover:bg-neutral-800 text-neutral-800 dark:text-neutral-100 font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          title="Adicionar QR Code (Link, Pix, WhatsApp)"
        >
          <QrCode className="w-3.5 h-3.5 text-neutral-600 dark:text-neutral-300" />
          <span>QR Code</span>
        </button>

        <button
          onClick={() => onOpenElementLibrary('icons')}
          className="px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:border-neutral-900 dark:hover:border-neutral-400 bg-white dark:bg-neutral-800/80 hover:bg-neutral-50 dark:hover:bg-neutral-800 text-neutral-800 dark:text-neutral-100 font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          title="Biblioteca de Ícones e Selos"
        >
          <Smile className="w-3.5 h-3.5 text-neutral-600 dark:text-neutral-300" />
          <span>Ícones</span>
        </button>

        <button
          onClick={() => onOpenElementLibrary('borders')}
          className="px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:border-neutral-900 dark:hover:border-neutral-400 bg-white dark:bg-neutral-800/80 hover:bg-neutral-50 dark:hover:bg-neutral-800 text-neutral-800 dark:text-neutral-100 font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          title="Bordas e Molduras Térmicas"
        >
          <Square className="w-3.5 h-3.5 text-neutral-600 dark:text-neutral-300" />
          <span>Moldura</span>
        </button>

        <button
          onClick={() => addElement('shape')}
          className="px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:border-neutral-900 dark:hover:border-neutral-400 bg-white dark:bg-neutral-800/80 hover:bg-neutral-50 dark:hover:bg-neutral-800 text-neutral-800 dark:text-neutral-100 font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          title="Linha Divisória"
        >
          <Minus className="w-3.5 h-3.5 text-neutral-600 dark:text-neutral-300" />
          <span>Linha</span>
        </button>
      </div>

      {/* Group 2: Actions, Snap-to-Grid & History */}
      <div className="flex items-center gap-1.5">
        {onOpenBulk && (
          <button
            onClick={onOpenBulk}
            className="px-2.5 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800/80 bg-emerald-50/70 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Gerador em Lote: importar CSV, Excel ou JSON e gerar sequências automáticas"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Lote / Planilha</span>
          </button>
        )}

        {onOpenQueue && (
          <button
            onClick={onOpenQueue}
            className="px-2.5 py-1.5 rounded-lg border border-blue-200 dark:border-blue-800/80 bg-blue-50/70 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-800 dark:text-blue-300 font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Fila de Impressão Contínua: gerenciar cópias e espaçamento (gap) em mm"
          >
            <ListOrdered className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>Fila Rolo</span>
          </button>
        )}

        <button
          onClick={autoArrangeElements}
          className="px-2.5 py-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-100 font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          title="Auto-organizar layout sem sobreposição"
        >
          <Sparkles className="w-3.5 h-3.5 text-neutral-700 dark:text-blue-400" />
          <span className="hidden sm:inline">Auto-Layout</span>
        </button>

        <div className="h-4 w-px bg-neutral-200 dark:bg-neutral-700 mx-1" />

        {/* Snap-to-Grid Control & Step Selector */}
        <div className="flex items-center border border-neutral-200 dark:border-neutral-700 rounded-lg bg-white dark:bg-neutral-800/80 overflow-hidden p-0.5">
          <button
            onClick={() => setSnapToGrid(!snapToGrid)}
            className={`px-2 py-1 rounded text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer ${
              snapToGrid
                ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 shadow-2xs'
                : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-50 dark:hover:bg-neutral-700'
            }`}
            title={snapToGrid ? 'Snap à Grade Ativo (alinhamento preciso em mm)' : 'Snap à Grade Desligado'}
          >
            <Grid3X3 className="w-3.5 h-3.5" />
            <span>Grade {gridSizeMm}mm</span>
          </button>

          {snapToGrid && (
            <div className="flex items-center pl-1 pr-0.5 border-l border-neutral-200 dark:border-neutral-700 ml-1 gap-0.5">
              {[1, 2, 5].map((step) => (
                <button
                  key={step}
                  onClick={() => setGridSizeMm(step)}
                  className={`px-1.5 py-0.5 text-[10px] font-mono rounded cursor-pointer ${
                    gridSizeMm === step
                      ? 'bg-neutral-200 dark:bg-neutral-600 text-neutral-900 dark:text-white font-bold'
                      : 'text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200'
                  }`}
                  title={`Grade de ${step} milímetros`}
                >
                  {step}m
                </button>
              ))}
            </div>
          )}

          <button
            onClick={() => setShowGrid(!showGrid)}
            className={`p-1 rounded transition-colors ml-0.5 cursor-pointer ${
              showGrid
                ? 'text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-700'
                : 'text-neutral-300 dark:text-neutral-600 hover:text-neutral-500 dark:hover:text-neutral-400'
            }`}
            title={showGrid ? 'Ocultar pontos da grade' : 'Exibir pontos da grade no papel'}
          >
            {showGrid ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Smart Magnetic Guides & Alignment Toggle */}
        <button
          onClick={toggleMagneticGuides}
          className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
            gridSnap || showGuides
              ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300'
              : 'bg-white dark:bg-neutral-800/80 border-neutral-200 dark:border-neutral-700 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200'
          }`}
          title={
            gridSnap || showGuides
              ? 'Guias inteligentes magnéticas ativas (centro e objetos)'
              : 'Guias inteligentes magnéticas desligadas'
          }
        >
          <Magnet className="w-4 h-4" />
        </button>

        {/* Ruler Overlay (mm) Toggle */}
        <button
          onClick={() => setShowRulers(!showRulers)}
          className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
            showRulers
              ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 border-neutral-900 dark:border-neutral-100 shadow-2xs'
              : 'bg-white dark:bg-neutral-800/80 border-neutral-200 dark:border-neutral-700 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200'
          }`}
          title={showRulers ? 'Réguas milimétricas (mm) visíveis' : 'Réguas milimétricas ocultas'}
        >
          <Ruler className="w-4 h-4" />
        </button>

        {/* Real Thermal Print Preview Toggle (Floyd-Steinberg Dithering) */}
        <button
          onClick={toggleRealThermalPreview}
          className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
            realThermalPreview
              ? 'bg-amber-500 border-amber-600 text-white shadow-xs font-semibold'
              : 'bg-white dark:bg-neutral-800/80 border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 hover:border-neutral-900 dark:hover:border-neutral-400'
          }`}
          title="Visualização de Impressão Real: Aplica filtro de dithering (Floyd-Steinberg) no canvas para simular com precisão a impressora térmica física"
        >
          <Flame className={`w-3.5 h-3.5 ${realThermalPreview ? 'text-white fill-white' : 'text-amber-500'}`} />
          <span>{realThermalPreview ? 'Impressão Real: Ativa' : 'Visualização Real'}</span>
        </button>

        <div className="h-4 w-px bg-neutral-200 dark:bg-neutral-700 mx-0.5" />

        <button
          onClick={undo}
          disabled={!canUndo}
          className="p-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800/80 hover:bg-neutral-50 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
          title="Desfazer (Ctrl+Z)"
        >
          <Undo2 className="w-4 h-4" />
        </button>

        <button
          onClick={redo}
          disabled={!canRedo}
          className="p-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800/80 hover:bg-neutral-50 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
          title="Refazer (Ctrl+Y)"
        >
          <Redo2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
