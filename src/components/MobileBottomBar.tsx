import React from 'react';
import { useLabel } from '../context/LabelContext';
import {
  Plus,
  SlidersHorizontal,
  Layers,
  Undo2,
  Redo2,
  LayoutGrid,
} from 'lucide-react';

interface MobileBottomBarProps {
  onOpenAddMenu: () => void;
  onOpenProperties: () => void;
  onOpenLayers: () => void;
  onOpenFormatSelector: () => void;
}

export const MobileBottomBar: React.FC<MobileBottomBarProps> = ({
  onOpenAddMenu,
  onOpenProperties,
  onOpenLayers,
  onOpenFormatSelector,
}) => {
  const {
    selectedElement,
    project,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useLabel();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 md:hidden bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md border-t border-neutral-200 dark:border-neutral-800 select-none pb-safe transition-colors">
      <div className="flex items-center justify-around px-2 py-1.5 h-14">
        {/* 1. Add Element Primary Button */}
        <button
          type="button"
          onClick={onOpenAddMenu}
          className="flex flex-col items-center justify-center gap-0.5 px-2 py-1 text-neutral-900 dark:text-neutral-100 active:scale-95 transition-transform cursor-pointer min-w-[56px] min-h-[44px]"
          aria-label="Adicionar Elemento"
        >
          <div className="w-8 h-8 rounded-full bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 flex items-center justify-center shadow-xs">
            <Plus className="w-5 h-5 stroke-[2.5]" />
          </div>
          <span className="text-[10px] font-semibold text-neutral-900 dark:text-neutral-100 leading-tight">
            Adicionar
          </span>
        </button>

        {/* 2. Properties (Contextual) */}
        <button
          type="button"
          onClick={onOpenProperties}
          className={`flex flex-col items-center justify-center gap-0.5 px-2 py-1 transition-colors cursor-pointer min-w-[56px] min-h-[44px] ${
            selectedElement
              ? 'text-blue-600 dark:text-blue-400 font-semibold'
              : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
          }`}
          aria-label="Abrir Propriedades"
        >
          <div className="relative">
            <SlidersHorizontal className="w-5 h-5" />
            {selectedElement && (
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400" />
            )}
          </div>
          <span className="text-[10px] leading-tight">
            {selectedElement ? 'Editar' : 'Ajustes'}
          </span>
        </button>

        {/* 3. Layers */}
        <button
          type="button"
          onClick={onOpenLayers}
          className="flex flex-col items-center justify-center gap-0.5 px-2 py-1 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors cursor-pointer min-w-[56px] min-h-[44px]"
          aria-label="Ver Camadas"
        >
          <div className="relative">
            <Layers className="w-5 h-5" />
            <span className="absolute -top-1.5 -right-2 px-1 text-[9px] font-mono font-bold bg-neutral-100 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 rounded-full">
              {project.elements.length}
            </span>
          </div>
          <span className="text-[10px] leading-tight">Camadas</span>
        </button>

        {/* 4. Formats / Size */}
        <button
          type="button"
          onClick={onOpenFormatSelector}
          className="flex flex-col items-center justify-center gap-0.5 px-2 py-1 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors cursor-pointer min-w-[56px] min-h-[44px]"
          aria-label="Alterar Tamanho"
        >
          <LayoutGrid className="w-5 h-5" />
          <span className="text-[10px] leading-tight">Tamanho</span>
        </button>

        {/* 5. Undo / Redo Dual Action */}
        <div className="flex items-center gap-0.5 px-1">
          <button
            type="button"
            onClick={undo}
            disabled={!canUndo}
            className="p-2 text-neutral-700 dark:text-neutral-200 disabled:text-neutral-300 dark:disabled:text-neutral-700 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer min-w-[40px] min-h-[44px] flex items-center justify-center"
            title="Desfazer"
            aria-label="Desfazer"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={!canRedo}
            className="p-2 text-neutral-700 dark:text-neutral-200 disabled:text-neutral-300 dark:disabled:text-neutral-700 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer min-w-[40px] min-h-[44px] flex items-center justify-center"
            title="Refazer"
            aria-label="Refazer"
          >
            <Redo2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </nav>
  );
};
