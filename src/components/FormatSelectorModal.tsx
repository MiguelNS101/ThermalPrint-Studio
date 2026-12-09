import React, { useState, useEffect } from 'react';
import { useLabel } from '../context/LabelContext';
import { LABEL_FORMAT_PRESETS } from '../data/formatPresets';
import { LabelFormatPreset, LabelShape } from '../types/label';
import { X, Check, Sparkles, SlidersHorizontal, Info } from 'lucide-react';

interface FormatSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FormatSelectorModal: React.FC<FormatSelectorModalProps> = ({ isOpen, onClose }) => {
  const { project, setLabelDimensions } = useLabel();

  const [activeCategory, setActiveCategory] = useState<string>('thermal-roll');
  const [autoFit, setAutoFit] = useState<boolean>(true);

  // Custom dimension form state
  const [customWidth, setCustomWidth] = useState<number>(project.widthMm);
  const [customHeight, setCustomHeight] = useState<number>(project.heightMm);
  const [customShape, setCustomShape] = useState<LabelShape>(project.shape);
  const [customRadius, setCustomRadius] = useState<number>(project.cornerRadiusMm || 2);
  const [isCustomMode, setIsCustomMode] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      setCustomWidth(project.widthMm);
      setCustomHeight(project.heightMm);
      setCustomShape(project.shape);
      setCustomRadius(project.cornerRadiusMm || 2);
    }
  }, [isOpen, project.widthMm, project.heightMm, project.shape, project.cornerRadiusMm]);

  if (!isOpen) return null;

  const handleSelectPreset = (preset: LabelFormatPreset) => {
    setLabelDimensions(preset.widthMm, preset.heightMm, preset.shape, preset.cornerRadiusMm, autoFit);
    onClose();
  };

  const handleApplyCustom = () => {
    const w = Math.max(10, Math.min(300, Number(customWidth) || 50));
    const h = Math.max(10, Math.min(350, Number(customHeight) || 30));
    const r = customShape === 'circle' ? w / 2 : Math.max(0, Math.min(w / 2, Number(customRadius) || 0));

    setLabelDimensions(w, h, customShape, r, autoFit);
    onClose();
  };

  const filteredPresets = LABEL_FORMAT_PRESETS.filter((p) => p.category === activeCategory);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/60 dark:bg-black/75 backdrop-blur-xs">
      <div className="relative w-full max-w-2xl bg-white dark:bg-neutral-900 rounded-xl shadow-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <h3 className="text-sm sm:text-base font-semibold text-neutral-900 dark:text-neutral-100">Formato & Tamanho da Etiqueta</h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Escolha o formato do seu rolo térmico, adesivo ou folha A4
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-1 px-3 sm:px-6 pt-2.5 pb-2 border-b border-neutral-100 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-950/50 overflow-x-auto text-xs">
          {[
            { id: 'thermal-roll', label: 'Rolos Térmicos Mini' },
            { id: 'round', label: 'Adesivos Redondos' },
            { id: 'specialty', label: 'Jóias & Cabos' },
            { id: 'continuous', label: 'Rolo Contínuo' },
            { id: 'sheet-a4', label: 'Folha A4 (Grade)' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                setActiveCategory(cat.id);
                setIsCustomMode(false);
              }}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                !isCustomMode && activeCategory === cat.id
                  ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 font-medium shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800'
              }`}
            >
              {cat.label}
            </button>
          ))}
          <button
            onClick={() => setIsCustomMode(true)}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors flex items-center gap-1 cursor-pointer ${
              isCustomMode
                ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 font-medium shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Personalizado (mm)
          </button>
        </div>

        {/* Auto-fit toggle notification banner */}
        <div className="px-6 py-2.5 bg-blue-50/70 dark:bg-blue-950/40 border-b border-blue-100 dark:border-blue-900/60 flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer text-xs text-blue-900 dark:text-blue-200 font-medium">
            <input
              type="checkbox"
              checked={autoFit}
              onChange={(e) => setAutoFit(e.target.checked)}
              className="rounded border-blue-300 dark:border-blue-700 accent-blue-600 w-4 h-4"
            />
            <span className="flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              Auto-adaptar layout e elementos para o novo tamanho
            </span>
          </label>
          <span className="text-[11px] text-blue-700 dark:text-blue-300 hidden sm:inline">Evita cortes e reajusta proporções</span>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {!isCustomMode ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredPresets.map((preset) => {
                const isSelected =
                  project.widthMm === preset.widthMm &&
                  project.heightMm === preset.heightMm &&
                  project.shape === preset.shape;

                return (
                  <button
                    key={preset.id}
                    onClick={() => handleSelectPreset(preset)}
                    className={`p-4 rounded-xl border text-left transition-all flex items-start gap-3 cursor-pointer ${
                      isSelected
                        ? 'border-neutral-900 dark:border-neutral-100 bg-neutral-900/5 dark:bg-neutral-800 ring-1 ring-neutral-900 dark:ring-neutral-100'
                        : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-600 bg-white dark:bg-neutral-800/50 hover:bg-neutral-50/50 dark:hover:bg-neutral-800'
                    }`}
                  >
                    <div
                      className={`w-12 h-10 border border-neutral-300 dark:border-neutral-600 bg-white flex items-center justify-center shrink-0 shadow-2xs ${
                        preset.shape === 'circle' || preset.shape === 'oval'
                          ? 'rounded-full'
                          : preset.shape === 'badge'
                          ? 'rounded-t-full rounded-b-xs'
                          : preset.shape === 'tag'
                          ? 'rounded-t-xs rounded-b-md'
                          : preset.shape === 'rounded'
                          ? 'rounded-md'
                          : 'rounded-xs'
                      }`}
                      style={{
                        aspectRatio: `${preset.widthMm} / ${preset.heightMm}`,
                      }}
                    >
                      <span className="text-[9px] font-mono text-neutral-500">
                        {preset.widthMm}×{preset.heightMm}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">{preset.name}</span>
                        {isSelected && <Check className="w-4 h-4 text-neutral-900 dark:text-neutral-100 shrink-0" />}
                      </div>
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5 line-clamp-2">{preset.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            /* Custom Dimension Inputs */
            <div className="space-y-4 max-w-lg mx-auto py-2">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">Largura (mm)</label>
                  <input
                    type="number"
                    min={10}
                    max={300}
                    value={customWidth}
                    onChange={(e) => setCustomWidth(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 border border-neutral-200 dark:border-neutral-700 rounded-lg focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-neutral-400 font-mono"
                  />
                  <span className="text-[10px] text-neutral-400 dark:text-neutral-500 mt-1 block">Ex: 50 para rolo 50mm</span>
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">Altura (mm)</label>
                  <input
                    type="number"
                    min={10}
                    max={350}
                    value={customHeight}
                    onChange={(e) => setCustomHeight(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 border border-neutral-200 dark:border-neutral-700 rounded-lg focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-neutral-400 font-mono"
                  />
                  <span className="text-[10px] text-neutral-400 dark:text-neutral-500 mt-1 block">Ex: 30 para etiqueta 30mm</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                  Formato do Papel / Corte Die-Cut
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'rectangle', label: 'Retangular Reto', desc: '90° Padrão' },
                    { id: 'rounded', label: 'Arredondado', desc: 'Raio suave' },
                    { id: 'circle', label: 'Circular', desc: 'Selo Ø redondo' },
                    { id: 'oval', label: 'Oval / Elíptica', desc: 'Potes e mel' },
                    { id: 'tag', label: 'Tag com Furo', desc: 'Vestuário / Roupas' },
                    { id: 'jewelry', label: 'Jóias (Haltere)', desc: 'Anéis e armações' },
                    { id: 'cable', label: 'Cabos (Bandeira)', desc: 'Fios e rede' },
                    { id: 'badge', label: 'Brasão / Arco', desc: 'Topo curvo' },
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setCustomShape(s.id as LabelShape)}
                      className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                        customShape === s.id
                          ? 'border-neutral-900 dark:border-neutral-100 bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 shadow-xs'
                          : 'border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800/60 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                      }`}
                    >
                      <div className="text-xs font-semibold leading-tight">{s.label}</div>
                      <div
                        className={`text-[10px] mt-0.5 truncate ${
                          customShape === s.id ? 'text-neutral-300 dark:text-neutral-600' : 'text-neutral-400 dark:text-neutral-500'
                        }`}
                      >
                        {s.desc}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {customShape === 'rounded' && (
                <div>
                  <div className="flex justify-between text-xs text-neutral-600 dark:text-neutral-400 mb-1">
                    <span>Raio dos cantos (arredondamento)</span>
                    <span className="font-mono">{customRadius} mm</span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={10}
                    step={0.5}
                    value={customRadius}
                    onChange={(e) => setCustomRadius(Number(e.target.value))}
                    className="w-full accent-neutral-900 dark:accent-neutral-100"
                  />
                </div>
              )}

              <div className="pt-4 flex justify-end">
                <button
                  type="button"
                  onClick={handleApplyCustom}
                  className="px-5 py-2.5 text-xs font-semibold text-white dark:text-neutral-900 bg-neutral-900 dark:bg-neutral-100 hover:bg-neutral-800 dark:hover:bg-neutral-200 rounded-lg shadow-xs transition-colors cursor-pointer"
                >
                  Aplicar Dimensões Personalizadas
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3 bg-neutral-50 dark:bg-neutral-950/60 border-t border-neutral-200 dark:border-neutral-800 text-xs text-neutral-500 dark:text-neutral-400">
          <span>Tamanho atual: {project.widthMm} × {project.heightMm} mm</span>
          <button onClick={onClose} className="hover:text-neutral-900 dark:hover:text-neutral-100 font-medium cursor-pointer">
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
