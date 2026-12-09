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
  X,
  FileSpreadsheet,
  ListOrdered,
  FileCode,
} from 'lucide-react';

interface MobileAddMenuModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenImageModal: () => void;
  onOpenSvgModal?: () => void;
  onOpenElementLibrary: (tab?: 'icons' | 'borders') => void;
  onOpenBulk?: () => void;
  onOpenQueue?: () => void;
}

export const MobileAddMenuModal: React.FC<MobileAddMenuModalProps> = ({
  isOpen,
  onClose,
  onOpenImageModal,
  onOpenSvgModal,
  onOpenElementLibrary,
  onOpenBulk,
  onOpenQueue,
}) => {
  const { addElement } = useLabel();

  if (!isOpen) return null;

  const items = [
    {
      id: 'text',
      title: 'Texto',
      desc: 'Título, preço, descrição, aviso',
      icon: <Type className="w-5 h-5 text-neutral-900 dark:text-neutral-100" />,
      action: () => addElement('text'),
    },
    {
      id: 'image',
      title: 'Logo ou Foto',
      desc: 'PNG/JPG da galeria ou arquivo',
      icon: <ImageIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />,
      action: onOpenImageModal,
    },
    {
      id: 'svg',
      title: 'Vetor SVG Puro',
      desc: 'Upload de .svg ou código ultra-nítido',
      icon: <FileCode className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />,
      action: () => (onOpenSvgModal ? onOpenSvgModal() : onOpenImageModal()),
    },
    {
      id: 'barcode',
      title: 'Cód. Barras',
      desc: 'EAN-13, Code 128 para produtos',
      icon: <Barcode className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />,
      action: () => addElement('barcode'),
    },
    {
      id: 'qrcode',
      title: 'QR Code',
      desc: 'Chave Pix, Link, WhatsApp, Wi-Fi',
      icon: <QrCode className="w-5 h-5 text-purple-600 dark:text-purple-400" />,
      action: () => addElement('qrcode'),
    },
    {
      id: 'icons',
      title: 'Ícones & Selos',
      desc: 'Cuidado, eco, entrega, redes',
      icon: <Smile className="w-5 h-5 text-amber-600 dark:text-amber-400" />,
      action: () => onOpenElementLibrary('icons'),
    },
    {
      id: 'borders',
      title: 'Molduras Térmicas',
      desc: 'Bordas decorativas e selos',
      icon: <Square className="w-5 h-5 text-rose-600 dark:text-rose-400" />,
      action: () => onOpenElementLibrary('borders'),
    },
    {
      id: 'shape',
      title: 'Linha Divisória',
      desc: 'Separador limpo entre seções',
      icon: <Minus className="w-5 h-5 text-neutral-600 dark:text-neutral-300" />,
      action: () => addElement('shape'),
    },
    ...(onOpenBulk
      ? [
          {
            id: 'bulk',
            title: 'Gerador em Lote (CSV/Excel/JSON)',
            desc: 'Sequencial ou importação de planilha',
            icon: <FileSpreadsheet className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />,
            action: onOpenBulk,
          },
        ]
      : []),
    ...(onOpenQueue
      ? [
          {
            id: 'queue',
            title: 'Fila de Impressão Contínua',
            desc: 'Ajuste de espaçamento (gap) em mm',
            icon: <ListOrdered className="w-5 h-5 text-blue-700 dark:text-blue-400" />,
            action: onOpenQueue,
          },
        ]
      : []),
  ];

  return (
    <div className="fixed inset-0 z-50 md:hidden flex flex-col justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 dark:bg-black/75 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Sheet Container */}
      <div className="relative bg-white dark:bg-neutral-900 border-t border-neutral-200 dark:border-neutral-800 rounded-t-2xl shadow-2xl z-10 max-h-[85vh] flex flex-col animate-in slide-in-from-bottom duration-200">
        {/* Drag handle */}
        <div className="w-10 h-1 bg-neutral-300 dark:bg-neutral-700 rounded-full mx-auto my-2.5 shrink-0" />

        {/* Sheet Header */}
        <div className="flex items-center justify-between px-5 py-2.5 border-b border-neutral-100 dark:border-neutral-800">
          <div>
            <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100">Adicionar Elemento</h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Toque em um item para inserir na sua etiqueta</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Items Grid */}
        <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-2 overflow-y-auto pb-safe">
          {items.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                item.action();
                onClose();
              }}
              className="flex items-center gap-3.5 p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-800/60 hover:bg-neutral-100 dark:hover:bg-neutral-800 active:bg-neutral-200 dark:active:bg-neutral-700 active:scale-[0.99] text-left transition-all cursor-pointer min-h-[56px]"
            >
              <div className="w-10 h-10 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 flex items-center justify-center shrink-0 shadow-2xs">
                {item.icon}
              </div>
              <div className="flex-1 min-w-0">
                <span className="block text-sm font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                  {item.title}
                </span>
                <span className="block text-xs text-neutral-500 dark:text-neutral-400 truncate">
                  {item.desc}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
