import React, { useState } from 'react';
import {
  GOOGLE_FONTS_CATALOG,
  GoogleFontItem,
  loadGoogleFont,
  searchGoogleFontsCatalog,
} from '../utils/googleFonts';
import { X, Search, Sparkles, Check, Download, Type, Layers } from 'lucide-react';

interface GoogleFontsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentFont: string;
  onSelectFont: (fontFamily: string, applyToAllText?: boolean) => void;
}

export const GoogleFontsModal: React.FC<GoogleFontsModalProps> = ({
  isOpen,
  onClose,
  currentFont,
  onSelectFont,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [customFontInput, setCustomFontInput] = useState('');
  const [isLoadingFont, setIsLoadingFont] = useState(false);
  const [customLoadStatus, setCustomLoadStatus] = useState<string | null>(null);
  const [applyToAll, setApplyToAll] = useState(false);

  if (!isOpen) return null;

  const categories = [
    { id: 'all', label: 'Todas as Fontes' },
    { id: 'sans', label: 'Sem Serifa / Modernas' },
    { id: 'display', label: 'Display / Preço & Bold' },
    { id: 'serif', label: 'Serifada / Luxo & Jóias' },
    { id: 'mono', label: 'Mono / Códigos & Logística' },
    { id: 'handwriting', label: 'Manuscrita / Artesanato' },
    { id: 'decorative', label: 'Decorativa & Retrô' },
  ];

  const filteredFonts = searchGoogleFontsCatalog(searchQuery, selectedCategory);

  const handlePickFont = async (font: GoogleFontItem) => {
    setIsLoadingFont(true);
    await loadGoogleFont(font.id);
    setIsLoadingFont(false);
    onSelectFont(font.id, applyToAll);
    onClose();
  };

  const handleLoadCustomFont = async (e: React.FormEvent) => {
    e.preventDefault();
    const family = customFontInput.trim();
    if (!family) return;

    setIsLoadingFont(true);
    setCustomLoadStatus('Carregando do Google Fonts...');
    const ok = await loadGoogleFont(family);
    setIsLoadingFont(false);

    if (ok) {
      setCustomLoadStatus(`Fonte "${family}" carregada com sucesso!`);
      setTimeout(() => {
        onSelectFont(family, applyToAll);
        onClose();
      }, 500);
    } else {
      setCustomLoadStatus(`Não foi possível carregar "${family}". Verifique o nome exato no Google Fonts.`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/75 backdrop-blur-xs">
      <div className="relative w-full max-w-3xl bg-white dark:bg-neutral-900 rounded-2xl shadow-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-950/50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
              <Type className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100">Catálogo Google Fonts</h3>
                <span className="text-[10px] font-mono font-bold bg-blue-100 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full">
                  60+ Fontes Térmicas
                </span>
              </div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Puxe qualquer tipografia do Google Fonts diretamente para o canvas com renderização nítida
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Custom Font Input Bar */}
        <div className="px-6 py-2.5 bg-neutral-100/70 dark:bg-neutral-800/50 border-b border-neutral-200 dark:border-neutral-800 text-xs">
          <form onSubmit={handleLoadCustomFont} className="flex items-center gap-2">
            <span className="text-neutral-600 dark:text-neutral-300 font-semibold whitespace-nowrap flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Fonte Externa Personalizada:
            </span>
            <input
              type="text"
              placeholder="Digite o nome de qualquer fonte do Google Fonts (ex: Orbitron, Lobster, Oswald, Cormorant)..."
              value={customFontInput}
              onChange={(e) => setCustomFontInput(e.target.value)}
              className="flex-1 px-3 py-1.5 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 border border-neutral-300 dark:border-neutral-700 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-blue-600"
            />
            <button
              type="submit"
              disabled={isLoadingFont || !customFontInput.trim()}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-neutral-300 dark:disabled:bg-neutral-700 text-white rounded-lg font-medium text-xs transition-colors cursor-pointer flex items-center gap-1 shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Importar</span>
            </button>
          </form>
          {customLoadStatus && (
            <p className="text-[11px] text-blue-700 dark:text-blue-400 mt-1 font-medium">{customLoadStatus}</p>
          )}
        </div>

        {/* Search & Categories */}
        <div className="p-4 border-b border-neutral-200 dark:border-neutral-800 space-y-3 bg-white dark:bg-neutral-900">
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 dark:text-neutral-500" />
              <input
                type="text"
                placeholder="Pesquisar por nome ou uso (ex: preço, jóias, código, retrô)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 border border-neutral-200 dark:border-neutral-700 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-neutral-400"
              />
            </div>

            {/* Apply to all text toggle */}
            <label className="flex items-center gap-1.5 text-xs text-neutral-600 dark:text-neutral-300 cursor-pointer shrink-0 select-none bg-neutral-50 dark:bg-neutral-800 px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-700">
              <input
                type="checkbox"
                checked={applyToAll}
                onChange={(e) => setApplyToAll(e.target.checked)}
                className="rounded text-blue-600 accent-blue-600 cursor-pointer"
              />
              <span className="flex items-center gap-1">
                <Layers className="w-3.5 h-3.5 text-neutral-500 dark:text-neutral-400" />
                Aplicar a todos os textos
              </span>
            </label>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-2.5 py-1 rounded-md whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 font-medium'
                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Fonts Grid */}
        <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 md:grid-cols-2 gap-2.5 bg-neutral-50/50 dark:bg-neutral-950/40">
          {filteredFonts.length === 0 ? (
            <div className="col-span-2 text-center py-12 text-neutral-400 dark:text-neutral-500 text-xs">
              Nenhuma fonte encontrada para "{searchQuery}". Tente usar o campo acima para importar qualquer fonte externa do Google Fonts.
            </div>
          ) : (
            filteredFonts.map((font) => {
              const isSelected = currentFont.toLowerCase() === font.id.toLowerCase();
              return (
                <div
                  key={font.id}
                  onClick={() => handlePickFont(font)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex flex-col justify-between group hover:shadow-md ${
                    isSelected
                      ? 'border-blue-600 dark:border-blue-500 ring-2 ring-blue-500/20 bg-blue-50/30 dark:bg-blue-950/30'
                      : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 hover:border-neutral-400 dark:hover:border-neutral-600'
                  }`}
                >
                  <div className="flex items-start justify-between mb-1.5">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs text-neutral-900 dark:text-neutral-100">{font.name}</span>
                        {isSelected && (
                          <span className="flex items-center gap-0.5 text-[9px] bg-blue-600 text-white px-1.5 py-0.2 rounded font-semibold">
                            <Check className="w-2.5 h-2.5" /> Atual
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-neutral-400 dark:text-neutral-500 font-medium">
                        {font.categoryLabel}
                      </span>
                    </div>
                    <span className="text-[10px] text-neutral-400 dark:text-neutral-500 font-mono">
                      {font.weights.join(', ')}
                    </span>
                  </div>

                  {/* Sample Text Preview */}
                  <div
                    className="my-2 p-2.5 bg-neutral-50 dark:bg-neutral-950/70 rounded-lg text-neutral-900 dark:text-neutral-100 text-base leading-snug tracking-tight truncate border border-neutral-100 dark:border-neutral-800 group-hover:border-neutral-300 dark:group-hover:border-neutral-700"
                    style={{ fontFamily: `"${font.id}", sans-serif` }}
                  >
                    {font.sampleText || 'Abc 123 R$ 99,90'}
                  </div>

                  {font.recommendedFor && (
                    <div className="text-[10px] text-neutral-500 dark:text-neutral-400 line-clamp-1 italic mt-0.5">
                      💡 {font.recommendedFor}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
          <span>
            {filteredFonts.length} fontes disponíveis · Compatível com todas as impressoras térmicas
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 rounded-lg font-medium transition-colors cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
