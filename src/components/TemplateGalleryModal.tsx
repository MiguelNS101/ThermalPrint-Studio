import React, { useState } from 'react';
import { useLabel } from '../context/LabelContext';
import { LABEL_TEMPLATES, TemplateDefinition } from '../data/templates';
import { X, Check, LayoutTemplate, Tag, Truck, Home, Sparkles } from 'lucide-react';

interface TemplateGalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TemplateGalleryModal: React.FC<TemplateGalleryModalProps> = ({ isOpen, onClose }) => {
  const { loadTemplate } = useLabel();
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');

  if (!isOpen) return null;

  const categories = ['Todos', 'Produtos & Varejo', 'Envio & Logística', 'Organização & Casa', 'Adesivos Criativos'];

  const filteredTemplates = LABEL_TEMPLATES.filter(
    (t) => selectedCategory === 'Todos' || t.category === selectedCategory
  );

  const handleSelectTemplate = (template: TemplateDefinition) => {
    loadTemplate(template.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/60 dark:bg-black/75 backdrop-blur-xs">
      <div className="relative w-full max-w-4xl bg-white dark:bg-neutral-900 rounded-xl shadow-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <h3 className="text-sm sm:text-base font-semibold text-neutral-900 dark:text-neutral-100">Modelos Prontos de Design</h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Escolha um modelo e personalize textos, fotos e códigos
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
        <div className="flex items-center gap-1.5 px-3 sm:px-6 py-2.5 border-b border-neutral-100 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-950/50 overflow-x-auto text-xs">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 font-medium shadow-xs'
                  : 'bg-white dark:bg-neutral-800/80 text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-neutral-100 border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Template Cards Grid */}
        <div className="p-6 overflow-y-auto flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {filteredTemplates.map((template) => (
              <div
                key={template.id}
                onClick={() => handleSelectTemplate(template)}
                className="group p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 hover:border-neutral-900 dark:hover:border-neutral-400 bg-white dark:bg-neutral-800/50 hover:bg-neutral-50/50 dark:hover:bg-neutral-800 hover:shadow-xs transition-all cursor-pointer flex flex-col justify-between"
              >
                <div>
                  {/* Schematic Visual Badge */}
                  <div className="h-32 w-full bg-neutral-100/70 dark:bg-neutral-950/70 rounded-lg border border-neutral-200/60 dark:border-neutral-800 p-3 flex flex-col items-center justify-center mb-3 group-hover:bg-neutral-100 dark:group-hover:bg-neutral-950 transition-colors relative overflow-hidden">
                    <div
                      className="bg-white border-2 border-neutral-800 dark:border-neutral-700 shadow-sm flex flex-col items-center justify-center p-2 text-center"
                      style={{
                        width: template.project.widthMm >= 60 ? '80%' : '65%',
                        height: template.project.heightMm >= 40 ? '85%' : '65%',
                        borderRadius:
                          template.project.shape === 'circle' || template.project.shape === 'oval'
                            ? '999px'
                            : template.project.shape === 'tag'
                            ? '12px 12px 4px 4px'
                            : template.project.shape === 'badge'
                            ? '999px 999px 4px 4px'
                            : '4px',
                      }}
                    >
                      <span className="text-[10px] font-bold text-neutral-900 line-clamp-1">
                        {template.name}
                      </span>
                      <span className="text-[8px] font-mono text-neutral-500 mt-1">
                        {template.thumbnailTag}
                      </span>
                    </div>

                    <div className="absolute bottom-2 right-2 text-[9px] font-mono text-neutral-500 dark:text-neutral-300 bg-white/90 dark:bg-neutral-900/90 px-1.5 py-0.5 rounded border border-neutral-200 dark:border-neutral-700">
                      {template.project.widthMm}×{template.project.heightMm}mm
                    </div>
                  </div>

                  <h4 className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 line-clamp-1">{template.name}</h4>
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1 line-clamp-2 leading-relaxed">
                    {template.description}
                  </p>
                </div>

                <div className="pt-3 mt-3 border-t border-neutral-100 dark:border-neutral-700/60 flex items-center justify-between">
                  <span className="text-[10px] text-neutral-400 dark:text-neutral-500">{template.category}</span>
                  <span className="text-xs font-medium text-neutral-900 dark:text-neutral-100 group-hover:underline flex items-center gap-1">
                    Usar modelo <Check className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3 bg-neutral-50 dark:bg-neutral-950/60 border-t border-neutral-200 dark:border-neutral-800 text-xs text-neutral-500 dark:text-neutral-400">
          <span>{filteredTemplates.length} modelos prontos disponíveis</span>
          <button onClick={onClose} className="hover:text-neutral-900 dark:hover:text-neutral-100 font-medium cursor-pointer">
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
