import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useLabel } from '../context/LabelContext';
import { DitherMode } from '../types/label';
import { processThermalImage } from '../utils/thermalDither';
import {
  Upload,
  Sliders,
  Check,
  X,
  RefreshCw,
  Eye,
  FileCode,
  Sparkles,
  Palette,
  Image as ImageIcon,
} from 'lucide-react';

interface ImageImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'upload' | 'svg';
}

const SAMPLE_SVGS = [
  {
    name: 'Selo Garantia 100%',
    svg: `<svg viewBox="0 0 100 100" fill="currentColor"><polygon points="50,5 64,18 82,18 88,35 100,48 94,65 98,83 80,89 71,100 50,94 29,100 20,89 2,83 6,65 0,48 12,35 18,18 36,18" /><circle cx="50" cy="50" r="32" fill="#ffffff" /><path d="M 40,50 L 47,57 L 62,42" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" /><text x="50" y="70" font-size="8" font-weight="bold" text-anchor="middle" fill="currentColor">QUALIDADE</text></svg>`,
  },
  {
    name: 'Símbolo Reciclável',
    svg: `<svg viewBox="0 0 100 100" fill="currentColor"><path d="M 45,15 L 55,15 L 55,25 L 65,25 L 50,45 L 35,25 L 45,25 Z M 85,45 L 90,53 L 81,59 L 87,67 L 64,68 L 71,46 L 77,53 Z M 15,45 L 23,53 L 29,46 L 36,68 L 13,67 L 19,59 L 10,53 Z" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" /><polygon points="50,38 56,26 44,26" /><polygon points="69,54 78,59 74,48" /><polygon points="31,54 26,48 22,59" /></svg>`,
  },
  {
    name: 'Coração / Mimo',
    svg: `<svg viewBox="0 0 100 100" fill="currentColor"><path d="M 50,85 C 20,60 5,40 5,25 C 5,12 15,5 28,5 C 37,5 45,10 50,18 C 55,10 63,5 72,5 C 85,5 95,12 95,25 C 95,40 80,60 50,85 Z" /></svg>`,
  },
  {
    name: 'Café & Bebida',
    svg: `<svg viewBox="0 0 100 100" fill="currentColor"><path d="M 15,30 L 75,30 C 75,60 65,75 45,75 C 25,75 15,60 15,30 Z" /><path d="M 75,38 C 88,38 92,48 92,54 C 92,62 85,66 75,66" fill="none" stroke="currentColor" stroke-width="6" /><line x1="8" y1="82" x2="82" y2="82" stroke="currentColor" stroke-width="6" stroke-linecap="round" /><path d="M 32,15 Q 35,22 32,26 M 45,12 Q 48,20 45,26 M 58,15 Q 61,22 58,26" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" /></svg>`,
  },
  {
    name: 'Caixa Frágil',
    svg: `<svg viewBox="0 0 100 100" fill="currentColor"><path d="M 28,15 L 72,15 L 72,42 C 72,58 58,70 54,72 L 54,84 L 68,84 L 68,90 L 32,90 L 32,84 L 46,84 L 46,72 C 42,70 28,58 28,42 Z" fill="none" stroke="currentColor" stroke-width="6" /><line x1="50" y1="20" x2="44" y2="35" stroke="currentColor" stroke-width="4" /><line x1="44" y1="35" x2="56" y2="45" stroke="currentColor" stroke-width="4" /></svg>`,
  },
];

