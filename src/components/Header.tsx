import React, { useState } from 'react';
import { useLabel } from '../context/LabelContext';
import { useTheme } from '../context/ThemeContext';
import {
  Printer,
  Sparkles,
  FolderOpen,
  LayoutTemplate,
  SlidersHorizontal,
  Menu,
  X,
  Smile,
  Flame,
  Grid3X3,
  Magnet,
  Ruler,
  FileSpreadsheet,
  ListOrdered,
  Moon,
  Sun,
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

  const { isDark, toggleTheme } = useTheme();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMagneticGuides = () => {
    const nextVal = !(gridSnap || showGuides);
    setGridSnap(nextVal);
    setShowGuides(nextVal);
  };

  return (
    <>
      <header className="flex items-center justify-between gap-3 px-4 sm:px-6 py-2.5 sm:py-3.5 bg-white dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 select-none shrink-0 z-20 transition-colors">
        {/* Zone 1: Mobile Hamburger + Brand Wordmark */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            className="sm:hidden p-2 -ml-1 text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-colors cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center"
            aria-label="Abrir menu principal"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 select-none">
            <span className="w-6 h-6 rounded-md bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 flex items-center justify-center font-bold text-xs shadow-2xs">
              T
            </span>
            <span className="text-sm sm:text-base font-bold tracking-tight text-neutral-900 dark:text-neutral-100 whitespace-nowrap">
              ThermalPrint
            </span>
          </div>

          <span className="text-neutral-300 dark:text-neutral-700 hidden md:inline">/</span>
          <span className="text-xs font-mono text-neutral-500 dark:text-neutral-400 hidden md:inline truncate max-w-[180px]">
            {project.name}
          </span>
        </div>

        {/* Zone 2: Desktop clean navigation links */}
        <nav className="hidden sm:flex items-center gap-5 text-xs font-medium text-neutral-600 dark:text-neutral-300">
          <button
            onClick={onOpenTemplates}
            className="hover:text-neutral-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 hover:underline cursor-pointer"
          >
            Modelos
          </button>
          <button
            onClick={onOpenFormats}
            className="hover:text-neutral-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 hover:underline cursor-pointer"
          >
            Tamanhos
          </button>
          <button
            onClick={onOpenElements}
            className="hover:text-neutral-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 hover:underline cursor-pointer"
          >
            Ícones
          </button>
          <button
            onClick={() => onOpenPrint('batch-csv')}
            className="hover:text-neutral-900 dark:hover:text-emerald-300 transition-colors whitespace-nowrap shrink-0 hover:underline cursor-pointer flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold"
            title="Importar CSV, Excel ou JSON e gerar etiquetas em lote"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Gerador em Lote</span>
          </button>
          <button
            onClick={() => onOpenPrint('queue')}
            className="hover:text-neutral-900 dark:hover:text-blue-300 transition-colors whitespace-nowrap shrink-0 hover:underline cursor-pointer flex items-center gap-1.5 text-blue-700 dark:text-blue-400 font-semibold"
            title="Gerenciar fila de impressão e espaçamento de rolo contínuo"
          >
            <ListOrdered className="w-3.5 h-3.5" />
            <span>Fila de Impressão</span>
          </button>
          <button
            onClick={onOpenHistory}
            className="hover:text-neutral-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 hover:underline cursor-pointer"
          >
            Salvos
          </button>
        </nav>

        {/* Zone 3: Theme Switcher + Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 text-neutral-700 dark:text-amber-300 hover:bg-neutral-100 dark:hover:bg-neutral-700 hover:text-neutral-900 dark:hover:text-amber-200 transition-colors cursor-pointer min-w-[38px] min-h-[38px] flex items-center justify-center"
            title={isDark ? 'Alternar para tema claro' : 'Alternar para tema escuro'}
            aria-label={isDark ? 'Alternar para tema claro' : 'Alternar para tema escuro'}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            onClick={() => onOpenPrint('thermal')}
            className="px-3.5 sm:px-4 py-2 sm:py-2 text-xs font-semibold text-white dark:text-neutral-900 bg-neutral-900 dark:bg-neutral-100 hover:bg-neutral-800 dark:hover:bg-white active:scale-98 rounded-lg shadow-xs transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer min-h-[38px]"
          >
            <Printer className="w-4 h-4 text-neutral-200 dark:text-neutral-700" />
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
            className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileMenuOpen(false)}
          />

          {/* Drawer Sheet */}
          <div className="relative w-4/5 max-w-xs bg-white dark:bg-neutral-900 h-full shadow-2xl flex flex-col z-10 overflow-y-auto border-r border-neutral-200 dark:border-neutral-800">
            {/* Drawer Header */}
            <div className="flex items-center justify-between p-4 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50/80 dark:bg-neutral-950/60">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-md bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 flex items-center justify-center font-bold text-xs">
                  T
                </span>
                <span className="font-bold text-sm text-neutral-900 dark:text-neutral-100">ThermalPrint Studio</span>
              </div>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-1.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Current Project Summary Badge */}
            <div className="p-4 bg-neutral-100/60 dark:bg-neutral-800/50 border-b border-neutral-200 dark:border-neutral-800">
              <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider block mb-1">
                Etiqueta Atual
              </span>
              <p className="font-medium text-xs text-neutral-900 dark:text-neutral-100 truncate mb-1">{project.name}</p>
              <div className="flex items-center gap-2 text-[11px] font-mono text-neutral-600 dark:text-neutral-400">
                <span>{project.widthMm} × {project.heightMm} mm</span>
                <span>·</span>
                <span>{getShapeInfo(project.shape).name}</span>
                <span>·</span>
                <span>{project.elements.length} itens</span>
              </div>
            </div>

            {/* Navigation Actions */}
            <div className="p-3 space-y-1">
              <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider block px-2 pt-2 pb-1">
                Menu de Ferramentas
              </span>

              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onOpenTemplates();
                }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 active:bg-neutral-200 dark:active:bg-neutral-700 transition-colors cursor-pointer"
              >
                <LayoutTemplate className="w-4 h-4 text-neutral-600 dark:text-neutral-400" />
                <span>Modelos Prontos</span>
              </button>

              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onOpenFormats();
                }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 active:bg-neutral-200 dark:active:bg-neutral-700 transition-colors cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4 text-neutral-600 dark:text-neutral-400" />
                <span>Tamanhos & Formatos de Papel</span>
              </button>

              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onOpenPrint('batch-csv');
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-emerald-950/60 transition-colors cursor-pointer bg-emerald-50/50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/60"
              >
                <div className="flex items-center gap-3">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span className="font-semibold text-emerald-900 dark:text-emerald-300">Gerador em Lote (CSV/Excel/JSON)</span>
                </div>
                <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-900/60 px-1.5 py-0.5 rounded font-bold">
                  Lote
                </span>
              </button>

              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onOpenPrint('queue');
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-blue-950/60 transition-colors cursor-pointer bg-blue-50/50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/60"
              >
                <div className="flex items-center gap-3">
                  <ListOrdered className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span className="font-semibold text-blue-900 dark:text-blue-300">Fila de Impressão & Rolo Contínuo</span>
                </div>
                <span className="text-[10px] font-mono text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-blue-900/60 px-1.5 py-0.5 rounded font-bold">
                  Gap mm
                </span>
              </button>

              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onOpenElements();
                }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 active:bg-neutral-200 dark:active:bg-neutral-700 transition-colors cursor-pointer"
              >
                <Smile className="w-4 h-4 text-neutral-600 dark:text-neutral-400" />
                <span>Biblioteca de Ícones & Molduras</span>
              </button>

              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onOpenHistory();
                }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 active:bg-neutral-200 dark:active:bg-neutral-700 transition-colors cursor-pointer"
              >
                <FolderOpen className="w-4 h-4 text-neutral-600 dark:text-neutral-400" />
                <span>Projetos Salvos & Histórico</span>
              </button>
            </div>

            {/* Quick Workspace Toggles */}
            <div className="p-3 border-t border-neutral-200 dark:border-neutral-800 space-y-2">
              <span className="text-[10px] font-bold text-neutral-400 dark:text-neutral-500 uppercase tracking-wider block px-2 pb-1">
                Aparência & Guias
              </span>

              <button
                type="button"
                onClick={toggleTheme}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  isDark
                    ? 'bg-neutral-800 text-amber-300 border border-neutral-700'
                    : 'bg-neutral-50 text-neutral-700 hover:bg-neutral-100 border border-neutral-200'
                }`}
              >
                <div className="flex items-center gap-2">
                  {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-neutral-600" />}
                  <span>Tema Escuro</span>
                </div>
                <span className="text-[10px] font-mono font-bold">
                  {isDark ? 'ATIVO' : 'DESLIGADO'}
                </span>
              </button>

              <button
                onClick={() => toggleRealThermalPreview()}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  realThermalPreview
                    ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-800'
                    : 'bg-neutral-50 dark:bg-neutral-800/70 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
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
                    ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900'
                    : 'bg-neutral-50 dark:bg-neutral-800/70 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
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
                    ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-900 dark:text-blue-200 border border-blue-200 dark:border-blue-800'
                    : 'bg-neutral-50 dark:bg-neutral-800/70 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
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
                    ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-900 dark:text-blue-200 border border-blue-200 dark:border-blue-800'
                    : 'bg-neutral-50 dark:bg-neutral-800/70 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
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
                    ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900'
                    : 'bg-neutral-50 dark:bg-neutral-800/70 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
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
                className="w-full flex items-center justify-center gap-2 px-3 py-2 mt-2 bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 rounded-lg text-xs font-medium hover:bg-neutral-800 dark:hover:bg-white transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-blue-300 dark:text-blue-600" />
                <span>Auto-Organizar Layout</span>
              </button>
            </div>

            {/* Bottom Safe area button */}
            <div className="mt-auto p-4 border-t border-neutral-200 dark:border-neutral-800 pb-safe">
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onOpenPrint();
                }}
                className="w-full py-3 px-4 bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                <Printer className="w-4 h-4 text-neutral-200 dark:text-neutral-700" />
                <span>Imprimir & Exportar</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};


