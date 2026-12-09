import React, { useState } from 'react';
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
  BarcodeFormat,
} from '../types/label';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Italic,
  Copy,
  Trash2,
  Lock,
  Unlock,
  ArrowUp,
  ArrowDown,
  Layers,
  Sparkles,
  Sliders,
  Type,
  Maximize2,
  Minimize2,
  SlidersHorizontal,
  Contrast,
  Sun,
  Palette,
  Undo2,
  Flame,
  X,
  Grid3X3,
  Eye,
  EyeOff,
} from 'lucide-react';
import { LayerPanel } from './LayerPanel';
import { GoogleFontsModal } from './GoogleFontsModal';
import { loadGoogleFont } from '../utils/googleFonts';
import { getShapeInfo } from '../utils/shapeRenderer';
import { buildSafeSvgDataUrl } from '../utils/labelRenderer';

interface PropertiesPanelProps {
  onOpenImageSettings?: () => void;
  onOpenElementLibrary?: (tab?: 'icons' | 'borders') => void;
  onOpenFormatSelector?: () => void;
  isMobile?: boolean;
  initialTab?: 'properties' | 'layers';
  onClose?: () => void;
}

const FONT_OPTIONS = [
  { id: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans (Moderna)' },
  { id: 'Montserrat', label: 'Montserrat (Geométrica)' },
  { id: 'Bebas Neue', label: 'Bebas Neue (Condensada / Preço)' },
  { id: 'Playfair Display', label: 'Playfair Display (Elegante)' },
  { id: 'JetBrains Mono', label: 'JetBrains Mono (Código / Monospace)' },
  { id: 'Courier Prime', label: 'Courier Prime (Máquina de Escrever)' },
  { id: 'DM Sans', label: 'DM Sans (Limpa)' },
];

export const PropertiesPanel: React.FC<PropertiesPanelProps> = ({
  onOpenImageSettings,
  onOpenElementLibrary,
  onOpenFormatSelector,
  isMobile = false,
  initialTab = 'properties',
  onClose,
}) => {
  const {
    project,
    selectedElement,
    selectedElementId,
    updateElement,
    removeElement,
    duplicateElement,
    bringToFront,
    sendToBack,
    moveLayer,
    alignSelectedElement,
    autoArrangeElements,
    setProjectBgColor,
    setProjectName,
    applyGlobalColorAdjustment,
    undo,
    canUndo,
    realThermalPreview,
    toggleRealThermalPreview,
    showGrid,
    setShowGrid,
    gridSizeMm,
    setGridSizeMm,
  } = useLabel();

  const [activeTab, setActiveTab] = useState<'properties' | 'layers'>(initialTab);

  React.useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  const [globalThreshold, setGlobalThreshold] = useState<number>(128);
  const [filterNotice, setFilterNotice] = useState<string | null>(null);
  const [isGoogleFontsOpen, setIsGoogleFontsOpen] = useState(false);
  const [extraFonts, setExtraFonts] = useState<string[]>([]);

  const handleSelectGoogleFont = async (fontFamily: string, applyToAllText?: boolean) => {
    await loadGoogleFont(fontFamily);
    if (!extraFonts.includes(fontFamily)) {
      setExtraFonts((prev) => [...prev, fontFamily]);
    }
    if (applyToAllText) {
      project.elements.forEach((el) => {
        if (el.type === 'text') {
          updateElement(el.id, { fontFamily });
        }
      });
    } else if (selectedElement && selectedElement.type === 'text') {
      updateElement(selectedElement.id, { fontFamily });
    }
  };

  const handleApplyFilter = (mode: 'grayscale' | 'high-contrast' | 'invert' | 'pure-black' | 'threshold', val?: number) => {
    applyGlobalColorAdjustment(mode, val);
    const label =
      mode === 'pure-black'
        ? 'Preto Puro Térmico aplicado!'
        : mode === 'high-contrast'
        ? 'Alto Contraste Térmico aplicado!'
        : mode === 'grayscale'
        ? 'Escala de Cinza aplicada!'
        : mode === 'invert'
        ? 'Cores Invertidas!'
        : `Limiar ${val} aplicado!`;
    setFilterNotice(label);
    setTimeout(() => setFilterNotice(null), 3000);
  };

  const containerClasses = isMobile
    ? 'w-full h-full bg-white dark:bg-neutral-900 flex flex-col text-xs overflow-hidden select-none transition-colors'
    : 'hidden md:flex w-72 bg-white dark:bg-neutral-900 border-l border-neutral-200 dark:border-neutral-800 flex-col shrink-0 text-xs overflow-hidden z-10 select-none transition-colors';

  return (
    <aside className={containerClasses}>
      {/* Top Segmented Tabs: Propriedades vs Camadas */}
      <div className="flex items-center border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-950/60 p-1.5 shrink-0 gap-1.5">
        <button
          type="button"
          onClick={() => setActiveTab('properties')}
          className={`flex-1 py-2 sm:py-1.5 rounded-md transition-all flex items-center justify-center gap-1.5 text-xs cursor-pointer min-h-[38px] ${
            activeTab === 'properties'
              ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-2xs font-semibold'
              : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
          <span>Propriedades</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('layers')}
          className={`flex-1 py-2 sm:py-1.5 rounded-md transition-all flex items-center justify-center gap-1.5 text-xs cursor-pointer min-h-[38px] ${
            activeTab === 'layers'
              ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-2xs font-semibold'
              : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200'
          }`}
        >
          <Layers className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
          <span>Camadas ({project.elements.length})</span>
        </button>

        {isMobile && onClose && (
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-200 dark:hover:bg-neutral-800 rounded-lg transition-colors cursor-pointer min-w-[38px] min-h-[38px] flex items-center justify-center"
            title="Fechar"
            aria-label="Fechar painel"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* TAB CONTENT */}
      {activeTab === 'layers' ? (
        <div className="flex-1 overflow-hidden">
          <LayerPanel />
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {!selectedElement ? (
            /* General Label Properties when no element is selected */
            <div className="space-y-5">
              <div>
                <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider block mb-2">
                  Propriedades da Etiqueta
                </span>
                <label className="block text-neutral-600 dark:text-neutral-300 mb-1 font-medium">Nome do Projeto</label>
                <input
                  type="text"
                  value={project.name}
                  onChange={(e) => setProjectName(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 rounded-lg focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-neutral-400"
                />
              </div>

              {/* Dimension Summary & Change button */}
              <div className="p-3 bg-neutral-50 dark:bg-neutral-800/60 rounded-xl border border-neutral-200 dark:border-neutral-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-neutral-800 dark:text-neutral-100">Dimensões Atuais</span>
                  <span className="font-mono text-neutral-600 dark:text-neutral-300 font-medium">
                    {project.widthMm} × {project.heightMm} mm
                  </span>
                </div>
                <div className="text-[11px] text-neutral-600 dark:text-neutral-400 flex items-center justify-between">
                  <span>Corte: <strong className="text-neutral-800 dark:text-neutral-200">{getShapeInfo(project.shape).name}</strong></span>
                  {project.cornerRadiusMm ? (
                    <span className="font-mono text-neutral-400 dark:text-neutral-500">Raio {project.cornerRadiusMm}mm</span>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={onOpenFormatSelector}
                  className="w-full mt-2 py-1.5 px-3 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 hover:border-neutral-900 dark:hover:border-neutral-400 rounded-lg text-neutral-800 dark:text-neutral-100 font-medium text-xs transition-colors cursor-pointer"
                >
                  Alterar Tamanho do Papel
                </button>
              </div>

              {/* Quick Tools */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider block">
                  Otimização Automática
                </span>
                <button
                  type="button"
                  onClick={autoArrangeElements}
                  className="w-full py-2 px-3 bg-neutral-900 dark:bg-neutral-100 hover:bg-neutral-800 dark:hover:bg-white text-white dark:text-neutral-900 rounded-lg font-medium text-xs shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-blue-300 dark:text-blue-600" />
                  Auto-Organizar Layout
                </button>
                <p className="text-[10px] text-neutral-400 dark:text-neutral-500 leading-tight">
                  Alinha e distribui o cabeçalho, textos e códigos de barra para aproveitar o espaço térmico
                </p>
              </div>

              {/* Global Monochrome & Thermal Filter Tools */}
              <div className="p-3 bg-neutral-900 dark:bg-neutral-950 text-white rounded-xl space-y-3 shadow-sm border border-neutral-800">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Contrast className="w-4 h-4 text-amber-400" />
                    <span className="font-bold text-xs text-white">Filtros Monocromáticos</span>
                  </div>
                  <span className="text-[9px] font-mono uppercase bg-neutral-800 text-neutral-300 px-1.5 py-0.5 rounded">
                    Térmico 1-Bit
                  </span>
                </div>

                <p className="text-[10px] text-neutral-400 leading-relaxed">
                  Otimiza todos os elementos da etiqueta (textos, ícones, códigos e bordas) para cabeças térmicas monocromáticas.
                </p>

                {/* Real Thermal Print Preview Toggle with Floyd-Steinberg */}
                <div className="p-2.5 bg-neutral-800/90 rounded-lg border border-neutral-700/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 font-semibold text-xs text-white">
                      <Flame className={`w-3.5 h-3.5 ${realThermalPreview ? 'text-amber-400 fill-amber-400' : 'text-neutral-400'}`} />
                      <span>Visualização Real (Dithering)</span>
                    </div>
                    <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono ${realThermalPreview ? 'bg-amber-500 text-white font-bold' : 'bg-neutral-700 text-neutral-400'}`}>
                      {realThermalPreview ? 'ATIVO' : 'DESLIGADO'}
                    </span>
                  </div>
                  <p className="text-[10px] text-neutral-400 leading-tight">
                    Simula no canvas os micro-pontos reais da cabeça térmica via algoritmo Floyd-Steinberg.
                  </p>
                  <button
                    type="button"
                    onClick={toggleRealThermalPreview}
                    className={`w-full py-1.5 px-3 rounded text-xs font-semibold transition-colors cursor-pointer ${
                      realThermalPreview
                        ? 'bg-amber-500 hover:bg-amber-400 text-white'
                        : 'bg-neutral-700 hover:bg-neutral-600 text-neutral-200'
                    }`}
                  >
                    {realThermalPreview ? 'Desativar Impressão Real' : 'Ativar Dithering no Canvas'}
                  </button>
                </div>

                {filterNotice && (
                  <div className="p-1.5 rounded bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[10px] text-center font-medium">
                    {filterNotice}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleApplyFilter('pure-black')}
                    className="p-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg text-left transition-colors cursor-pointer border border-neutral-700/60 group"
                    title="Converte todos os elementos para preto puro #000000 e fundo branco #ffffff"
                  >
                    <div className="flex items-center gap-1 font-semibold text-[11px] text-neutral-200 group-hover:text-white">
                      <Flame className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>Preto Puro</span>
                    </div>
                    <span className="text-[9px] text-neutral-400 block mt-0.5">Sem cinzas / 100% nítido</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleApplyFilter('high-contrast')}
                    className="p-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg text-left transition-colors cursor-pointer border border-neutral-700/60 group"
                    title="Aumenta contraste, encorpa tipografia para negrito e limpa tons fracos"
                  >
                    <div className="flex items-center gap-1 font-semibold text-[11px] text-neutral-200 group-hover:text-white">
                      <Contrast className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                      <span>Alto Contraste</span>
                    </div>
                    <span className="text-[9px] text-neutral-400 block mt-0.5">Realça textos e códigos</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleApplyFilter('grayscale')}
                    className="p-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg text-left transition-colors cursor-pointer border border-neutral-700/60 group"
                    title="Converte todas as cores em tons de cinza monocromáticos"
                  >
                    <div className="flex items-center gap-1 font-semibold text-[11px] text-neutral-200 group-hover:text-white">
                      <Palette className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                      <span>Escala Cinza</span>
                    </div>
                    <span className="text-[9px] text-neutral-400 block mt-0.5">Níveis de cinza térmicos</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleApplyFilter('invert')}
                    className="p-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg text-left transition-colors cursor-pointer border border-neutral-700/60 group"
                    title="Inverte cores: fundo preto e elementos brancos (negativo térmico)"
                  >
                    <div className="flex items-center gap-1 font-semibold text-[11px] text-neutral-200 group-hover:text-white">
                      <Sun className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Inverter P&B</span>
                    </div>
                    <span className="text-[9px] text-neutral-400 block mt-0.5">Fundo preto / letras brancas</span>
                  </button>
                </div>

                {/* Limiar Interativo (Threshold) */}
                <div className="pt-2 border-t border-neutral-800/80 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-neutral-300 font-medium">Limiar de Binarização</span>
                    <span className="font-mono text-amber-400 font-bold">{globalThreshold}</span>
                  </div>
                  <input
                    type="range"
                    min={30}
                    max={225}
                    value={globalThreshold}
                    onChange={(e) => setGlobalThreshold(Number(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => handleApplyFilter('threshold', globalThreshold)}
                      className="flex-1 py-1 px-2 bg-neutral-800 hover:bg-neutral-700 text-amber-300 hover:text-white rounded border border-neutral-700 text-[10px] font-medium transition-colors cursor-pointer text-center"
                    >
                      Aplicar Limiar ({globalThreshold})
                    </button>
                    {canUndo && (
                      <button
                        type="button"
                        onClick={undo}
                        className="py-1 px-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white rounded border border-neutral-700 text-[10px] transition-colors cursor-pointer flex items-center gap-1"
                        title="Desfazer último filtro aplicado"
                      >
                        <Undo2 className="w-3 h-3" />
                        <span>Desfazer</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Background Color */}
              <div>
                <label className="block text-neutral-600 dark:text-neutral-300 mb-1.5 font-medium">Cor de Fundo da Etiqueta</label>
                <div className="flex items-center gap-2">
                  {['#ffffff', '#f8fafc', '#000000'].map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setProjectBgColor(color)}
                      className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${
                        project.bgColor === color
                          ? 'scale-110 border-blue-600 ring-1 ring-blue-600'
                          : 'border-neutral-300 dark:border-neutral-600'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              {/* Visual Grid Controls (Dots / Bolinhas) */}
              <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-semibold text-xs text-neutral-800 dark:text-neutral-200">
                    <Grid3X3 className="w-3.5 h-3.5 text-neutral-500 dark:text-neutral-400" />
                    <span>Grade de Pontos (Bolinhas)</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowGrid(!showGrid)}
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors cursor-pointer flex items-center gap-1 ${
                      showGrid
                        ? 'bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300'
                        : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                    }`}
                  >
                    {showGrid ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                    <span>{showGrid ? 'Visível' : 'Oculto'}</span>
                  </button>
                </div>

                <p className="text-[10px] text-neutral-500 dark:text-neutral-400 leading-tight">
                  As bolinhas servem apenas como referência de alinhamento no editor e <strong>nunca aparecem no PNG exportado ou na impressão</strong>.
                </p>

                {showGrid && (
                  <div className="flex items-center gap-1.5 pt-1">
                    <span className="text-[10px] text-neutral-500 dark:text-neutral-400">Espaçamento:</span>
                    {[1, 2, 5].map((step) => (
                      <button
                        key={step}
                        type="button"
                        onClick={() => setGridSizeMm(step)}
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-medium transition-colors cursor-pointer ${
                          gridSizeMm === step
                            ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900'
                            : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                        }`}
                      >
                        {step}mm
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Shortcut to view layers */}
              <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800">
                <button
                  type="button"
                  onClick={() => setActiveTab('layers')}
                  className="w-full py-2 px-3 bg-neutral-50 dark:bg-neutral-800/60 hover:bg-neutral-100 dark:hover:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-lg text-neutral-700 dark:text-neutral-200 font-medium flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-neutral-500 dark:text-neutral-400" />
                    Gerenciar Camadas
                  </span>
                  <span className="text-neutral-400 dark:text-neutral-500 font-mono text-[10px]">{project.elements.length} itens</span>
                </button>
              </div>
            </div>
          ) : (
            /* Properties for Selected Element */
            <div className="space-y-4">
              {/* Top Header of Selected Element */}
              <div className="flex items-center justify-between pb-2 border-b border-neutral-100 dark:border-neutral-800">
                <span className="font-semibold text-neutral-900 dark:text-neutral-100 capitalize flex items-center gap-1.5">
                  {selectedElement.type === 'text' && <Type className="w-4 h-4 text-blue-600 dark:text-blue-400" />}
                  {selectedElement.type === 'image' && <Sliders className="w-4 h-4 text-blue-600 dark:text-blue-400" />}
                  {selectedElement.type === 'icon' && <Palette className="w-4 h-4 text-blue-600 dark:text-blue-400" />}
                  {selectedElement.type === 'border' && <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" />}
                  {selectedElement.type}
                </span>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => updateElement(selectedElement.id, { locked: !selectedElement.locked })}
                    className={`p-1 rounded transition-colors cursor-pointer ${
                      selectedElement.locked
                        ? 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60'
                        : 'text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                    }`}
                    title={selectedElement.locked ? 'Desbloquear elemento' : 'Bloquear elemento'}
                  >
                    {selectedElement.locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => duplicateElement(selectedElement.id)}
                    className="p-1 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded transition-colors cursor-pointer"
                    title="Duplicar"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => removeElement(selectedElement.id)}
                    className="p-1 text-neutral-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/60 rounded transition-colors cursor-pointer"
                    title="Excluir"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* 1. TEXT Element */}
              {selectedElement.type === 'text' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-neutral-600 dark:text-neutral-300 mb-1 font-medium">Conteúdo do Texto</label>
                    <textarea
                      rows={2}
                      value={(selectedElement as TextElement).text}
                      onChange={(e) => updateElement(selectedElement.id, { text: e.target.value })}
                      className="w-full px-2.5 py-1.5 border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 rounded-lg focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-neutral-400 font-sans"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-neutral-600 dark:text-neutral-300 font-medium">Família da Fonte</label>
                      <button
                        type="button"
                        onClick={() => setIsGoogleFontsOpen(true)}
                        className="text-[10px] text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium flex items-center gap-1 cursor-pointer hover:underline"
                        title="Buscar e carregar qualquer fonte do catálogo do Google Fonts"
                      >
                        <Sparkles className="w-3 h-3 text-amber-500" />
                        Google Fonts
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <select
                        value={(selectedElement as TextElement).fontFamily}
                        onChange={async (e) => {
                          const val = e.target.value;
                          await loadGoogleFont(val);
                          updateElement(selectedElement.id, { fontFamily: val });
                        }}
                        className="flex-1 px-2 py-1.5 border border-neutral-200 dark:border-neutral-700 rounded-lg focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-neutral-400 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
                      >
                        {FONT_OPTIONS.map((f) => (
                          <option key={f.id} value={f.id}>
                            {f.label}
                          </option>
                        ))}
                        {extraFonts
                          .filter((ef) => !FONT_OPTIONS.some((fo) => fo.id === ef))
                          .map((ef) => (
                            <option key={ef} value={ef}>
                              {ef} (Google Fonts)
                            </option>
                          ))}
                        {(selectedElement as TextElement).fontFamily &&
                          !FONT_OPTIONS.some((fo) => fo.id === (selectedElement as TextElement).fontFamily) &&
                          !extraFonts.includes((selectedElement as TextElement).fontFamily) && (
                            <option value={(selectedElement as TextElement).fontFamily}>
                              {(selectedElement as TextElement).fontFamily} (Custom)
                            </option>
                          )}
                      </select>

                      <button
                        type="button"
                        onClick={() => setIsGoogleFontsOpen(true)}
                        className="p-1.5 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-200 rounded-lg border border-neutral-200 dark:border-neutral-700 transition-colors cursor-pointer"
                        title="Abrir catálogo do Google Fonts (60+ fontes)"
                      >
                        <Type className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-neutral-600 dark:text-neutral-300 mb-1 font-medium">Tamanho (pt)</label>
                      <input
                        type="number"
                        min={4}
                        max={60}
                        step={0.5}
                        value={(selectedElement as TextElement).fontSize}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value);
                          if (Number.isFinite(v) && v >= 1) {
                            updateElement(selectedElement.id, { fontSize: Math.min(120, v) });
                          }
                        }}
                        className="w-full px-2 py-1 border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 rounded-lg font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-neutral-600 dark:text-neutral-300 mb-1 font-medium">Estilo</label>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            updateElement(selectedElement.id, {
                              fontWeight:
                                (selectedElement as TextElement).fontWeight === 'bold' ? 'normal' : 'bold',
                            })
                          }
                          className={`p-1.5 rounded border cursor-pointer ${
                            (selectedElement as TextElement).fontWeight === 'bold'
                              ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 border-neutral-900 dark:border-neutral-100'
                              : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                          }`}
                          title="Negrito"
                        >
                          <Bold className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateElement(selectedElement.id, {
                              fontStyle:
                                (selectedElement as TextElement).fontStyle === 'italic' ? 'normal' : 'italic',
                            })
                          }
                          className={`p-1.5 rounded border cursor-pointer ${
                            (selectedElement as TextElement).fontStyle === 'italic'
                              ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 border-neutral-900 dark:border-neutral-100'
                              : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                          }`}
                          title="Itálico"
                        >
                          <Italic className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-neutral-600 dark:text-neutral-300 mb-1 font-medium">Alinhamento</label>
                    <div className="grid grid-cols-3 gap-1">
                      {[
                        { id: 'left', icon: AlignLeft },
                        { id: 'center', icon: AlignCenter },
                        { id: 'right', icon: AlignRight },
                      ].map((al) => {
                        const Icon = al.icon;
                        return (
                          <button
                            key={al.id}
                            type="button"
                            onClick={() => updateElement(selectedElement.id, { textAlign: al.id as any })}
                            className={`py-1 rounded border flex items-center justify-center cursor-pointer ${
                              (selectedElement as TextElement).textAlign === al.id
                                ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 border-neutral-900 dark:border-neutral-100'
                                : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-neutral-600 dark:text-neutral-300 mb-1 font-medium">Cor do Texto</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={(selectedElement as TextElement).color || '#000000'}
                        onChange={(e) => updateElement(selectedElement.id, { color: e.target.value })}
                        className="w-7 h-7 rounded border border-neutral-300 dark:border-neutral-600 cursor-pointer p-0.5 bg-white dark:bg-neutral-800"
                      />
                      <div className="flex items-center gap-1.5">
                        {[
                          { col: '#000000', label: 'Preto Puro' },
                          { col: '#ffffff', label: 'Branco' },
                          { col: '#404040', label: 'Cinza Escuro' },
                        ].map((c) => (
                          <button
                            key={c.col}
                            type="button"
                            title={c.label}
                            onClick={() => updateElement(selectedElement.id, { color: c.col })}
                            className={`w-6 h-6 rounded-full border border-neutral-300 dark:border-neutral-600 transition-transform cursor-pointer ${
                              (selectedElement as TextElement).color === c.col
                                ? 'scale-110 ring-2 ring-blue-500'
                                : 'hover:scale-105'
                            }`}
                            style={{ backgroundColor: c.col }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 2. IMAGE Element */}
              {selectedElement.type === 'image' && (
                <div className="space-y-3">
                  <div className="p-3 bg-neutral-50 dark:bg-neutral-800/60 rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 space-y-2">
                    <span className="font-semibold block text-neutral-900 dark:text-neutral-100">Configurações Térmicas da Imagem</span>
                    <div className="text-[11px]">
                      Modo: <span className="font-mono">{(selectedElement as ImageElement).ditherMode}</span>
                    </div>
                    {onOpenImageSettings && (
                      <button
                        type="button"
                        onClick={onOpenImageSettings}
                        className="w-full py-1.5 px-3 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-600 hover:border-neutral-900 dark:hover:border-neutral-400 rounded-lg text-neutral-900 dark:text-neutral-100 font-medium text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Sliders className="w-3.5 h-3.5" /> Ajustar Limiar / Dithering
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* 3. BARCODE Element */}
              {selectedElement.type === 'barcode' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-neutral-600 dark:text-neutral-300 mb-1 font-medium">Dados do Código de Barras</label>
                    <input
                      type="text"
                      value={(selectedElement as BarcodeElement).data}
                      onChange={(e) => updateElement(selectedElement.id, { data: e.target.value })}
                      className="w-full px-2.5 py-1.5 border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 rounded-lg font-mono focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-neutral-400"
                      placeholder="789123456789"
                    />
                  </div>

                  <div>
                    <label className="block text-neutral-600 dark:text-neutral-300 mb-1 font-medium">Padrão / Formato</label>
                    <select
                      value={(selectedElement as BarcodeElement).format}
                      onChange={(e) =>
                        updateElement(selectedElement.id, { format: e.target.value as BarcodeFormat })
                      }
                      className="w-full px-2 py-1.5 border border-neutral-200 dark:border-neutral-700 rounded-lg bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
                    >
                      <option value="CODE128">CODE 128 (Universal)</option>
                      <option value="EAN13">EAN-13 (Comércio / Varejo)</option>
                      <option value="UPC">UPC (EUA)</option>
                      <option value="CODE39">CODE 39 (Alfanumérico)</option>
                      <option value="ITF14">ITF-14 (Embalagens)</option>
                    </select>
                  </div>

                  <label className="flex items-center gap-2 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={(selectedElement as BarcodeElement).showText}
                      onChange={(e) => updateElement(selectedElement.id, { showText: e.target.checked })}
                      className="rounded border-neutral-300 dark:border-neutral-600 accent-neutral-900 dark:accent-blue-500 w-3.5 h-3.5"
                    />
                    <span className="text-neutral-700 dark:text-neutral-300">Mostrar números legíveis abaixo</span>
                  </label>
                </div>
              )}

              {/* 4. QR CODE Element */}
              {selectedElement.type === 'qrcode' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-neutral-600 dark:text-neutral-300 mb-1 font-medium">Conteúdo / Link / Chave Pix</label>
                    <input
                      type="text"
                      value={(selectedElement as QrCodeElement).data}
                      onChange={(e) => updateElement(selectedElement.id, { data: e.target.value })}
                      className="w-full px-2.5 py-1.5 border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 rounded-lg focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-neutral-400 font-mono"
                      placeholder="https://suapagina.com ou Pix"
                    />
                  </div>

                  <div>
                    <label className="block text-neutral-600 dark:text-neutral-300 mb-1 font-medium">Correção de Erro (ECL)</label>
                    <select
                      value={(selectedElement as QrCodeElement).errorCorrectionLevel}
                      onChange={(e) =>
                        updateElement(selectedElement.id, {
                          errorCorrectionLevel: e.target.value as 'L' | 'M' | 'Q' | 'H',
                        })
                      }
                      className="w-full px-2 py-1.5 border border-neutral-200 dark:border-neutral-700 rounded-lg bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
                    >
                      <option value="L">L (Baixa - 7% recuperação)</option>
                      <option value="M">M (Média - 15% recuperação)</option>
                      <option value="Q">Q (Alta - 25% recuperação)</option>
                      <option value="H">H (Máxima - 30% recuperação)</option>
                    </select>
                  </div>
                </div>
              )}

              {/* 5. BORDER Element */}
              {selectedElement.type === 'border' && (
                <div className="space-y-3">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-neutral-600 dark:text-neutral-300 font-medium">Estilo da Moldura</label>
                      {onOpenElementLibrary && (
                        <button
                          type="button"
                          onClick={() => onOpenElementLibrary('borders')}
                          className="text-[10px] text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium flex items-center gap-1 cursor-pointer hover:underline"
                        >
                          Galeria de Molduras
                        </button>
                      )}
                    </div>
                    <select
                      value={(selectedElement as BorderElement).borderStyle}
                      onChange={(e) =>
                        updateElement(selectedElement.id, { borderStyle: e.target.value as any })
                      }
                      className="w-full px-2 py-1.5 border border-neutral-200 dark:border-neutral-700 rounded-lg bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
                    >
                      <option value="solid">Linha Sólida Nítida</option>
                      <option value="double">Dupla Clássica Elegante</option>
                      <option value="dashed">Tracejada (Estilo Cupom)</option>
                      <option value="dotted">Pontilhada Delicada</option>
                      <option value="stitch">Costura / Pesponto Têxtil</option>
                      <option value="industrial">Industrial Chanfrada & Rebites</option>
                      <option value="vintage">Ornamental / Art Déco Clássico</option>
                      <option value="art-deco">Art Déco 1920 (Degraus)</option>
                      <option value="scalloped">Confeitaria / Ondulada</option>
                      <option value="ticket">Ticket / Ingresso com Picote</option>
                      <option value="coupon">Cupom / Voucher Recortável</option>
                      <option value="receipt-tear">Recibo Térmico Serrilhado</option>
                      <option value="certificate">Certificado & Diploma</option>
                      <option value="floral">Florais & Arabescos</option>
                      <option value="diamond-chain">Corrente de Diamantes</option>
                      <option value="corner-brackets">Cantoneiras Tech (Mira)</option>
                      <option value="hazard">Faixa de Perigo / Segurança</option>
                      <option value="bar-frame">Barras Logística / Farmácia</option>
                      <option value="sawtooth">Dentes de Serra / Lacre Void</option>
                      <option value="postage">Selo Postal Filatélico</option>
                    </select>
                  </div>

                  <div>
                    <div className="flex justify-between text-neutral-600 dark:text-neutral-300 mb-1">
                      <span>Espessura da linha</span>
                      <span className="font-mono">{(selectedElement as BorderElement).strokeWidth} mm</span>
                    </div>
                    <input
                      type="range"
                      min={0.2}
                      max={3}
                      step={0.1}
                      value={(selectedElement as BorderElement).strokeWidth}
                      onChange={(e) => updateElement(selectedElement.id, { strokeWidth: Number(e.target.value) })}
                      className="w-full accent-neutral-900 dark:accent-blue-500"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-neutral-600 dark:text-neutral-300 mb-1">
                      <span>Margem interna (Padding)</span>
                      <span className="font-mono">{(selectedElement as BorderElement).padding} mm</span>
                    </div>
                    <input
                      type="range"
                      min={0.5}
                      max={6}
                      step={0.5}
                      value={(selectedElement as BorderElement).padding}
                      onChange={(e) => updateElement(selectedElement.id, { padding: Number(e.target.value) })}
                      className="w-full accent-neutral-900 dark:accent-blue-500"
                    />
                  </div>
                </div>
              )}

              {/* 6. ICON Element */}
              {selectedElement.type === 'icon' && (
                <div className="space-y-3">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-neutral-600 dark:text-neutral-300 font-medium">Ícone Selecionado</label>
                      {onOpenElementLibrary && (
                        <button
                          type="button"
                          onClick={() => onOpenElementLibrary('icons')}
                          className="text-[10px] text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium flex items-center gap-1 cursor-pointer hover:underline"
                        >
                          Trocar na Galeria
                        </button>
                      )}
                    </div>
                    <div className="p-2.5 bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700 rounded-lg flex items-center gap-2">
                      <div className="w-8 h-8 bg-white rounded border border-neutral-200 dark:border-neutral-600 flex items-center justify-center p-1 shrink-0 overflow-hidden">
                        <img
                          src={buildSafeSvgDataUrl(
                            (selectedElement as IconElement).svgContent,
                            (selectedElement as IconElement).color || '#000000',
                            48,
                            48
                          )}
                          alt={(selectedElement as IconElement).iconId || 'Ícone'}
                          className="w-6 h-6 object-contain"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-100 truncate">
                          {(selectedElement as IconElement).iconId || 'Ícone'}
                        </p>
                        <p className="text-[10px] text-neutral-400 dark:text-neutral-500 truncate">
                          {(selectedElement as IconElement).category || 'Símbolo'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-neutral-600 dark:text-neutral-300 font-medium mb-1">Cor do Ícone</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={(selectedElement as IconElement).color || '#000000'}
                        onChange={(e) => updateElement(selectedElement.id, { color: e.target.value })}
                        className="w-8 h-8 rounded border border-neutral-300 dark:border-neutral-600 cursor-pointer p-0.5 bg-white dark:bg-neutral-800"
                      />
                      <div className="flex gap-1.5 flex-wrap">
                        {[
                          { col: '#000000', label: 'Preto Puro' },
                          { col: '#374151', label: 'Cinza Escuro' },
                          { col: '#2563eb', label: 'Azul' },
                          { col: '#dc2626', label: 'Vermelho' },
                          { col: '#16a34a', label: 'Verde' },
                        ].map((c) => (
                          <button
                            key={c.col}
                            type="button"
                            title={c.label}
                            onClick={() => updateElement(selectedElement.id, { color: c.col })}
                            className={`w-6 h-6 rounded-full border border-neutral-300 dark:border-neutral-600 transition-transform ${
                              (selectedElement as IconElement).color === c.col ? 'scale-110 ring-2 ring-blue-500' : 'hover:scale-105'
                            }`}
                            style={{ backgroundColor: c.col }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 7. SHAPE Element */}
              {selectedElement.type === 'shape' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-neutral-600 dark:text-neutral-300 mb-1 font-medium">Tipo de Forma</label>
                    <div className="grid grid-cols-3 gap-1">
                      {[
                        { id: 'line', label: 'Linha' },
                        { id: 'rect', label: 'Retângulo' },
                        { id: 'circle', label: 'Círculo' },
                      ].map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => updateElement(selectedElement.id, { shapeType: st.id as ShapeElement['shapeType'] })}
                          className={`py-1.5 px-2 rounded border text-xs font-medium cursor-pointer ${
                            (selectedElement as ShapeElement).shapeType === st.id
                              ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 border-neutral-900 dark:border-neutral-100'
                              : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                          }`}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-neutral-600 dark:text-neutral-300 mb-1 font-medium">Preenchimento</label>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="color"
                          value={
                            (selectedElement as ShapeElement).fill === 'transparent'
                              ? '#ffffff'
                              : (selectedElement as ShapeElement).fill || '#000000'
                          }
                          onChange={(e) => updateElement(selectedElement.id, { fill: e.target.value })}
                          className="w-7 h-7 rounded border border-neutral-300 dark:border-neutral-600 cursor-pointer p-0.5 bg-white dark:bg-neutral-800"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateElement(selectedElement.id, {
                              fill: (selectedElement as ShapeElement).fill === 'transparent' ? '#000000' : 'transparent',
                            })
                          }
                          className={`px-2 py-1 rounded border text-[10px] cursor-pointer ${
                            (selectedElement as ShapeElement).fill === 'transparent'
                              ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 border-neutral-900 dark:border-neutral-100'
                              : 'border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                          }`}
                        >
                          Sem fundo
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-neutral-600 dark:text-neutral-300 mb-1 font-medium">Cor da Borda</label>
                      <input
                        type="color"
                        value={(selectedElement as ShapeElement).stroke || '#000000'}
                        onChange={(e) => updateElement(selectedElement.id, { stroke: e.target.value })}
                        className="w-7 h-7 rounded border border-neutral-300 dark:border-neutral-600 cursor-pointer p-0.5 bg-white dark:bg-neutral-800"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-neutral-600 dark:text-neutral-300 mb-1">
                      <span>Espessura da linha</span>
                      <span className="font-mono">{(selectedElement as ShapeElement).strokeWidth} mm</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={5}
                      step={0.1}
                      value={(selectedElement as ShapeElement).strokeWidth}
                      onChange={(e) => updateElement(selectedElement.id, { strokeWidth: Number(e.target.value) })}
                      className="w-full accent-neutral-900 dark:accent-blue-500"
                    />
                  </div>
                </div>
              )}

              {/* --- Transform & Dimension in mm --- */}
              <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 space-y-2">
                <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider block">
                  Posição & Tamanho (mm)
                </span>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-neutral-500 dark:text-neutral-400 text-[11px]">Largura</span>
                    <input
                      type="number"
                      min={1}
                      max={project.widthMm}
                      step={0.5}
                      value={selectedElement.width}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        if (Number.isFinite(v) && v >= 0.5) {
                          updateElement(selectedElement.id, { width: v });
                        }
                      }}
                      className="w-full px-2 py-1 border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 rounded font-mono"
                    />
                  </div>

                  <div>
                    <span className="text-neutral-500 dark:text-neutral-400 text-[11px]">Altura</span>
                    <input
                      type="number"
                      min={1}
                      max={project.heightMm}
                      step={0.5}
                      value={selectedElement.height}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        if (Number.isFinite(v) && v >= 0.5) {
                          updateElement(selectedElement.id, { height: v });
                        }
                      }}
                      className="w-full px-2 py-1 border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 rounded font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-neutral-500 dark:text-neutral-400 text-[11px]">Pos X</span>
                    <input
                      type="number"
                      step={0.5}
                      value={selectedElement.x}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        if (Number.isFinite(v)) {
                          updateElement(selectedElement.id, { x: v });
                        }
                      }}
                      className="w-full px-2 py-1 border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 rounded font-mono"
                    />
                  </div>

                  <div>
                    <span className="text-neutral-500 dark:text-neutral-400 text-[11px]">Pos Y</span>
                    <input
                      type="number"
                      step={0.5}
                      value={selectedElement.y}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        if (Number.isFinite(v)) {
                          updateElement(selectedElement.id, { y: v });
                        }
                      }}
                      className="w-full px-2 py-1 border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 rounded font-mono"
                    />
                  </div>
                </div>

                <div>
                  <span className="text-neutral-500 dark:text-neutral-400 text-[11px]">Rotação</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min={0}
                      max={360}
                      value={selectedElement.rotation || 0}
                      onChange={(e) => updateElement(selectedElement.id, { rotation: Number(e.target.value) })}
                      className="w-full accent-neutral-900 dark:accent-blue-500"
                    />
                    <span className="font-mono text-neutral-600 dark:text-neutral-300 w-10 text-right">
                      {selectedElement.rotation || 0}°
                    </span>
                  </div>
                </div>
              </div>

              {/* --- Alignment Controls --- */}
              <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 space-y-2">
                <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider block">
                  Alinhar na Etiqueta
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => alignSelectedElement('center-h')}
                    className="py-1 px-2 border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 rounded text-neutral-700 dark:text-neutral-200 text-xs cursor-pointer"
                  >
                    Centralizar H
                  </button>
                  <button
                    type="button"
                    onClick={() => alignSelectedElement('center-v')}
                    className="py-1 px-2 border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 rounded text-neutral-700 dark:text-neutral-200 text-xs cursor-pointer"
                  >
                    Centralizar V
                  </button>
                  <button
                    type="button"
                    onClick={() => alignSelectedElement('left')}
                    className="py-1 px-2 border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 rounded text-neutral-700 dark:text-neutral-200 text-xs cursor-pointer"
                  >
                    Margem Esq.
                  </button>
                  <button
                    type="button"
                    onClick={() => alignSelectedElement('right')}
                    className="py-1 px-2 border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 rounded text-neutral-700 dark:text-neutral-200 text-xs cursor-pointer"
                  >
                    Margem Dir.
                  </button>
                </div>
              </div>

              {/* --- Layer Quick Actions --- */}
              <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 space-y-2">
                <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider block">
                  Ordem das Camadas
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => bringToFront(selectedElement.id)}
                    className="py-1 px-2 border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 rounded text-neutral-700 dark:text-neutral-200 text-xs flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <ArrowUp className="w-3 h-3" /> Trazer Frente
                  </button>
                  <button
                    type="button"
                    onClick={() => sendToBack(selectedElement.id)}
                    className="py-1 px-2 border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 rounded text-neutral-700 dark:text-neutral-200 text-xs flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <ArrowDown className="w-3 h-3" /> Enviar Fundo
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Google Fonts Catalog Modal */}
      <GoogleFontsModal
        isOpen={isGoogleFontsOpen}
        onClose={() => setIsGoogleFontsOpen(false)}
        currentFont={
          selectedElement && selectedElement.type === 'text'
            ? (selectedElement as TextElement).fontFamily
            : 'Plus Jakarta Sans'
        }
        onSelectFont={handleSelectGoogleFont}
      />
    </aside>
  );
};