export const ImageImportModal: React.FC<ImageImportModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'upload',
}) => {
  const { addElement } = useLabel();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const svgFileInputRef = useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTab] = useState<'upload' | 'svg'>(initialTab);

  // Sync initial tab when opened
  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  // Image bitmap state
  const [rawImageSrc, setRawImageSrc] = useState<string>('');
  const [processedSrc, setProcessedSrc] = useState<string>('');
  const [imageName, setImageName] = useState<string>('logo.png');

  // SVG specific state
  const [svgContent, setSvgContent] = useState<string>('');
  const [svgColor, setSvgColor] = useState<string>('#000000');
  const [isSvgDetected, setIsSvgDetected] = useState<boolean>(false);

  // Thermal image processing controls
  const [ditherMode, setDitherMode] = useState<DitherMode>('atkinson');
  const [thresholdVal, setThresholdVal] = useState<number>(128);
  const [invert, setInvert] = useState<boolean>(false);
  const [removeBg, setRemoveBg] = useState<boolean>(true);
  const [brightness, setBrightness] = useState<number>(0);
  const [contrast, setContrast] = useState<number>(20);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  // Handle local file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageName(file.name);
    const isSvg = file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg');

    if (isSvg) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        setSvgContent(text);
        setIsSvgDetected(true);
        setActiveTab('svg');
      };
      reader.readAsText(file);
    } else {
      setIsSvgDetected(false);
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setRawImageSrc(result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Dedicated SVG file upload
  const handleSvgFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setSvgContent(text);
      setIsSvgDetected(true);
    };
    reader.readAsText(file);
  };

  // Re-process raster image when controls change
  const applyProcessing = useCallback(async () => {
    if (!rawImageSrc) return;
    setIsProcessing(true);
    try {
      const processed = await processThermalImage(rawImageSrc, {
        ditherMode,
        thresholdVal,
        invert,
        removeBg,
        brightness,
        contrast,
      });
      setProcessedSrc(processed);
    } catch (err) {
      console.error('Failed to process thermal image:', err);
    } finally {
      setIsProcessing(false);
    }
  }, [rawImageSrc, ditherMode, thresholdVal, invert, removeBg, brightness, contrast]);

  useEffect(() => {
    if (rawImageSrc && activeTab === 'upload') {
      applyProcessing();
    }
  }, [rawImageSrc, activeTab, applyProcessing]);

  if (!isOpen) return null;

  const handleConfirmRaster = () => {
    if (!processedSrc && !rawImageSrc) return;

    // Add raster image element to canvas
    addElement('image', {
      src: processedSrc || rawImageSrc,
      originalSrc: rawImageSrc,
      name: imageName,
      ditherMode,
      thresholdVal,
      invert,
      removeBg,
      brightness,
      contrast,
    });

    onClose();
    setRawImageSrc('');
    setProcessedSrc('');
  };

  const handleConfirmSvg = () => {
    if (!svgContent.trim()) return;

    // Add pure vector element to canvas
    addElement('icon', {
      iconId: imageName || 'vetor.svg',
      category: 'Vetor SVG',
      svgContent: svgContent.trim(),
      color: svgColor,
    });

    onClose();
    setSvgContent('');
    setIsSvgDetected(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/60 backdrop-blur-xs">
      <div className="relative w-full max-w-2xl bg-white rounded-xl shadow-2xl border border-neutral-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header with Segmented Tabs */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-neutral-200 bg-white">
          <div className="flex items-center gap-3">
            <div className="flex items-center p-0.5 bg-neutral-100 rounded-lg">
              <button
                onClick={() => setActiveTab('upload')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'upload'
                    ? 'bg-white text-neutral-900 shadow-xs'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Foto / Bitmap (PNG, JPG)</span>
              </button>
              <button
                onClick={() => setActiveTab('svg')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'svg'
                    ? 'bg-white text-blue-900 shadow-xs'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                <FileCode className="w-3.5 h-3.5 text-blue-600" />
                <span>Vetor SVG Puro</span>
                <span className="text-[9px] bg-blue-100 text-blue-700 px-1 py-0.2 rounded font-mono">
                  Nítido
                </span>
              </button>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-neutral-700 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {/* TAB 1: RASTER IMAGE IMPORT */}
          {activeTab === 'upload' && (
            <>
              {!rawImageSrc ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-neutral-300 hover:border-neutral-500 rounded-xl p-10 flex flex-col items-center justify-center cursor-pointer transition-colors bg-neutral-50 hover:bg-neutral-100/70"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <div className="w-12 h-12 rounded-full bg-white shadow-xs border border-neutral-200 flex items-center justify-center mb-3 text-neutral-700">
                    <Upload className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-semibold text-neutral-800 mb-1">
                    Clique para selecionar foto, logotipo ou arquivo SVG
                  </p>
                  <p className="text-xs text-neutral-500">
                    Suporta PNG, JPG, WebP e vetores SVG (detecção automática de vetor)
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Dual Preview: Original vs Thermal Output */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="border border-neutral-200 rounded-lg p-3 bg-neutral-50 flex flex-col items-center">
                      <span className="text-xs font-medium text-neutral-500 mb-2">Imagem Original</span>
                      <div className="w-full h-40 flex items-center justify-center bg-white rounded border border-neutral-200 p-2 overflow-hidden">
                        <img
                          src={rawImageSrc}
                          alt="Original"
                          className="max-h-full max-w-full object-contain"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    </div>

                    <div className="border border-neutral-200 rounded-lg p-3 bg-neutral-50 flex flex-col items-center">
                      <div className="flex items-center gap-1.5 mb-2">
                        <Eye className="w-3.5 h-3.5 text-blue-600" />
                        <span className="text-xs font-semibold text-neutral-800">
                          Resultado Térmico (Preto & Branco)
                        </span>
                      </div>
                      <div className="w-full h-40 flex items-center justify-center bg-white rounded border border-neutral-200 p-2 overflow-hidden relative">
                        {isProcessing && (
                          <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
                            <RefreshCw className="w-5 h-5 animate-spin text-neutral-600" />
                          </div>
                        )}
                        <img
                          src={processedSrc || rawImageSrc}
                          alt="Térmico Processado"
                          className="max-h-full max-w-full object-contain"
                          style={{ imageRendering: 'pixelated' }}
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Action to change image */}
                  <div className="flex justify-end">
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="text-xs text-neutral-600 hover:text-neutral-900 underline flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" /> Escolher outra imagem
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </div>

                  {/* Dither Mode Selection */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-neutral-800 flex items-center gap-1.5">
                      <Sliders className="w-3.5 h-3.5" />
                      Algoritmo de Binarização Térmica
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {[
                        { id: 'atkinson', label: 'Atkinson', desc: 'Pontilhamento refinado' },
                        { id: 'floyd-steinberg', label: 'Floyd-Steinberg', desc: 'Mais tons de cinza' },
                        { id: 'threshold', label: 'Limiar Fixo', desc: 'Preto puro de alto contraste' },
                        { id: 'none', label: 'Original', desc: 'Sem filtro prévio' },
                      ].map((mode) => (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => setDitherMode(mode.id as DitherMode)}
                          className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                            ditherMode === mode.id
                              ? 'border-neutral-900 bg-neutral-900 text-white shadow-xs'
                              : 'border-neutral-200 hover:border-neutral-300 bg-white text-neutral-800'
                          }`}
                        >
                          <span className="block text-xs font-semibold">{mode.label}</span>
                          <span
                            className={`block text-[10px] mt-0.5 ${
                              ditherMode === mode.id ? 'text-neutral-300' : 'text-neutral-400'
                            }`}
                          >
                            {mode.desc}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Sliders */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                    <div>
                      <div className="flex justify-between text-xs text-neutral-700 mb-1">
                        <span>Limiar de Preto</span>
                        <span className="font-mono">{thresholdVal}</span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="254"
                        value={thresholdVal}
                        onChange={(e) => setThresholdVal(Number(e.target.value))}
                        className="w-full accent-neutral-900 cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-xs text-neutral-700 mb-1">
                        <span>Brilho</span>
                        <span className="font-mono">{brightness > 0 ? `+${brightness}` : brightness}</span>
                      </div>
                      <input
                        type="range"
                        min="-100"
                        max="100"
                        value={brightness}
                        onChange={(e) => setBrightness(Number(e.target.value))}
                        className="w-full accent-neutral-900 cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-xs text-neutral-700 mb-1">
                        <span>Contraste</span>
                        <span className="font-mono">{contrast > 0 ? `+${contrast}` : contrast}</span>
                      </div>
                      <input
                        type="range"
                        min="-100"
                        max="100"
                        value={contrast}
                        onChange={(e) => setContrast(Number(e.target.value))}
                        className="w-full accent-neutral-900 cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Toggles */}
                  <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-neutral-100">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-neutral-700">
                      <input
                        type="checkbox"
                        checked={removeBg}
                        onChange={(e) => setRemoveBg(e.target.checked)}
                        className="rounded border-neutral-300 accent-neutral-900 w-4 h-4 cursor-pointer"
                      />
                      <span>Remover fundo branco (Transparência)</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-neutral-700">
                      <input
                        type="checkbox"
                        checked={invert}
                        onChange={(e) => setInvert(e.target.checked)}
                        className="rounded border-neutral-300 accent-neutral-900 w-4 h-4 cursor-pointer"
                      />
                      <span>Inverter cores (Negativo)</span>
                    </label>
                  </div>
                </div>
              )}
            </>
          )}

          {/* TAB 2: PURE VECTOR SVG IMPORT */}
          {activeTab === 'svg' && (
            <div className="space-y-5">
              {/* Notice Banner */}
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900 flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block">Suporte Completo a Vetores SVG</span>
                  <span className="text-[11px] text-blue-800">
                    O formato SVG é desenhado como vetor puro: bordas perfeitamente nítidas, sem serrilhados e sem perda de qualidade em qualquer resolução térmica (203 ou 300 DPI).
                  </span>
                </div>
              </div>

              {/* Upload SVG file or Paste SVG Code */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Upload .svg file */}
                <div
                  onClick={() => svgFileInputRef.current?.click()}
                  className="border-2 border-dashed border-neutral-300 hover:border-blue-500 rounded-xl p-5 flex flex-col items-center justify-center cursor-pointer transition-colors bg-neutral-50 hover:bg-blue-50/40 text-center"
                >
                  <input
                    ref={svgFileInputRef}
                    type="file"
                    accept=".svg,image/svg+xml"
                    onChange={handleSvgFileChange}
                    className="hidden"
                  />
                  <FileCode className="w-8 h-8 text-blue-600 mb-2" />
                  <span className="text-xs font-semibold text-neutral-800">Carregar Arquivo .SVG</span>
                  <span className="text-[10px] text-neutral-500 mt-0.5">
                    Selecione um arquivo de vetor do seu computador ou celular
                  </span>
                </div>

                {/* Quick Presets */}
                <div className="p-3 border border-neutral-200 rounded-xl bg-neutral-50 flex flex-col justify-between">
                  <span className="text-xs font-semibold text-neutral-800 mb-2 block">
                    Vetores Prontos de Exemplo
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {SAMPLE_SVGS.map((sample, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setSvgContent(sample.svg);
                          setImageName(sample.name);
                        }}
                        className="px-2 py-1.5 bg-white hover:bg-neutral-100 border border-neutral-200 rounded text-[11px] font-medium text-neutral-700 text-left truncate cursor-pointer transition-colors"
                      >
                        {sample.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Raw SVG Code Textarea */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-neutral-800">
                    Código SVG (ou Cole aqui seu &lt;svg&gt;...&lt;/svg&gt;)
                  </label>
                  {svgContent && (
                    <button
                      type="button"
                      onClick={() => setSvgContent('')}
                      className="text-[10px] text-red-600 hover:underline cursor-pointer"
                    >
                      Limpar
                    </button>
                  )}
                </div>
                <textarea
                  rows={4}
                  value={svgContent}
                  onChange={(e) => setSvgContent(e.target.value)}
                  placeholder="Cole aqui o código SVG copiado do Figma, Illustrator ou da internet (<svg ...>...</svg>)"
                  className="w-full p-2.5 rounded-lg border border-neutral-300 font-mono text-xs focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-neutral-50/50"
                />
              </div>

              {/* Live SVG Vector Preview & Color Picker */}
              {svgContent.trim() && (
                <div className="border border-neutral-200 rounded-xl p-4 bg-white space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-neutral-800 flex items-center gap-1.5">
                      <Eye className="w-3.5 h-3.5 text-blue-600" />
                      Visualização do Vetor SVG
                    </span>

                    {/* Vector Color Options */}
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-neutral-500">Cor do Vetor:</span>
                      {[
                        { color: '#000000', label: 'Preto Puro' },
                        { color: '#1e40af', label: 'Azul' },
                        { color: '#b91c1c', label: 'Vermelho' },
                        { color: '#15803d', label: 'Verde' },
                      ].map(({ color, label }) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setSvgColor(color)}
                          className={`w-5 h-5 rounded-full border-2 transition-transform cursor-pointer ${
                            svgColor === color ? 'scale-125 border-neutral-900 ring-1 ring-neutral-900' : 'border-white shadow-xs'
                          }`}
                          style={{ backgroundColor: color }}
                          title={label}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="w-full h-36 bg-neutral-50 rounded-lg border border-neutral-200 p-4 flex items-center justify-center overflow-hidden">
                    <div
                      className="max-h-full max-w-full flex items-center justify-center"
                      style={{ color: svgColor }}
                      dangerouslySetInnerHTML={{
                        __html: svgContent
                          .replace(/width="[^"]*"/g, 'width="100%"')
                          .replace(/height="[^"]*"/g, 'height="100%"')
                          .replace(/fill="currentColor"/g, `fill="${svgColor}"`),
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-3.5 bg-neutral-50 border-t border-neutral-200">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-neutral-700 hover:text-neutral-900 transition-colors cursor-pointer"
          >
            Cancelar
          </button>

          {activeTab === 'upload' ? (
            <button
              disabled={!rawImageSrc}
              onClick={handleConfirmRaster}
              className="px-4 py-2 text-xs font-semibold text-white bg-neutral-900 hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Check className="w-4 h-4" />
              Adicionar Foto à Etiqueta
            </button>
          ) : (
            <button
              disabled={!svgContent.trim()}
              onClick={handleConfirmSvg}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Check className="w-4 h-4" />
              Adicionar Vetor SVG Nítido
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
