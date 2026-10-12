import React, { useState } from 'react';
import { useLabel } from '../context/LabelContext';
import {
  Printer,
  Sparkles,
  FolderOpen,
  LayoutTemplate,
  SlidersHorizontal,
  Shapes,
  Menu,
  X,
  Smile,
  Flame,
  Grid3X3,
  Magnet,
  Ruler,
  FileSpreadsheet,
  ListOrdered,
} from 'lucide-react';
import { getShapeInfo } from '../utils/shapeRenderer';

interface HeaderProps {
  onOpenTemplates: () => void;
  onOpenHistory: () => void;
  onOpenFormats: () => void;
  onOpenElements: () => void;
  onOpenPrint: (tab?: 'thermal' | 'batch-csv' | 'queue' | 'a4-sheet') => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenTemplates,
  onOpenHistory,
  onOpenFormats,
  onOpenElements,
  onOpenPrint,
}) => {
  const {
    project,
    realThermalPreview,
    toggleRealThermalPreview,
    gridSnap,
    setGridSnap,
    showGuides,
    setShowGuides,
    snapToGrid,
    setSnapToGrid,
    showRulers,
    setShowRulers,
    showGrid,
    setShowGrid,
    autoArrangeElements,
  } = useLabel();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMagneticGuides = () => {
    const nextVal = !(gridSnap || showGuides);
    setGridSnap(nextVal);
    setShowGuides(nextVal);
  };

  return (
    <>
      <header className="flex items-center justify-between gap-3 px-4 sm:px-6 py-2.5 sm:py-3.5 bg-white border-b border-neutral-200 select-none shrink-0 z-20">
        {/* Zone 1: Mobile Hamburger + Brand Wordmark */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            className="sm:hidden p-2 -ml-1 text-neutral-700 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition-colors cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center"
            aria-label="Abrir menu principal"
          >
            <Menu className="w-5 h-5" />
          </button>

          <a href="/" className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-md bg-neutral-900 text-white flex items-center justify-center font-bold text-xs shadow-2xs">
              T
            </span>
            <span className="text-sm sm:text-base font-bold tracking-tight text-neutral-900 whitespace-nowrap">
              ThermalPrint
            </span>
          </a>

          <span className="text-neutral-300 hidden md:inline">/</span>
          <span className="text-xs font-mono text-neutral-500 hidden md:inline truncate max-w-[180px]">
            {project.name}
          </span>
        </div>

        {/* Zone 2: Desktop clean navigation links */}
        <nav className="hidden sm:flex items-center gap-5 text-xs font-medium text-neutral-600">
          <button
            onClick={onOpenTemplates}
            className="hover:text-neutral-900 transition-colors whitespace-nowrap shrink-0 hover:underline cursor-pointer"
          >
            Modelos
          </button>
          <button
            onClick={onOpenFormats}
            className="hover:text-neutral-900 transition-colors whitespace-nowrap shrink-0 hover:underline cursor-pointer"
          >
            Tamanhos
          </button>
          <button
            onClick={onOpenElements}
            className="hover:text-neutral-900 transition-colors whitespace-nowrap shrink-0 hover:underline cursor-pointer"
          >
            Ícones
          </button>
          <button
            onClick={() => onOpenPrint('batch-csv')}
            className="hover:text-neutral-900 transition-colors whitespace-nowrap shrink-0 hover:underline cursor-pointer flex items-center gap-1.5 text-emerald-700 font-semibold"
            title="Importar CSV, Excel ou JSON e gerar etiquetas em lote"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Gerador em Lote</span>
          </button>
          <button
            onClick={() => onOpenPrint('queue')}
            className="hover:text-neutral-900 transition-colors whitespace-nowrap shrink-0 hover:underline cursor-pointer flex items-center gap-1.5 text-blue-700 font-semibold"
            title="Gerenciar fila de impressão e espaçamento de rolo contínuo"
          >
            <ListOrdered className="w-3.5 h-3.5" />
            <span>Fila de Impressão</span>
          </button>
          <button
            onClick={onOpenHistory}
            className="hover:text-neutral-900 transition-colors whitespace-nowrap shrink-0 hover:underline cursor-pointer"
          >
            Salvos
          </button>
        </nav>

        {/* Zone 3: Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => onOpenPrint('thermal')}
            className="px-3.5 sm:px-4 py-2 sm:py-2 text-xs font-semibold text-white bg-neutral-900 hover:bg-neutral-800 active:scale-98 rounded-lg shadow-xs transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer min-h-[38px]"
          >
            <Printer className="w-4 h-4 text-neutral-200" />
            <span className="hidden xs:inline">Imprimir & Exportar</span>
            <span className="xs:hidden">Imprimir</span>
          </button>
        </div>
      </header>

      {/* Mobile Drawer / Offcanvas Menu */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 sm:hidden flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileMenuOpen(false)}
          />

          {/* Drawer Sheet */}
          <div className="relative w-4/5 max-w-xs bg-white h-full shadow-2xl flex flex-col z-10 overflow-y-auto">
            {/* Drawer Header */}
            <div className="flex items-center justify-between p-4 border-b border-neutral-200 bg-neutral-50/80">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-md bg-neutral-900 text-white flex items-center justify-center font-bold text-xs">
                  T
                </span>
                <span className="font-bold text-sm text-neutral-900">ThermalPrint Studio</span>
              </div>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-1.5 text-neutral-400 hover:text-neutral-700 rounded-lg hover:bg-neutral-200 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Current Project Summary Badge */}
            <div className="p-4 bg-neutral-100/60 border-b border-neutral-200">
              <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">
                Etiqueta Atual
              </span>
              <p className="font-medium text-xs text-neutral-900 truncate mb-1">{project.name}</p>
              <div className="flex items-center gap-2 text-[11px] font-mono text-neutral-600">
                <span>{project.widthMm} × {project.heightMm} mm</span>
                <span>·</span>
                <span>{getShapeInfo(project.shape).name}</span>
                <span>·</span>
                <span>{project.elements.length} itens</span>
              </div>
            </div>

            {/* Navigation Actions */}
            <div className="p-3 space-y-1">
              <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block px-2 pt-2 pb-1">
                Menu de Ferramentas
              </span>

              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onOpenTemplates();
                }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left text-xs font-medium text-neutral-800 hover:bg-neutral-100 active:bg-neutral-200 transition-colors cursor-pointer"
              >
                <LayoutTemplate className="w-4 h-4 text-neutral-600" />
                <span>Modelos Prontos</span>
              </button>

              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onOpenFormats();
                }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left text-xs font-medium text-neutral-800 hover:bg-neutral-100 active:bg-neutral-200 transition-colors cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4 text-neutral-600" />
                <span>Tamanhos & Formatos de Papel</span>
              </button>

              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onOpenPrint('batch-csv');
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left text-xs font-medium text-neutral-800 hover:bg-neutral-100 active:bg-neutral-200 transition-colors cursor-pointer bg-emerald-50/50 border border-emerald-100"
              >
                <div className="flex items-center gap-3">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                  <span className="font-semibold text-emerald-900">Gerador em Lote (CSV/Excel/JSON)</span>
                </div>
                <span className="text-[10px] font-mono text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded font-bold">
                  Lote
                </span>
              </button>

              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onOpenPrint('queue');
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left text-xs font-medium text-neutral-800 hover:bg-neutral-100 active:bg-neutral-200 transition-colors cursor-pointer bg-blue-50/50 border border-blue-100"
              >
                <div className="flex items-center gap-3">
                  <ListOrdered className="w-4 h-4 text-blue-600" />
                  <span className="font-semibold text-blue-900">Fila de Impressão & Rolo Contínuo</span>
                </div>
                <span className="text-[10px] font-mono text-blue-700 bg-blue-100 px-1.5 py-0.5 rounded font-bold">
                  Gap mm
                </span>
              </button>

              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onOpenElements();
                }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left text-xs font-medium text-neutral-800 hover:bg-neutral-100 active:bg-neutral-200 transition-colors cursor-pointer"
              >
                <Smile className="w-4 h-4 text-neutral-600" />
                <span>Biblioteca de Ícones & Molduras</span>
              </button>

              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onOpenHistory();
                }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left text-xs font-medium text-neutral-800 hover:bg-neutral-100 active:bg-neutral-200 transition-colors cursor-pointer"
              >
                <FolderOpen className="w-4 h-4 text-neutral-600" />
                <span>Projetos Salvos & Histórico</span>
              </button>
            </div>

            {/* Quick Workspace Toggles */}
            <div className="p-3 border-t border-neutral-200 space-y-2">
              <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block px-2 pb-1">
                Visualização & Guias
              </span>

              <button
                onClick={() => toggleRealThermalPreview()}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  realThermalPreview
                    ? 'bg-amber-50 text-amber-900 border border-amber-200'
                    : 'bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Flame className={`w-4 h-4 ${realThermalPreview ? 'text-amber-500 fill-amber-500' : 'text-neutral-400'}`} />
                  <span>Dithering Térmico Real</span>
                </div>
                <span className="text-[10px] font-mono font-bold">
                  {realThermalPreview ? 'LIGADO' : 'DESLIGADO'}
                </span>
              </button>

              <button
                onClick={() => setSnapToGrid(!snapToGrid)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  snapToGrid
                    ? 'bg-neutral-900 text-white'
                    : 'bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Grid3X3 className="w-4 h-4" />
                  <span>Snap à Grade</span>
                </div>
                <span className="text-[10px] font-mono">
                  {snapToGrid ? 'ATIVO' : 'DESLIGADO'}
                </span>
              </button>

              <button
                onClick={toggleMagneticGuides}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  gridSnap || showGuides
                    ? 'bg-blue-50 text-blue-900 border border-blue-200'
                    : 'bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Magnet className="w-4 h-4" />
                  <span>Guias Magnéticas</span>
                </div>
                <span className="text-[10px] font-mono">
                  {gridSnap || showGuides ? 'ATIVO' : 'DESLIGADO'}
                </span>
              </button>

              <button
                onClick={() => setShowGrid(!showGrid)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  showGrid
                    ? 'bg-blue-50 text-blue-900 border border-blue-200'
                    : 'bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Grid3X3 className="w-4 h-4" />
                  <span>Pontos da Grade (Bolinhas)</span>
                </div>
                <span className="text-[10px] font-mono">
                  {showGrid ? 'VISÍVEL' : 'OCULTO'}
                </span>
              </button>

              <button
                onClick={() => setShowRulers(!showRulers)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  showRulers
                    ? 'bg-neutral-900 text-white'
                    : 'bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Ruler className="w-4 h-4" />
                  <span>Réguas Milimétricas</span>
                </div>
                <span className="text-[10px] font-mono">
                  {showRulers ? 'VISÍVEL' : 'OCULTO'}
                </span>
              </button>

              <button
                onClick={() => {
                  autoArrangeElements();
                  setIsMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 mt-2 bg-neutral-900 text-white rounded-lg text-xs font-medium hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-blue-300" />
                <span>Auto-Organizar Layout</span>
              </button>
            </div>

            {/* Bottom Safe area button */}
            <div className="mt-auto p-4 border-t border-neutral-200 pb-safe">
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onOpenPrint();
                }}
                className="w-full py-3 px-4 bg-neutral-900 text-white rounded-xl font-semibold text-xs flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                <Printer className="w-4 h-4 text-neutral-200" />
                <span>Imprimir & Exportar</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

