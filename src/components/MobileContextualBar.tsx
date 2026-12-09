import React from 'react';
import { useLabel } from '../context/LabelContext';
import {
  Type,
  Image as ImageIcon,
  Barcode,
  QrCode,
  Smile,
  Square,
  Minus,
  Trash2,
  Copy,
  SlidersHorizontal,
  Check,
  Lock,
  Unlock,
} from 'lucide-react';

interface MobileContextualBarProps {
  onOpenProperties: () => void;
}

export const MobileContextualBar: React.FC<MobileContextualBarProps> = ({ onOpenProperties }) => {
  const {
    selectedElement,
    removeElement,
    duplicateElement,
    setSelectedElementId,
    updateElement,
  } = useLabel();

  if (!selectedElement) return null;

  const getElementIcon = () => {
    switch (selectedElement.type) {
      case 'text':
        return <Type className="w-4 h-4 text-neutral-100" />;
      case 'image':
        return <ImageIcon className="w-4 h-4 text-blue-400" />;
      case 'barcode':
        return <Barcode className="w-4 h-4 text-emerald-400" />;
      case 'qrcode':
        return <QrCode className="w-4 h-4 text-purple-400" />;
      case 'icon':
        return <Smile className="w-4 h-4 text-amber-400" />;
      case 'border':
        return <Square className="w-4 h-4 text-rose-400" />;
      case 'shape':
        return <Minus className="w-4 h-4 text-neutral-300" />;
      default:
        return null;
    }
  };

  const getElementTypeName = () => {
    switch (selectedElement.type) {
      case 'text':
        return 'Texto';
      case 'image':
        return 'Imagem';
      case 'barcode':
        return 'Cód. Barras';
      case 'qrcode':
        return 'QR Code';
      case 'icon':
        return 'Ícone';
      case 'border':
        return 'Moldura';
      case 'shape':
        return 'Linha';
      default:
        return 'Elemento';
    }
  };

  return (
    <div className="fixed bottom-[68px] left-3 right-3 z-30 md:hidden flex items-center justify-between gap-1.5 p-1.5 bg-neutral-900/95 dark:bg-neutral-800/95 backdrop-blur-md text-white rounded-xl shadow-xl border border-neutral-800 dark:border-neutral-700 animate-in fade-in slide-in-from-bottom-2 duration-150 select-none">
      {/* Element Info */}
      <div className="flex items-center gap-2 pl-2 pr-1 min-w-0 flex-1">
        <div className="w-6 h-6 rounded-md bg-neutral-800 dark:bg-neutral-900 flex items-center justify-center shrink-0">
          {getElementIcon()}
        </div>
        <div className="min-w-0">
          <span className="block text-xs font-semibold leading-tight truncate">
            {getElementTypeName()}
          </span>
          <span className="block text-[10px] text-neutral-400 font-mono leading-none">
            {selectedElement.width}×{selectedElement.height}mm {selectedElement.rotation ? `(${selectedElement.rotation}°)` : ''}
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-1 shrink-0">
        {/* Edit / Properties Button */}
        <button
          type="button"
          onClick={onOpenProperties}
          className="flex items-center gap-1 px-2.5 py-1.5 bg-white text-neutral-900 rounded-lg text-xs font-semibold hover:bg-neutral-100 active:scale-95 transition-all cursor-pointer min-h-[36px]"
          title="Editar propriedades"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Editar</span>
        </button>

        {/* Lock / Unlock */}
        <button
          type="button"
          onClick={() => updateElement(selectedElement.id, { locked: !selectedElement.locked })}
          className={`p-2 rounded-lg transition-colors cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center ${
            selectedElement.locked ? 'text-amber-400 bg-neutral-800' : 'text-neutral-300 hover:text-white'
          }`}
          title={selectedElement.locked ? 'Desbloquear' : 'Bloquear'}
        >
          {selectedElement.locked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
        </button>

        {/* Duplicate */}
        <button
          type="button"
          onClick={() => duplicateElement(selectedElement.id)}
          className="p-2 text-neutral-300 hover:text-white rounded-lg hover:bg-neutral-800 transition-colors cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center"
          title="Duplicar elemento"
        >
          <Copy className="w-4 h-4" />
        </button>

        {/* Delete */}
        <button
          type="button"
          onClick={() => removeElement(selectedElement.id)}
          className="p-2 text-red-400 hover:text-red-300 rounded-lg hover:bg-neutral-800 transition-colors cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center"
          title="Excluir elemento"
        >
          <Trash2 className="w-4 h-4" />
        </button>

        {/* Deselect / Done */}
        <button
          type="button"
          onClick={() => setSelectedElementId(null)}
          className="p-2 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800 transition-colors cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center"
          title="Concluir seleção"
        >
          <Check className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
