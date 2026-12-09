import React, { useState, useEffect } from 'react';
import { useLabel } from '../context/LabelContext';
import { ICON_LIBRARY, ICON_CATEGORIES, IconDefinition } from '../data/iconLibrary';
import { BORDER_PRESETS, BorderPreset } from '../data/borderLibrary';
import { X, Search, Sparkles, Square, Globe, Loader2, ArrowRight } from 'lucide-react';

interface ElementLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'icons' | 'borders';
}

const POPULAR_CLOUD_TAGS = [
  { label: 'Roupas & Moda', query: 'clothing' },
  { label: 'Café & Bebidas', query: 'coffee' },
  { label: 'WhatsApp', query: 'whatsapp' },
  { label: 'Pix & Dinheiro', query: 'money' },
  { label: 'Envio & Frágil', query: 'delivery' },
  { label: 'Coração & Amor', query: 'heart' },
  { label: 'Estrela / Avaliação', query: 'star' },
  { label: 'Cosméticos & Beleza', query: 'cosmetics' },
  { label: 'Pets & Animais', query: 'pet' },
  { label: 'Reciclagem & Eco', query: 'recycle' },
  { label: 'Tesoura & Costura', query: 'scissors' },
  { label: 'Presente & Mimo', query: 'gift' },
];

function renderBorderThumbnail(style: BorderPreset['style']) {
  switch (style) {
    case 'double':
      return (
        <svg viewBox="0 0 100 60" className="w-full h-full text-neutral-800">
          <rect x="5" y="5" width="90" height="50" fill="none" stroke="currentColor" strokeWidth="2" rx="2" />
          <rect x="10" y="10" width="80" height="40" fill="none" stroke="currentColor" strokeWidth="1" rx="1" />
        </svg>
      );
    case 'dashed':
      return (
        <svg viewBox="0 0 100 60" className="w-full h-full text-neutral-800">
          <rect x="6" y="6" width="88" height="48" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="6,4" rx="2" />
        </svg>
      );
    case 'dotted':
      return (
        <svg viewBox="0 0 100 60" className="w-full h-full text-neutral-800">
          <rect x="6" y="6" width="88" height="48" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="2,3" rx="2" />
        </svg>
      );
    case 'stitch':
      return (
        <svg viewBox="0 0 100 60" className="w-full h-full text-neutral-800">
          <rect x="5" y="5" width="90" height="50" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="5,3" rx="2" />
          <rect x="10" y="10" width="80" height="40" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="4,2.5" rx="1" />
        </svg>
      );
    case 'industrial':
      return (
        <svg viewBox="0 0 100 60" className="w-full h-full text-neutral-800">
          <polygon points="15,5 85,5 95,15 95,45 85,55 15,55 5,45 5,15" fill="none" stroke="currentColor" strokeWidth="2" />
          <circle cx="14" cy="14" r="1.5" fill="currentColor" />
          <circle cx="86" cy="14" r="1.5" fill="currentColor" />
          <circle cx="86" cy="46" r="1.5" fill="currentColor" />
          <circle cx="14" cy="46" r="1.5" fill="currentColor" />
        </svg>
      );
    case 'ticket':
      return (
        <svg viewBox="0 0 100 60" className="w-full h-full text-neutral-800">
          <path d="M 6,6 H 94 V 24 A 6,6 0 0,0 94,36 V 54 H 6 V 36 A 6,6 0 0,0 6,24 Z" fill="none" stroke="currentColor" strokeWidth="2" />
          <line x1="32" y1="6" x2="32" y2="54" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3,3" />
        </svg>
      );
    case 'vintage':
      return (
        <svg viewBox="0 0 100 60" className="w-full h-full text-neutral-800">
          <rect x="5" y="5" width="90" height="50" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <rect x="10" y="10" width="80" height="40" fill="none" stroke="currentColor" strokeWidth="1" />
          <path d="M 10,20 V 10 H 20 M 80,10 H 90 V 20 M 90,40 V 50 H 80 M 20,50 H 10 V 40" fill="none" stroke="currentColor" strokeWidth="2" />
          <polygon points="15,13 17,15 15,17 13,15" fill="currentColor" />
          <polygon points="85,13 87,15 85,17 83,15" fill="currentColor" />
          <polygon points="85,43 87,45 85,47 83,45" fill="currentColor" />
          <polygon points="15,43 17,45 15,47 13,45" fill="currentColor" />
        </svg>
      );
    case 'certificate':
      return (
        <svg viewBox="0 0 100 60" className="w-full h-full text-neutral-800">
          <rect x="5" y="5" width="90" height="50" fill="none" stroke="currentColor" strokeWidth="2" />
          <rect x="10" y="10" width="80" height="40" fill="none" stroke="currentColor" strokeWidth="1" />
          <rect x="5" y="5" width="10" height="10" fill="currentColor" />
          <rect x="85" y="5" width="10" height="10" fill="currentColor" />
          <rect x="85" y="45" width="10" height="10" fill="currentColor" />
          <rect x="5" y="45" width="10" height="10" fill="currentColor" />
          <circle cx="10" cy="10" r="1.5" fill="#ffffff" />
          <circle cx="90" cy="10" r="1.5" fill="#ffffff" />
          <circle cx="90" cy="50" r="1.5" fill="#ffffff" />
          <circle cx="10" cy="50" r="1.5" fill="#ffffff" />
        </svg>
      );
    case 'floral':
      return (
        <svg viewBox="0 0 100 60" className="w-full h-full text-neutral-800">
          <line x1="22" y1="6" x2="78" y2="6" stroke="currentColor" strokeWidth="1.5" />
          <line x1="94" y1="20" x2="94" y2="40" stroke="currentColor" strokeWidth="1.5" />
          <line x1="78" y1="54" x2="22" y2="54" stroke="currentColor" strokeWidth="1.5" />
          <line x1="6" y1="40" x2="6" y2="20" stroke="currentColor" strokeWidth="1.5" />
          <path d="M 6,20 Q 14,14 20,6 Q 12,10 6,20" fill="currentColor" />
          <path d="M 94,20 Q 86,14 80,6 Q 88,10 94,20" fill="currentColor" />
          <path d="M 94,40 Q 86,46 80,54 Q 88,50 94,40" fill="currentColor" />
          <path d="M 6,40 Q 14,46 20,54 Q 12,50 6,40" fill="currentColor" />
        </svg>
      );
    case 'sawtooth':
      return (
        <svg viewBox="0 0 100 60" className="w-full h-full text-neutral-800">
          <path d="M 6,6 L 15,9 L 24,6 L 33,9 L 42,6 L 51,9 L 60,6 L 69,9 L 78,6 L 87,9 L 94,6 L 91,15 L 94,24 L 91,33 L 94,42 L 91,51 L 94,54 L 85,51 L 76,54 L 67,51 L 58,54 L 49,51 L 40,54 L 31,51 L 22,54 L 13,51 L 6,54 L 9,45 L 6,36 L 9,27 L 6,18 Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case 'postage':
      return (
        <svg viewBox="0 0 100 60" className="w-full h-full text-neutral-800">
          <rect x="5" y="5" width="90" height="50" fill="none" stroke="currentColor" strokeWidth="2" />
          <rect x="11" y="11" width="78" height="38" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="4,2" />
        </svg>
      );
    case 'scalloped':
      return (
        <svg viewBox="0 0 100 60" className="w-full h-full text-neutral-800">
          <rect x="6" y="6" width="88" height="48" fill="none" stroke="currentColor" strokeWidth="1.5" rx="4" />
          <path d="M 12,6 Q 16,3 20,6 Q 24,3 28,6 Q 32,3 36,6 Q 40,3 44,6 Q 48,3 52,6 Q 56,3 60,6 Q 64,3 68,6 Q 72,3 76,6 Q 80,3 84,6 Q 88,3 92,6" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case 'hazard':
      return (
        <svg viewBox="0 0 100 60" className="w-full h-full text-neutral-800">
          <rect x="5" y="5" width="90" height="50" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <rect x="5" y="5" width="90" height="9" fill="none" stroke="currentColor" strokeWidth="1" />
          <line x1="12" y1="5" x2="21" y2="14" stroke="currentColor" strokeWidth="2" />
          <line x1="26" y1="5" x2="35" y2="14" stroke="currentColor" strokeWidth="2" />
          <line x1="40" y1="5" x2="49" y2="14" stroke="currentColor" strokeWidth="2" />
          <line x1="54" y1="5" x2="63" y2="14" stroke="currentColor" strokeWidth="2" />
          <line x1="68" y1="5" x2="77" y2="14" stroke="currentColor" strokeWidth="2" />
          <line x1="82" y1="5" x2="91" y2="14" stroke="currentColor" strokeWidth="2" />
          <rect x="5" y="46" width="90" height="9" fill="none" stroke="currentColor" strokeWidth="1" />
          <line x1="12" y1="46" x2="21" y2="55" stroke="currentColor" strokeWidth="2" />
          <line x1="26" y1="46" x2="35" y2="55" stroke="currentColor" strokeWidth="2" />
          <line x1="40" y1="46" x2="49" y2="55" stroke="currentColor" strokeWidth="2" />
          <line x1="54" y1="46" x2="63" y2="55" stroke="currentColor" strokeWidth="2" />
          <line x1="68" y1="46" x2="77" y2="55" stroke="currentColor" strokeWidth="2" />
          <line x1="82" y1="46" x2="91" y2="55" stroke="currentColor" strokeWidth="2" />
        </svg>
      );
    case 'corner-brackets':
      return (
        <svg viewBox="0 0 100 60" className="w-full h-full text-neutral-800">
          <path d="M 6,20 L 6,6 L 20,6" fill="none" stroke="currentColor" strokeWidth="2.5" />
          <path d="M 80,6 L 94,6 L 94,20" fill="none" stroke="currentColor" strokeWidth="2.5" />
          <path d="M 94,40 L 94,54 L 80,54" fill="none" stroke="currentColor" strokeWidth="2.5" />
          <path d="M 20,54 L 6,54 L 6,40" fill="none" stroke="currentColor" strokeWidth="2.5" />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" />
          <circle cx="88" cy="12" r="1.5" fill="currentColor" />
          <circle cx="88" cy="48" r="1.5" fill="currentColor" />
          <circle cx="12" cy="48" r="1.5" fill="currentColor" />
        </svg>
      );
    case 'coupon':
      return (
        <svg viewBox="0 0 100 60" className="w-full h-full text-neutral-800">
          <path d="M 6,6 L 94,6 L 94,24 A 6,6 0 0,0 94,36 L 94,54 L 6,54 L 6,36 A 6,6 0 0,0 6,24 Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4,2.5" />
          <line x1="16" y1="30" x2="84" y2="30" stroke="currentColor" strokeWidth="1" strokeDasharray="2,2" />
        </svg>
      );
    case 'receipt-tear':
      return (
        <svg viewBox="0 0 100 60" className="w-full h-full text-neutral-800">
          <path d="M 6,10 L 14,6 L 22,10 L 30,6 L 38,10 L 46,6 L 54,10 L 62,6 L 70,10 L 78,6 L 86,10 L 94,6 L 94,54 L 86,50 L 78,54 L 70,50 L 62,54 L 54,50 L 46,54 L 38,50 L 30,54 L 22,50 L 14,54 L 6,50 Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case 'diamond-chain':
      return (
        <svg viewBox="0 0 100 60" className="w-full h-full text-neutral-800">
          <rect x="6" y="6" width="88" height="48" fill="none" stroke="currentColor" strokeWidth="1" />
          <polygon points="15,6 18,3 21,6 18,9" fill="currentColor" />
          <polygon points="35,6 38,3 41,6 38,9" fill="currentColor" />
          <polygon points="55,6 58,3 61,6 58,9" fill="currentColor" />
          <polygon points="75,6 78,3 81,6 78,9" fill="currentColor" />
          <polygon points="15,54 18,51 21,54 18,57" fill="currentColor" />
          <polygon points="35,54 38,51 41,54 38,57" fill="currentColor" />
          <polygon points="55,54 58,51 61,54 58,57" fill="currentColor" />
          <polygon points="75,54 78,51 81,54 78,57" fill="currentColor" />
        </svg>
      );
    case 'bar-frame':
      return (
        <svg viewBox="0 0 100 60" className="w-full h-full text-neutral-800">
          <rect x="6" y="6" width="88" height="10" fill="currentColor" />
          <rect x="6" y="44" width="88" height="10" fill="currentColor" />
          <rect x="6" y="6" width="88" height="48" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <rect x="10" y="20" width="80" height="20" fill="none" stroke="currentColor" strokeWidth="0.8" />
        </svg>
      );
    case 'art-deco':
      return (
        <svg viewBox="0 0 100 60" className="w-full h-full text-neutral-800">
          <path d="M 20,6 L 80,6 L 80,12 L 88,12 L 88,20 L 94,20 L 94,40 L 88,40 L 88,48 L 80,48 L 80,54 L 20,54 L 20,48 L 12,48 L 12,40 L 6,40 L 6,20 L 12,20 L 12,12 L 20,12 Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <rect x="22" y="14" width="56" height="32" fill="none" stroke="currentColor" strokeWidth="0.8" />
        </svg>
      );
    case 'solid':
    default:
      return (
        <svg viewBox="0 0 100 60" className="w-full h-full text-neutral-800">
          <rect x="6" y="6" width="88" height="48" fill="none" stroke="currentColor" strokeWidth="2" rx="2" />
        </svg>
      );
  }
}

export const ElementLibraryModal: React.FC<ElementLibraryModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'icons',
}) => {
  const { addElement, updateElement, project } = useLabel();
  const [activeTab, setActiveTab] = useState<'icons' | 'cloud' | 'borders'>(
    initialTab === 'borders' ? 'borders' : 'icons'
  );
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [borderCategory, setBorderCategory] = useState<string>('Todos');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Cloud API Search State
  const [cloudQuery, setCloudQuery] = useState<string>('');
  const [cloudIcons, setCloudIcons] = useState<string[]>([]);
  const [isSearchingCloud, setIsSearchingCloud] = useState<boolean>(false);
  const [cloudSearchError, setCloudSearchError] = useState<string | null>(null);
  const [loadingIconId, setLoadingIconId] = useState<string | null>(null);

  // Sync initial tab when modal opens
  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  // Auto-load starter cloud icons when cloud tab opens if empty
  useEffect(() => {
    if (isOpen && activeTab === 'cloud' && cloudIcons.length === 0 && !isSearchingCloud) {
      searchIconifyApi('tag');
    }
  }, [isOpen, activeTab]);

  if (!isOpen) return null;

  const searchIconifyApi = async (query: string) => {
    const q = query.trim();
    if (!q) return;
    setIsSearchingCloud(true);
    setCloudSearchError(null);

    const endpoints = [
      `/api/iconify/search?query=${encodeURIComponent(q)}&limit=64`,
      `https://api.iconify.design/search?query=${encodeURIComponent(q)}&limit=64`,
      `https://api.simplesvg.com/search?query=${encodeURIComponent(q)}&limit=64`,
    ];

    let foundIcons: string[] = [];
    let success = false;

    for (const ep of endpoints) {
      try {
        const res = await fetch(ep);
        if (res.ok) {
          const data = await res.json();
          if (data && Array.isArray(data.icons)) {
            foundIcons = data.icons;
            success = true;
            break;
          }
        }
      } catch {
        // try next endpoint
      }
    }

    if (success) {
      setCloudIcons(foundIcons);
      if (foundIcons.length === 0) {
        setCloudSearchError(
          `Nenhum ícone encontrado para "${q}". Dica: tente termos universais em inglês como "coffee", "tag", "star", "heart", "hanger", "gift".`
        );
      }
    } else {
      // Offline / fallback to local icon matches
      const localMatches = ICON_LIBRARY.filter(
        (ic) =>
          ic.name.toLowerCase().includes(q.toLowerCase()) ||
          ic.id.toLowerCase().includes(q.toLowerCase()) ||
          ic.category.toLowerCase().includes(q.toLowerCase())
      );
      if (localMatches.length > 0) {
        setCloudIcons(localMatches.map((ic) => `local:${ic.id}`));
        setCloudSearchError(`Modo offline: exibindo ícones correspondentes da biblioteca local.`);
      } else {
        setCloudSearchError(
          'Falha ao conectar à API na nuvem. Verifique sua conexão com a internet ou utilize a aba "Ícones Locais".'
        );
      }
    }
    setIsSearchingCloud(false);
  };

  const handleCloudSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    searchIconifyApi(cloudQuery);
  };

  const handleSelectCloudIcon = async (iconName: string) => {
    setLoadingIconId(iconName);
    try {
      // If it's a local fallback icon
      if (iconName.startsWith('local:')) {
        const localId = iconName.replace('local:', '');
        const found = ICON_LIBRARY.find((ic) => ic.id === localId);
        if (found) {
          addElement('icon', {
            iconId: found.id,
            category: found.category,
            svgContent: found.svgPath,
            color: '#000000',
          });
          onClose();
          return;
        }
      }

      const endpoints = [
        `/api/iconify/${iconName}.svg`,
        `https://api.iconify.design/${iconName}.svg`,
        `https://api.simplesvg.com/${iconName}.svg`,
        `https://api.unisvg.com/${iconName}.svg`,
      ];

      let svgText = '';
      for (const ep of endpoints) {
        try {
          const res = await fetch(ep);
          if (res.ok) {
            const text = await res.text();
            if (text && text.includes('<svg')) {
              svgText = text;
              break;
            }
          }
        } catch {
          // try next
        }
      }

      // If all cloud endpoints failed, fallback to matching local icon or clean vector
      if (!svgText) {
        const cleanName = (iconName.includes(':') ? iconName.split(':')[1] : iconName).toLowerCase();
        const localMatch = ICON_LIBRARY.find(
          (ic) =>
            ic.id.toLowerCase().includes(cleanName) ||
            cleanName.includes(ic.id.toLowerCase()) ||
            ic.name.toLowerCase().includes(cleanName)
        );

        if (localMatch) {
          svgText = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${localMatch.viewBox || '0 0 24 24'}">${localMatch.svgPath}</svg>`;
        } else {
          // Clean geometric vector that is 100% valid
          svgText = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>`;
        }
      }

      addElement('icon', {
        iconId: iconName,
        category: 'Nuvem API',
        svgContent: svgText,
        color: '#000000',
      });
      onClose();
    } catch (err) {
      console.warn('Recovered from cloud icon loading error:', err);
      // Guarantee element is added
      addElement('icon', {
        iconId: iconName,
        category: 'Ícone',
        svgContent: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`,
        color: '#000000',
      });
      onClose();
    } finally {
      setLoadingIconId(null);
    }
  };

  // Filter local icons
  const filteredIcons = ICON_LIBRARY.filter((icon) => {
    const matchesCat = selectedCategory === 'Todos' || icon.category === selectedCategory;
    const matchesSearch =
      searchQuery.trim() === '' ||
      icon.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      icon.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleSelectIcon = (icon: IconDefinition) => {
    addElement('icon', {
      iconId: icon.id,
      category: icon.category,
      svgContent: icon.svgPath,
      color: '#000000',
    });
    onClose();
  };

  const handleSelectBorder = (preset: BorderPreset) => {
    const existingBorder = project.elements.find((el) => el.type === 'border');
    if (existingBorder) {
      updateElement(existingBorder.id, {
        borderStyle: preset.style,
        strokeWidth: preset.defaultStrokeWidth,
        padding: preset.defaultPadding,
      });
    } else {
      addElement('border', {
        borderStyle: preset.style,
        strokeWidth: preset.defaultStrokeWidth,
        padding: preset.defaultPadding,
        cornerRadius: project.cornerRadiusMm || 2,
      });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/60 dark:bg-black/75 backdrop-blur-xs">
      <div className="relative w-full max-w-3xl bg-white dark:bg-neutral-900 rounded-xl shadow-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header with segmented tabs */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center gap-3 flex-wrap">
            <h3 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">Biblioteca de Elementos</h3>
            <div className="flex items-center p-0.5 bg-neutral-100 dark:bg-neutral-800 rounded-lg">
              <button
                onClick={() => setActiveTab('icons')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all cursor-pointer ${
                  activeTab === 'icons'
                    ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100 shadow-xs'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
                }`}
              >
                Locais ({ICON_LIBRARY.length})
              </button>

              <button
                onClick={() => setActiveTab('cloud')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all cursor-pointer flex items-center gap-1 ${
                  activeTab === 'cloud'
                    ? 'bg-white dark:bg-neutral-700 text-blue-900 dark:text-blue-300 shadow-xs font-semibold'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
                }`}
              >
                <Globe className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>Nuvem / API (200k+)</span>
              </button>

              <button
                onClick={() => setActiveTab('borders')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all cursor-pointer ${
                  activeTab === 'borders'
                    ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100 shadow-xs'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
                }`}
              >
                Bordas ({BORDER_PRESETS.length})
              </button>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* TAB 1: LOCAL ICONS SEARCH */}
        {activeTab === 'icons' && (
          <div className="p-4 border-b border-neutral-100 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-950/50 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-neutral-400 dark:text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar ícone local por nome (ex: lavagem, café, frágil, diamante, presente)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 border border-neutral-200 dark:border-neutral-700 rounded-lg focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-neutral-400 focus:border-neutral-900 dark:focus:border-neutral-500"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
              {ICON_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-1 rounded-md whitespace-nowrap transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 font-medium'
                      : 'bg-white dark:bg-neutral-800/80 text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-neutral-100 border border-neutral-200 dark:border-neutral-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: CLOUD API SEARCH */}
        {activeTab === 'cloud' && (
          <div className="p-4 border-b border-neutral-100 dark:border-neutral-800 bg-blue-50/30 dark:bg-blue-950/25 space-y-3">
            <form onSubmit={handleCloudSearchSubmit} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-neutral-400 dark:text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Pesquisar em 200.000+ ícones vetoriais da API (ex: star, heart, coffee, bag, scissors, car)..."
                  value={cloudQuery}
                  onChange={(e) => setCloudQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-xs bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 border border-neutral-200 dark:border-neutral-700 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600"
                />
              </div>
              <button
                type="submit"
                disabled={isSearchingCloud}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
              >
                {isSearchingCloud ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
                <span>Buscar API</span>
              </button>
            </form>

            {/* Popular Search Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px]">
              <span className="text-neutral-400 dark:text-neutral-500 font-medium shrink-0">Sugestões:</span>
              {POPULAR_CLOUD_TAGS.map((tag) => (
                <button
                  key={tag.label}
                  type="button"
                  onClick={() => {
                    setCloudQuery(tag.query);
                    searchIconifyApi(tag.query);
                  }}
                  className="px-2 py-0.5 rounded-full bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-400 dark:hover:border-blue-500 whitespace-nowrap transition-colors cursor-pointer"
                >
                  {tag.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Content Grid */}
        <div className="p-6 overflow-y-auto flex-1">
          {activeTab === 'icons' && (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {filteredIcons.map((icon) => (
                <button
                  key={icon.id}
                  onClick={() => handleSelectIcon(icon)}
                  className="group p-3 border border-neutral-200 dark:border-neutral-800 hover:border-neutral-900 dark:hover:border-neutral-400 rounded-xl hover:shadow-xs transition-all flex flex-col items-center justify-center bg-white dark:bg-neutral-800/50 hover:bg-neutral-50/50 dark:hover:bg-neutral-800 text-center cursor-pointer"
                >
                  <div className="w-10 h-10 flex items-center justify-center text-neutral-900 dark:text-neutral-100 group-hover:scale-110 transition-transform mb-2">
                    <svg
                      viewBox={icon.viewBox}
                      className="w-8 h-8"
                      dangerouslySetInnerHTML={{ __html: icon.svgPath }}
                    />
                  </div>
                  <span className="text-xs font-medium text-neutral-800 dark:text-neutral-200 line-clamp-1">{icon.name}</span>
                  <span className="text-[10px] text-neutral-400 dark:text-neutral-500 mt-0.5">{icon.category}</span>
                </button>
              ))}
              {filteredIcons.length === 0 && (
                <div className="col-span-full py-12 text-center text-neutral-400 dark:text-neutral-500 text-xs">
                  <p>Nenhum ícone local encontrado para a busca "{searchQuery}"</p>
                  <button
                    onClick={() => {
                      setActiveTab('cloud');
                      setCloudQuery(searchQuery);
                      searchIconifyApi(searchQuery);
                    }}
                    className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/60 rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Buscar "{searchQuery}" na Nuvem (API 200.000+)</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'cloud' && (
            <div>
              {isSearchingCloud && (
                <div className="py-16 text-center text-neutral-500 dark:text-neutral-400 text-xs flex flex-col items-center justify-center gap-2">
                  <Loader2 className="w-6 h-6 animate-spin text-blue-600 dark:text-blue-400" />
                  <span>Consultando API de ícones vetoriais...</span>
                </div>
              )}

              {cloudSearchError && !isSearchingCloud && (
                <div className="py-12 text-center text-neutral-400 dark:text-neutral-500 text-xs max-w-md mx-auto">
                  <p className="text-neutral-600 dark:text-neutral-300 mb-2">{cloudSearchError}</p>
                  <p className="text-[11px] text-neutral-400 dark:text-neutral-500">
                    A API suporta mais de 200.000 ícones de coleções abertas como Material Symbols, Lucide, FontAwesome e Tabler.
                  </p>
                </div>
              )}

              {!isSearchingCloud && cloudIcons.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                  {cloudIcons.map((iconName) => {
                    const displayName = iconName.includes(':') ? iconName.split(':')[1] : iconName;
                    const collectionName = iconName.includes(':') ? iconName.split(':')[0] : 'icon';
                    const isLoadingThis = loadingIconId === iconName;

                    return (
                      <button
                        key={iconName}
                        disabled={isLoadingThis}
                        onClick={() => handleSelectCloudIcon(iconName)}
                        className="group p-3 border border-neutral-200 dark:border-neutral-800 hover:border-blue-600 dark:hover:border-blue-500 rounded-xl hover:shadow-xs transition-all flex flex-col items-center justify-center bg-white dark:bg-neutral-800/50 hover:bg-blue-50/30 dark:hover:bg-blue-950/30 text-center cursor-pointer relative"
                        title={`Coleção: ${collectionName} | Nome: ${displayName}`}
                      >
                        <div className="w-10 h-10 flex items-center justify-center text-neutral-900 dark:text-neutral-100 group-hover:scale-110 transition-transform mb-2">
                          {isLoadingThis ? (
                            <Loader2 className="w-5 h-5 animate-spin text-blue-600 dark:text-blue-400" />
                          ) : iconName.startsWith('local:') ? (
                            (() => {
                              const localId = iconName.replace('local:', '');
                              const localIcon = ICON_LIBRARY.find((ic) => ic.id === localId);
                              if (localIcon) {
                                return (
                                  <svg
                                    viewBox={localIcon.viewBox || '0 0 24 24'}
                                    className="w-7 h-7 fill-neutral-900 dark:fill-neutral-100"
                                    dangerouslySetInnerHTML={{ __html: localIcon.svgPath }}
                                  />
                                );
                              }
                              return <Sparkles className="w-6 h-6 text-neutral-800 dark:text-neutral-200" />;
                            })()
                          ) : (
                            <img
                              src={`/api/iconify/${iconName}.svg?color=%23000000`}
                              alt={displayName}
                              className="w-8 h-8 object-contain dark:invert"
                              loading="lazy"
                              onError={(e) => {
                                const target = e.currentTarget;
                                if (!target.dataset.triedBackup) {
                                  target.dataset.triedBackup = '1';
                                  target.src = `https://api.iconify.design/${iconName}.svg?color=%23000000`;
                                } else {
                                  target.style.display = 'none';
                                }
                              }}
                            />
                          )}
                        </div>
                        <span className="text-xs font-medium text-neutral-800 dark:text-neutral-200 line-clamp-1">{displayName}</span>
                        <span className="text-[9px] font-mono text-neutral-400 dark:text-neutral-500 mt-0.5">{collectionName}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'borders' && (
            <div className="space-y-4">
              {/* Border Category & Info Header */}
              <div className="p-3 bg-neutral-50 dark:bg-neutral-950/60 rounded-xl border border-neutral-200 dark:border-neutral-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                <div>
                  <h4 className="font-bold text-xs text-neutral-900 dark:text-neutral-100 flex items-center gap-1.5">
                    <Square className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                    <span>Molduras & Bordas Vetoriais ({BORDER_PRESETS.length} Estilos)</span>
                  </h4>
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                    Adaptáveis à proporção milimétrica da etiqueta, sem distorção e com alta nitidez térmica
                  </p>
                </div>

                <div className="flex items-center gap-1 overflow-x-auto text-[11px] shrink-0">
                  {['Todos', 'Clássicas', 'Artesanais & Moda', 'Promoções & Cupons', 'Segurança & Logística'].map(
                    (bCat) => (
                      <button
                        key={bCat}
                        type="button"
                        onClick={() => setBorderCategory(bCat)}
                        className={`px-2 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                          borderCategory === bCat
                            ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 font-medium shadow-xs'
                            : 'bg-white dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-neutral-100 border border-neutral-200 dark:border-neutral-700'
                        }`}
                      >
                        {bCat}
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Borders Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {BORDER_PRESETS.filter((b) => {
                  if (borderCategory === 'Todos') return true;
                  if (borderCategory === 'Clássicas') {
                    return ['solid', 'double', 'corner-brackets', 'bar-frame'].includes(b.style) || b.id.includes('heavy');
                  }
                  if (borderCategory === 'Artesanais & Moda') {
                    return ['stitch', 'scalloped', 'floral', 'vintage', 'art-deco', 'diamond-chain'].includes(b.style);
                  }
                  if (borderCategory === 'Promoções & Cupons') {
                    return ['dashed', 'ticket', 'coupon', 'receipt-tear'].includes(b.style) || b.id.includes('coupon');
                  }
                  if (borderCategory === 'Segurança & Logística') {
                    return ['sawtooth', 'industrial', 'certificate', 'postage', 'dotted', 'hazard', 'bar-frame', 'corner-brackets'].includes(b.style);
                  }
                  return true;
                }).map((b) => (
                  <button
                    key={b.id}
                    onClick={() => handleSelectBorder(b)}
                    className="group p-4 border border-neutral-200 dark:border-neutral-800 hover:border-neutral-900 dark:hover:border-neutral-400 rounded-xl hover:shadow-xs transition-all bg-white dark:bg-neutral-800/50 hover:bg-neutral-50/50 dark:hover:bg-neutral-800 text-left flex flex-col cursor-pointer"
                  >
                    <div className="h-24 w-full rounded border border-neutral-200 dark:border-neutral-700 bg-white flex items-center justify-center p-2.5 mb-3 transition-colors">
                      {renderBorderThumbnail(b.style)}
                    </div>
                    <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 flex items-center justify-between gap-1">
                      <span className="truncate">{b.name}</span>
                      <span className="text-[9px] font-mono uppercase text-neutral-500 dark:text-neutral-400 bg-neutral-100 dark:bg-neutral-800 px-1.5 py-0.2 rounded shrink-0">
                        {b.style}
                      </span>
                    </span>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1 line-clamp-2 leading-relaxed">{b.description}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3 bg-neutral-50 dark:bg-neutral-950/60 border-t border-neutral-200 dark:border-neutral-800 text-xs text-neutral-500 dark:text-neutral-400">
          <span>
            {activeTab === 'cloud'
              ? 'Ícones vetoriais em alta definição carregados via API Iconify'
              : 'Clique em qualquer item para aplicar diretamente no seu design'}
          </span>
          <button onClick={onClose} className="hover:text-neutral-900 dark:hover:text-neutral-100 font-medium cursor-pointer">
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};

