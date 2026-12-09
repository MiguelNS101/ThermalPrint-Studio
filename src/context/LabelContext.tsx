import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import {
  CanvasElement,
  CanvasElementType,
  LabelProject,
  LabelShape,
  TextElement,
  ImageElement,
  BarcodeElement,
  QrCodeElement,
  IconElement,
  BorderElement,
  ShapeElement,
} from '../types/label';
import { LABEL_TEMPLATES } from '../data/templates';
import { LABEL_FORMAT_PRESETS } from '../data/formatPresets';
import {
  getLuminance,
  colorToGrayscale,
  colorToHighContrast,
  invertColor,
  processThermalImage,
} from '../utils/thermalDither';

const STORAGE_KEY_PROJECTS = 'thermal_studio_saved_projects_v2';
const STORAGE_KEY_CURRENT = 'thermal_studio_active_project_v2';

interface LabelContextType {
  project: LabelProject;
  selectedElementId: string | null;
  selectedElement: CanvasElement | null;
  savedProjects: LabelProject[];
  canUndo: boolean;
  canRedo: boolean;
  zoom: number;
  dpi: number; // 203, 300, 600
  gridSnap: boolean;
  showGuides: boolean;
  snapToGrid: boolean;
  gridSizeMm: number; // 1, 2, 5 mm
  showGrid: boolean;
  showRulers: boolean;
  realThermalPreview: boolean;

  // Actions
  setSelectedElementId: (id: string | null) => void;
  setRealThermalPreview: (enabled: boolean) => void;
  toggleRealThermalPreview: () => void;
  addElement: (type: CanvasElementType, customProps?: Partial<CanvasElement>) => CanvasElement;
  updateElement: (id: string, partial: Partial<CanvasElement>) => void;
  removeElement: (id: string) => void;
  duplicateElement: (id: string) => void;
  bringToFront: (id: string) => void;
  sendToBack: (id: string) => void;
  moveLayer: (id: string, direction: 'up' | 'down') => void;
  toggleElementVisibility: (id: string) => void;
  toggleElementLock: (id: string) => void;
  reorderElements: (newOrderIds: string[]) => void;
  setLabelDimensions: (
    widthMm: number,
    heightMm: number,
    shape?: LabelShape,
    cornerRadiusMm?: number,
    autoFit?: boolean
  ) => void;
  setProjectBgColor: (color: string) => void;
  setProjectName: (name: string) => void;
  setZoom: (zoom: number | ((prev: number) => number)) => void;
  setDpi: (dpi: number) => void;
  setGridSnap: (enabled: boolean) => void;
  setShowGuides: (enabled: boolean) => void;
  setSnapToGrid: (enabled: boolean) => void;
  setGridSizeMm: (size: number) => void;
  setShowGrid: (enabled: boolean) => void;
  setShowRulers: (enabled: boolean) => void;

  // Auto-arrange & layout optimization
  autoArrangeElements: () => void;
  alignSelectedElement: (alignment: 'center-h' | 'center-v' | 'left' | 'right' | 'top' | 'bottom') => void;
  applyGlobalColorAdjustment: (
    mode: 'grayscale' | 'high-contrast' | 'invert' | 'pure-black' | 'threshold',
    thresholdVal?: number
  ) => void;

  // History Undo/Redo
  undo: () => void;
  redo: () => void;
  pushCurrentHistory: () => void;

  // Project persistence
  saveProjectToHistory: (thumbnailDataUrl?: string, customName?: string) => void;
  loadProjectFromHistory: (projectId: string) => void;
  deleteProjectFromHistory: (projectId: string) => void;
  duplicateProjectFromHistory: (projectId: string) => void;
  loadTemplate: (templateId: string) => void;
  createNewBlankProject: (presetId?: string) => void;
  exportProjectJson: () => string;
  importProjectJson: (jsonString: string) => boolean;
}

const LabelContext = createContext<LabelContextType | null>(null);

function createDefaultProject(): LabelProject {
  // Use the clothing tag as default pleasant starter
  const defaultTemplate = LABEL_TEMPLATES[0];
  return {
    id: 'proj_' + Date.now(),
    name: 'Minha Etiqueta Térmica',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    widthMm: defaultTemplate.project.widthMm,
    heightMm: defaultTemplate.project.heightMm,
    shape: defaultTemplate.project.shape,
    cornerRadiusMm: defaultTemplate.project.cornerRadiusMm,
    bgColor: defaultTemplate.project.bgColor,
    elements: JSON.parse(JSON.stringify(defaultTemplate.project.elements)),
    previewThumbnail: '',
    category: 'Geral',
  };
}

export const LabelProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Active Project State
  const [project, setProject] = useState<LabelProject>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CURRENT);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to load current project from localStorage:', e);
    }
    return createDefaultProject();
  });

  // Selection
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);

  // Editor View Controls
  const [zoom, setZoom] = useState<number>(1);
  const [dpi, setDpi] = useState<number>(203); // Standard 203 DPI mini thermal resolution
  const [gridSnap, setGridSnap] = useState<boolean>(true);
  const [showGuides, setShowGuides] = useState<boolean>(true);
  const [snapToGrid, setSnapToGrid] = useState<boolean>(true);
  const [gridSizeMm, setGridSizeMm] = useState<number>(1);
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [showRulers, setShowRulers] = useState<boolean>(true);
  const [realThermalPreview, setRealThermalPreview] = useState<boolean>(false);

  const toggleRealThermalPreview = useCallback(() => {
    setRealThermalPreview((prev) => !prev);
  }, []);

  // Undo / Redo History
  const [undoStack, setUndoStack] = useState<LabelProject[]>([]);
  const [redoStack, setRedoStack] = useState<LabelProject[]>([]);

  // Project History list in localStorage
  const [savedProjects, setSavedProjects] = useState<LabelProject[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_PROJECTS);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Failed to parse saved projects:', e);
    }
    // Seed with initial template previews
    return LABEL_TEMPLATES.map((tmpl, idx) => ({
      id: 'saved_init_' + idx,
      name: tmpl.name,
      createdAt: Date.now() - (idx + 1) * 3600000 * 24,
      updatedAt: Date.now() - (idx + 1) * 3600000 * 24,
      widthMm: tmpl.project.widthMm,
      heightMm: tmpl.project.heightMm,
      shape: tmpl.project.shape,
      cornerRadiusMm: tmpl.project.cornerRadiusMm,
      bgColor: tmpl.project.bgColor,
      elements: JSON.parse(JSON.stringify(tmpl.project.elements)),
      previewThumbnail: '',
      category: tmpl.category,
    }));
  });

  // Sync current project to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CURRENT, JSON.stringify(project));
    } catch (e) {
      console.warn('LocalStorage save failed:', e);
    }
  }, [project]);

  // Sync saved projects to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PROJECTS, JSON.stringify(savedProjects));
    } catch (e) {
      console.warn('LocalStorage savedProjects save failed:', e);
    }
  }, [savedProjects]);

  const selectedElement = project.elements.find((el) => el.id === selectedElementId) || null;

  // Helper to push history
  const pushHistory = useCallback((currentProj: LabelProject) => {
    setUndoStack((prev) => [...prev.slice(-25), JSON.parse(JSON.stringify(currentProj))]);
    setRedoStack([]);
  }, []);

  const pushCurrentHistory = useCallback(() => {
    pushHistory(project);
  }, [project, pushHistory]);

  // Undo
  const undo = useCallback(() => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, prev.length - 1));
    setRedoStack((prev) => [...prev, JSON.parse(JSON.stringify(project))]);
    setProject(previous);
  }, [undoStack, project]);

  // Redo
  const redo = useCallback(() => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((prev) => prev.slice(0, prev.length - 1));
    setUndoStack((prev) => [...prev, JSON.parse(JSON.stringify(project))]);
    setProject(next);
  }, [redoStack, project]);

  // Add Element
  const addElement = useCallback(
    (type: CanvasElementType, customProps: Partial<CanvasElement> = {}): CanvasElement => {
      pushHistory(project);
      const id = 'el_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4);
      const maxZ = project.elements.reduce((max, el) => Math.max(max, el.zIndex || 0), 0);

      let newEl: CanvasElement;

      // Center element in label
      const cx = project.widthMm / 2;
      const cy = project.heightMm / 2;

      switch (type) {
        case 'text': {
          const w = Math.min(30, project.widthMm * 0.8);
          const h = 6;
          newEl = {
            id,
            type: 'text',
            x: Math.max(1, cx - w / 2),
            y: Math.max(1, cy - h / 2),
            width: w,
            height: h,
            rotation: 0,
            opacity: 1,
            locked: false,
            hidden: false,
            zIndex: maxZ + 1,
            text: 'Texto da Etiqueta',
            fontFamily: 'Plus Jakarta Sans',
            fontSize: 9,
            fontWeight: 'bold',
            fontStyle: 'normal',
            textAlign: 'center',
            color: '#000000',
            letterSpacing: 0,
            lineHeight: 1.1,
            wrap: true,
            ...(customProps as Partial<TextElement>),
          };
          break;
        }

        case 'image': {
          const size = Math.min(20, Math.min(project.widthMm, project.heightMm) * 0.6);
          newEl = {
            id,
            type: 'image',
            x: Math.max(1, cx - size / 2),
            y: Math.max(1, cy - size / 2),
            width: size,
            height: size,
            rotation: 0,
            opacity: 1,
            locked: false,
            hidden: false,
            zIndex: maxZ + 1,
            src: '',
            originalSrc: '',
            ditherMode: 'atkinson',
            thresholdVal: 128,
            invert: false,
            removeBg: false,
            brightness: 0,
            contrast: 15,
            ...(customProps as Partial<ImageElement>),
          };
          break;
        }

        case 'barcode': {
          const w = Math.min(36, project.widthMm * 0.85);
          const h = Math.min(14, project.heightMm * 0.4);
          newEl = {
            id,
            type: 'barcode',
            x: Math.max(1, cx - w / 2),
            y: Math.max(1, cy - h / 2),
            width: w,
            height: h,
            rotation: 0,
            opacity: 1,
            locked: false,
            hidden: false,
            zIndex: maxZ + 1,
            data: '789102030405',
            format: 'CODE128',
            showText: true,
            lineColor: '#000000',
            ...(customProps as Partial<BarcodeElement>),
          };
          break;
        }

        case 'qrcode': {
          const size = Math.min(18, Math.min(project.widthMm, project.heightMm) * 0.6);
          newEl = {
            id,
            type: 'qrcode',
            x: Math.max(1, cx - size / 2),
            y: Math.max(1, cy - size / 2),
            width: size,
            height: size,
            rotation: 0,
            opacity: 1,
            locked: false,
            hidden: false,
            zIndex: maxZ + 1,
            data: 'https://seusite.com.br',
            errorCorrectionLevel: 'M',
            color: '#000000',
            bgColor: '#ffffff',
            ...(customProps as Partial<QrCodeElement>),
          };
          break;
        }

        case 'icon': {
          const size = Math.min(10, Math.min(project.widthMm, project.heightMm) * 0.4);
          newEl = {
            id,
            type: 'icon',
            x: Math.max(1, cx - size / 2),
            y: Math.max(1, cy - size / 2),
            width: size,
            height: size,
            rotation: 0,
            opacity: 1,
            locked: false,
            hidden: false,
            zIndex: maxZ + 1,
            iconId: 'star-badge',
            category: 'Loja & Varejo',
            svgContent: '<path fill="currentColor" d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>',
            color: '#000000',
            ...(customProps as Partial<IconElement>),
          };
          break;
        }

        case 'border': {
          newEl = {
            id,
            type: 'border',
            x: 0,
            y: 0,
            width: project.widthMm,
            height: project.heightMm,
            rotation: 0,
            opacity: 1,
            locked: false,
            hidden: false,
            zIndex: 0, // bottom by default
            borderStyle: 'solid',
            strokeWidth: 0.6,
            color: '#000000',
            cornerRadius: project.cornerRadiusMm || 1.5,
            padding: 1.5,
            ...(customProps as Partial<BorderElement>),
          };
          break;
        }

        case 'shape': {
          const w = Math.min(20, project.widthMm * 0.5);
          const h = 2;
          newEl = {
            id,
            type: 'shape',
            x: Math.max(1, cx - w / 2),
            y: Math.max(1, cy - h / 2),
            width: w,
            height: h,
            rotation: 0,
            opacity: 1,
            locked: false,
            hidden: false,
            zIndex: maxZ + 1,
            shapeType: 'line',
            fill: '#000000',
            stroke: '#000000',
            strokeWidth: 0.5,
            ...(customProps as Partial<ShapeElement>),
          };
          break;
        }
      }

      setProject((prev) => ({
        ...prev,
        updatedAt: Date.now(),
        elements: [...prev.elements, newEl],
      }));
      setSelectedElementId(id);
      return newEl;
    },
    [project, pushHistory]
  );

  // Update Element
  const updateElement = useCallback(
    (id: string, partial: Partial<CanvasElement>) => {
      setProject((prev) => {
        const nextElements = prev.elements.map((el) => {
          if (el.id !== id) return el;
          return { ...el, ...partial } as CanvasElement;
        });
        return {
          ...prev,
          updatedAt: Date.now(),
          elements: nextElements,
        };
      });
    },
    []
  );

  // Remove Element
  const removeElement = useCallback(
    (id: string) => {
      pushHistory(project);
      setProject((prev) => ({
        ...prev,
        updatedAt: Date.now(),
        elements: prev.elements.filter((el) => el.id !== id),
      }));
      if (selectedElementId === id) {
        setSelectedElementId(null);
      }
    },
    [project, selectedElementId, pushHistory]
  );

  // Duplicate Element
  const duplicateElement = useCallback(
    (id: string) => {
      const source = project.elements.find((el) => el.id === id);
      if (!source) return;
      pushHistory(project);

      const maxZ = project.elements.reduce((max, el) => Math.max(max, el.zIndex || 0), 0);
      const clone: CanvasElement = {
        ...JSON.parse(JSON.stringify(source)),
        id: 'el_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
        x: Math.max(0, Math.min(Math.max(0, project.widthMm - source.width), source.x + 2)),
        y: Math.max(0, Math.min(Math.max(0, project.heightMm - source.height), source.y + 2)),
        zIndex: maxZ + 1,
      };

      setProject((prev) => ({
        ...prev,
        updatedAt: Date.now(),
        elements: [...prev.elements, clone],
      }));
      setSelectedElementId(clone.id);
    },
    [project, pushHistory]
  );

  // Layer Arrangement (immutable with normalized zIndex to avoid collisions)
  const bringToFront = useCallback(
    (id: string) => {
      pushHistory(project);
      setProject((prev) => {
        const sorted = [...prev.elements].sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0));
        const idx = sorted.findIndex((el) => el.id === id);
        if (idx === -1 || idx === sorted.length - 1) return prev;
        const [target] = sorted.splice(idx, 1);
        sorted.push(target);
        return {
          ...prev,
          updatedAt: Date.now(),
          elements: sorted.map((el, i) => ({ ...el, zIndex: i })),
        };
      });
    },
    [project, pushHistory]
  );

  const sendToBack = useCallback(
    (id: string) => {
      pushHistory(project);
      setProject((prev) => {
        const sorted = [...prev.elements].sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0));
        const idx = sorted.findIndex((el) => el.id === id);
        if (idx === -1 || idx === 0) return prev;
        const [target] = sorted.splice(idx, 1);
        sorted.unshift(target);
        return {
          ...prev,
          updatedAt: Date.now(),
          elements: sorted.map((el, i) => ({ ...el, zIndex: i })),
        };
      });
    },
    [project, pushHistory]
  );

  const moveLayer = useCallback(
    (id: string, direction: 'up' | 'down') => {
      pushHistory(project);
      setProject((prev) => {
        const sorted = [...prev.elements].sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0));
        const index = sorted.findIndex((el) => el.id === id);
        if (index === -1) return prev;

        const targetIndex = direction === 'up' ? index + 1 : index - 1;
        if (targetIndex < 0 || targetIndex >= sorted.length) return prev;

        const next = [...sorted];
        const temp = next[index];
        next[index] = next[targetIndex];
        next[targetIndex] = temp;

        return {
          ...prev,
          updatedAt: Date.now(),
          elements: next.map((el, i) => ({ ...el, zIndex: i })),
        };
      });
    },
    [project, pushHistory]
  );

  const toggleElementVisibility = useCallback((id: string) => {
    setProject((prev) => ({
      ...prev,
      elements: prev.elements.map((el) => (el.id === id ? { ...el, hidden: !el.hidden } : el)),
    }));
  }, []);

  const toggleElementLock = useCallback((id: string) => {
    setProject((prev) => ({
      ...prev,
      elements: prev.elements.map((el) => (el.id === id ? { ...el, locked: !el.locked } : el)),
    }));
  }, []);

  const reorderElements = useCallback(
    (newOrderIds: string[]) => {
      pushHistory(project);
      setProject((prev) => {
        const elementsMap = new Map(prev.elements.map((el) => [el.id, el]));
        const reordered: CanvasElement[] = [];
        newOrderIds.forEach((id, index) => {
          const el = elementsMap.get(id);
          if (el) {
            reordered.push({ ...el, zIndex: index });
          }
        });
        return {
          ...prev,
          updatedAt: Date.now(),
          elements: reordered,
        };
      });
    },
    [project, pushHistory]
  );

  // Dimension Change & Auto-Fitting
  const setLabelDimensions = useCallback(
    (
      newWidthMm: number,
      newHeightMm: number,
      newShape?: LabelShape,
      newCornerRadiusMm?: number,
      autoFit: boolean = true
    ) => {
      pushHistory(project);

      setProject((prev) => {
        const oldW = Math.max(1, prev.widthMm);
        const oldH = Math.max(1, prev.heightMm);
        const scaleX = newWidthMm / oldW;
        const scaleY = newHeightMm / oldH;
        const uniformScale = Math.min(scaleX, scaleY);

        const updatedElements = prev.elements.map((el) => {
          if (!autoFit) {
            // Keep absolute positions, but clamp if out of bounds
            if (el.type === 'border') {
              return {
                ...el,
                width: newWidthMm,
                height: newHeightMm,
                cornerRadius: newCornerRadiusMm ?? el.cornerRadius,
              };
            }
            return {
              ...el,
              x: Math.max(0, Math.min(newWidthMm - el.width, el.x)),
              y: Math.max(0, Math.min(newHeightMm - el.height, el.y)),
            };
          }

          // Full auto-fit reflow
          if (el.type === 'border') {
            return {
              ...el,
              x: 0,
              y: 0,
              width: newWidthMm,
              height: newHeightMm,
              cornerRadius: newCornerRadiusMm ?? (newShape === 'circle' ? newWidthMm / 2 : el.cornerRadius),
            };
          }

          let newX = el.x * scaleX;
          let newY = el.y * scaleY;
          let newW = el.width * scaleX;
          let newH = el.height * scaleY;

          if (el.type === 'qrcode' || el.type === 'icon') {
            // Keep aspect ratio 1:1
            const size = Math.min(el.width * uniformScale, Math.min(newWidthMm, newHeightMm) * 0.8);
            newW = size;
            newH = size;
            newX = el.x * scaleX;
            newY = el.y * scaleY;
          } else if (el.type === 'text') {
            const textEl = el as TextElement;
            const newFontSize = Math.max(4, Math.round(textEl.fontSize * uniformScale * 10) / 10);
            return {
              ...textEl,
              x: Math.max(0, Math.min(newWidthMm - newW, newX)),
              y: Math.max(0, Math.min(newHeightMm - newH, newY)),
              width: Math.min(newWidthMm, Math.max(5, newW)),
              height: Math.max(3, newH),
              fontSize: newFontSize,
            };
          } else if (el.type === 'barcode') {
            const barcodeEl = el as BarcodeElement;
            newW = Math.min(newWidthMm * 0.9, Math.max(15, el.width * scaleX));
            newH = Math.min(newHeightMm * 0.5, Math.max(8, el.height * scaleY));
            return {
              ...barcodeEl,
              x: Math.max(1, Math.min(newWidthMm - newW - 1, newX)),
              y: Math.max(1, Math.min(newHeightMm - newH - 1, newY)),
              width: newW,
              height: newH,
            };
          }

          // Safe margin clamping
          newX = Math.max(0, Math.min(newWidthMm - newW, newX));
          newY = Math.max(0, Math.min(newHeightMm - newH, newY));

          return {
            ...el,
            x: newX,
            y: newY,
            width: newW,
            height: newH,
          };
        });

        return {
          ...prev,
          widthMm: newWidthMm,
          heightMm: newHeightMm,
          shape: newShape || prev.shape,
          cornerRadiusMm: newCornerRadiusMm !== undefined ? newCornerRadiusMm : prev.cornerRadiusMm,
          elements: updatedElements,
          updatedAt: Date.now(),
        };
      });
    },
    [project, pushHistory]
  );

  // Align selected element
  const alignSelectedElement = useCallback(
    (alignment: 'center-h' | 'center-v' | 'left' | 'right' | 'top' | 'bottom') => {
      if (!selectedElementId) return;
      pushHistory(project);
      setProject((prev) => {
        const el = prev.elements.find((e) => e.id === selectedElementId);
        if (!el) return prev;

        let nextX = el.x;
        let nextY = el.y;

        switch (alignment) {
          case 'center-h':
            nextX = (prev.widthMm - el.width) / 2;
            break;
          case 'center-v':
            nextY = (prev.heightMm - el.height) / 2;
            break;
          case 'left':
            nextX = 1.5;
            break;
          case 'right':
            nextX = prev.widthMm - el.width - 1.5;
            break;
          case 'top':
            nextY = 1.5;
            break;
          case 'bottom':
            nextY = prev.heightMm - el.height - 1.5;
            break;
        }

        return {
          ...prev,
          updatedAt: Date.now(),
          elements: prev.elements.map((e) =>
            e.id === selectedElementId ? { ...e, x: Math.max(0, nextX), y: Math.max(0, nextY) } : e
          ),
        };
      });
    },
    [selectedElementId, project, pushHistory]
  );

  // Smart Auto-Arrange (Cleans up and distributes elements optimally)
  const autoArrangeElements = useCallback(() => {
    pushHistory(project);
    setProject((prev) => {
      const nonBorders = prev.elements.filter((el) => el.type !== 'border');
      if (nonBorders.length === 0) return prev;

      const border = prev.elements.find((el) => el.type === 'border');
      const margin = 2; // mm
      const availW = prev.widthMm - margin * 2;
      const availH = prev.heightMm - margin * 2;

      // Classify elements
      const topItems: CanvasElement[] = [];
      const middleItems: CanvasElement[] = [];
      const bottomItems: CanvasElement[] = [];

      nonBorders.forEach((el) => {
        if (el.type === 'barcode' || el.type === 'qrcode') {
          bottomItems.push(el);
        } else if (el.type === 'icon' || (el.type === 'text' && (el as TextElement).fontSize >= 11)) {
          topItems.push(el);
        } else {
          middleItems.push(el);
        }
      });

      // Simple vertical stack with balanced spacing
      const allOrdered = [...topItems, ...middleItems, ...bottomItems];
      const totalElementsHeight = allOrdered.reduce((acc, el) => acc + el.height, 0);

      let spacing = 1.5;
      if (totalElementsHeight < availH) {
        spacing = Math.min(3, (availH - totalElementsHeight) / (allOrdered.length + 1));
      }

      let currentY = margin + spacing;
      const rearranged = allOrdered.map((el) => {
        const centeredX = Math.max(margin, (prev.widthMm - el.width) / 2);
        const y = currentY;
        currentY += el.height + spacing;
        return {
          ...el,
          x: centeredX,
          y: Math.min(prev.heightMm - el.height - margin, y),
        };
      });

      const finalElements = border
        ? [
            {
              ...border,
              width: prev.widthMm,
              height: prev.heightMm,
              x: 0,
              y: 0,
            },
            ...rearranged,
          ]
        : rearranged;

      return {
        ...prev,
        updatedAt: Date.now(),
        elements: finalElements,
      };
    });
  }, [project, pushHistory]);

  // Global Color & Thermal Optimization Filter
  const applyGlobalColorAdjustment = useCallback(
    (
      mode: 'grayscale' | 'high-contrast' | 'invert' | 'pure-black' | 'threshold',
      thresholdVal: number = 128
    ) => {
      pushHistory(project);
      setProject((prev) => {
        let nextBgColor = prev.bgColor || '#ffffff';
        if (mode === 'invert') {
          nextBgColor = invertColor(prev.bgColor || '#ffffff');
        } else if (mode === 'pure-black') {
          nextBgColor = '#ffffff';
        } else if (mode === 'high-contrast') {
          nextBgColor = getLuminance(prev.bgColor || '#ffffff') >= 160 ? '#ffffff' : '#000000';
        } else if (mode === 'grayscale') {
          nextBgColor = colorToGrayscale(prev.bgColor || '#ffffff');
        }

        const updatedElements = prev.elements.map((el) => {
          switch (el.type) {
            case 'text': {
              const textEl = el as TextElement;
              let nextColor = textEl.color;
              let nextWeight = textEl.fontWeight;
              if (mode === 'pure-black') {
                nextColor = '#000000';
              } else if (mode === 'grayscale') {
                nextColor = colorToGrayscale(textEl.color);
              } else if (mode === 'high-contrast') {
                nextColor = colorToHighContrast(textEl.color, 160);
                if (nextWeight === 'normal') nextWeight = 'bold';
              } else if (mode === 'invert') {
                nextColor = invertColor(textEl.color);
              } else if (mode === 'threshold') {
                nextColor = getLuminance(textEl.color) < thresholdVal ? '#000000' : '#ffffff';
              }
              return { ...textEl, color: nextColor, fontWeight: nextWeight, opacity: 1 };
            }
            case 'icon': {
              const iconEl = el as IconElement;
              let nextColor = iconEl.color;
              if (mode === 'pure-black') nextColor = '#000000';
              else if (mode === 'grayscale') nextColor = colorToGrayscale(iconEl.color);
              else if (mode === 'high-contrast') nextColor = colorToHighContrast(iconEl.color, 160);
              else if (mode === 'invert') nextColor = invertColor(iconEl.color);
              else if (mode === 'threshold') nextColor = getLuminance(iconEl.color) < thresholdVal ? '#000000' : '#ffffff';
              return { ...iconEl, color: nextColor, opacity: 1 };
            }
            case 'border': {
              const borderEl = el as BorderElement;
              let nextColor = borderEl.color;
              if (mode === 'pure-black') nextColor = '#000000';
              else if (mode === 'grayscale') nextColor = colorToGrayscale(borderEl.color);
              else if (mode === 'high-contrast') nextColor = colorToHighContrast(borderEl.color, 160);
              else if (mode === 'invert') nextColor = invertColor(borderEl.color);
              else if (mode === 'threshold') nextColor = getLuminance(borderEl.color) < thresholdVal ? '#000000' : '#ffffff';
              return { ...borderEl, color: nextColor, opacity: 1 };
            }
            case 'shape': {
              const shapeEl = el as ShapeElement;
              let nextFill = shapeEl.fill;
              let nextStroke = shapeEl.stroke;
              if (mode === 'pure-black') {
                nextFill = shapeEl.fill !== 'transparent' ? '#000000' : 'transparent';
                nextStroke = shapeEl.stroke !== 'transparent' ? '#000000' : 'transparent';
              } else if (mode === 'grayscale') {
                nextFill = shapeEl.fill !== 'transparent' ? colorToGrayscale(shapeEl.fill) : 'transparent';
                nextStroke = shapeEl.stroke !== 'transparent' ? colorToGrayscale(shapeEl.stroke) : 'transparent';
              } else if (mode === 'high-contrast') {
                nextFill = shapeEl.fill !== 'transparent' ? colorToHighContrast(shapeEl.fill, 160) : 'transparent';
                nextStroke = shapeEl.stroke !== 'transparent' ? colorToHighContrast(shapeEl.stroke, 160) : 'transparent';
              } else if (mode === 'invert') {
                nextFill = shapeEl.fill !== 'transparent' ? invertColor(shapeEl.fill) : 'transparent';
                nextStroke = shapeEl.stroke !== 'transparent' ? invertColor(shapeEl.stroke) : 'transparent';
              } else if (mode === 'threshold') {
                nextFill = shapeEl.fill !== 'transparent' ? (getLuminance(shapeEl.fill) < thresholdVal ? '#000000' : '#ffffff') : 'transparent';
                nextStroke = shapeEl.stroke !== 'transparent' ? (getLuminance(shapeEl.stroke) < thresholdVal ? '#000000' : '#ffffff') : 'transparent';
              }
              return { ...shapeEl, fill: nextFill, stroke: nextStroke, opacity: 1 };
            }
            case 'barcode': {
              const bcEl = el as BarcodeElement;
              let nextColor = bcEl.lineColor;
              if (mode === 'pure-black') nextColor = '#000000';
              else if (mode === 'grayscale') nextColor = colorToGrayscale(bcEl.lineColor);
              else if (mode === 'high-contrast') nextColor = colorToHighContrast(bcEl.lineColor, 160);
              else if (mode === 'invert') nextColor = invertColor(bcEl.lineColor);
              else if (mode === 'threshold') nextColor = getLuminance(bcEl.lineColor) < thresholdVal ? '#000000' : '#ffffff';
              return { ...bcEl, lineColor: nextColor, opacity: 1 };
            }
            case 'qrcode': {
              const qrEl = el as QrCodeElement;
              let nextColor = qrEl.color;
              let nextBg = qrEl.bgColor;
              if (mode === 'pure-black') {
                nextColor = '#000000';
                nextBg = '#ffffff';
              } else if (mode === 'grayscale') {
                nextColor = colorToGrayscale(qrEl.color);
                nextBg = colorToGrayscale(qrEl.bgColor);
              } else if (mode === 'high-contrast') {
                nextColor = '#000000';
                nextBg = '#ffffff';
              } else if (mode === 'invert') {
                nextColor = invertColor(qrEl.color);
                nextBg = invertColor(qrEl.bgColor);
              } else if (mode === 'threshold') {
                nextColor = getLuminance(qrEl.color) < thresholdVal ? '#000000' : '#ffffff';
                nextBg = getLuminance(qrEl.bgColor) < thresholdVal ? '#000000' : '#ffffff';
              }
              return { ...qrEl, color: nextColor, bgColor: nextBg, opacity: 1 };
            }
            case 'image': {
              const imgEl = el as ImageElement;
              let nextDither = imgEl.ditherMode;
              let nextInvert = imgEl.invert;
              let nextContrast = imgEl.contrast;
              let nextThreshold = imgEl.thresholdVal;

              if (mode === 'pure-black') {
                nextDither = 'threshold';
                nextContrast = 25;
                nextThreshold = 128;
              } else if (mode === 'grayscale') {
                nextDither = 'floyd-steinberg';
              } else if (mode === 'high-contrast') {
                nextDither = 'threshold';
                nextContrast = 50;
                nextThreshold = 140;
              } else if (mode === 'invert') {
                nextInvert = !nextInvert;
              } else if (mode === 'threshold') {
                nextDither = 'threshold';
                nextThreshold = thresholdVal;
              }
              return {
                ...imgEl,
                ditherMode: nextDither,
                invert: nextInvert,
                contrast: nextContrast,
                thresholdVal: nextThreshold,
                opacity: 1,
              };
            }
            default:
              return el;
          }
        });

        return {
          ...prev,
          bgColor: nextBgColor,
          elements: updatedElements,
          updatedAt: Date.now(),
        };
      });

      // Reprocess raster image bitmaps asynchronously so global filters visually apply to images
      const imagesToReprocess = project.elements.filter((el): el is ImageElement => el.type === 'image');
      imagesToReprocess.forEach((imgEl) => {
        const baseSrc = imgEl.originalSrc || imgEl.src;
        if (!baseSrc) return;

        let nextDither = imgEl.ditherMode;
        let nextInvert = imgEl.invert;
        let nextContrast = imgEl.contrast;
        let nextThreshold = imgEl.thresholdVal;

        if (mode === 'pure-black') {
          nextDither = 'threshold';
          nextContrast = 25;
          nextThreshold = 128;
        } else if (mode === 'grayscale') {
          nextDither = 'floyd-steinberg';
        } else if (mode === 'high-contrast') {
          nextDither = 'threshold';
          nextContrast = 50;
          nextThreshold = 140;
        } else if (mode === 'invert') {
          nextInvert = !nextInvert;
        } else if (mode === 'threshold') {
          nextDither = 'threshold';
          nextThreshold = thresholdVal;
        }

        processThermalImage(baseSrc, {
          ditherMode: nextDither,
          thresholdVal: nextThreshold,
          invert: nextInvert,
          removeBg: imgEl.removeBg,
          brightness: imgEl.brightness,
          contrast: nextContrast,
        })
          .then((processedUrl) => {
            setProject((prev) => ({
              ...prev,
              elements: prev.elements.map((e) =>
                e.id === imgEl.id && e.type === 'image' ? { ...e, src: processedUrl } : e
              ),
            }));
          })
          .catch((err) => {
            console.warn('Failed to reprocess raster image during global color adjustment:', err);
          });
      });
    },
    [project, pushHistory]
  );

  const setProjectBgColor = useCallback(
    (color: string) => {
      pushHistory(project);
      setProject((prev) => ({ ...prev, bgColor: color, updatedAt: Date.now() }));
    },
    [project, pushHistory]
  );

  const setProjectName = useCallback((name: string) => {
    setProject((prev) => ({ ...prev, name, updatedAt: Date.now() }));
  }, []);

  // Save Project to Saved Projects History in localStorage
  const saveProjectToHistory = useCallback(
    (thumbnailDataUrl?: string, customName?: string) => {
      const resolvedName = customName && customName.trim() ? customName.trim() : project.name;
      const updatedProject: LabelProject = {
        ...project,
        name: resolvedName,
        updatedAt: Date.now(),
        previewThumbnail: thumbnailDataUrl || project.previewThumbnail || '',
      };

      setProject(updatedProject);

      setSavedProjects((prev) => {
        const existingIdx = prev.findIndex((p) => p.id === updatedProject.id);
        if (existingIdx >= 0) {
          const next = [...prev];
          next[existingIdx] = updatedProject;
          return next;
        }
        return [updatedProject, ...prev];
      });
    },
    [project]
  );

  // Load from History
  const loadProjectFromHistory = useCallback((projectId: string) => {
    const target = savedProjects.find((p) => p.id === projectId);
    if (!target) return;
    pushHistory(project);
    setProject(JSON.parse(JSON.stringify(target)));
    setSelectedElementId(null);
  }, [savedProjects, project, pushHistory]);

  // Delete from History
  const deleteProjectFromHistory = useCallback((projectId: string) => {
    setSavedProjects((prev) => prev.filter((p) => p.id !== projectId));
  }, []);

  // Duplicate in History
  const duplicateProjectFromHistory = useCallback((projectId: string) => {
    const source = savedProjects.find((p) => p.id === projectId);
    if (!source) return;
    const duplicated: LabelProject = {
      ...JSON.parse(JSON.stringify(source)),
      id: 'proj_' + Date.now(),
      name: `${source.name} (Cópia)`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setSavedProjects((prev) => [duplicated, ...prev]);
  }, [savedProjects]);

  // Load Template
  const loadTemplate = useCallback((templateId: string) => {
    const tmpl = LABEL_TEMPLATES.find((t) => t.id === templateId);
    if (!tmpl) return;
    pushHistory(project);
    const newProj: LabelProject = {
      id: 'proj_' + Date.now(),
      name: tmpl.name,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      widthMm: tmpl.project.widthMm,
      heightMm: tmpl.project.heightMm,
      shape: tmpl.project.shape,
      cornerRadiusMm: tmpl.project.cornerRadiusMm,
      bgColor: tmpl.project.bgColor,
      elements: JSON.parse(JSON.stringify(tmpl.project.elements)),
      previewThumbnail: '',
      category: tmpl.category,
    };
    setProject(newProj);
    setSelectedElementId(null);
  }, [project, pushHistory]);

  // Create New Blank
  const createNewBlankProject = useCallback((presetId?: string) => {
    pushHistory(project);
    const preset = LABEL_FORMAT_PRESETS.find((p) => p.id === presetId) || LABEL_FORMAT_PRESETS[0];
    const blank: LabelProject = {
      id: 'proj_' + Date.now(),
      name: `Nova Etiqueta ${preset.name}`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      widthMm: preset.widthMm,
      heightMm: preset.heightMm,
      shape: preset.shape,
      cornerRadiusMm: preset.cornerRadiusMm,
      bgColor: '#ffffff',
      elements: [
        {
          id: 'border-init',
          type: 'border',
          x: 0,
          y: 0,
          width: preset.widthMm,
          height: preset.heightMm,
          rotation: 0,
          opacity: 1,
          locked: false,
          hidden: false,
          zIndex: 0,
          borderStyle: 'solid',
          strokeWidth: 0.5,
          color: '#000000',
          cornerRadius: preset.cornerRadiusMm || 1.5,
          padding: 1.5,
        },
      ],
      previewThumbnail: '',
      category: 'Geral',
    };
    setProject(blank);
    setSelectedElementId(null);
  }, [project, pushHistory]);

  // Export JSON
  const exportProjectJson = useCallback(() => {
    return JSON.stringify(project, null, 2);
  }, [project]);

  // Import JSON
  const importProjectJson = useCallback((jsonString: string): boolean => {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed && parsed.elements && parsed.widthMm && parsed.heightMm) {
        pushHistory(project);
        setProject({
          ...parsed,
          id: 'proj_' + Date.now(),
          updatedAt: Date.now(),
        });
        setSelectedElementId(null);
        return true;
      }
    } catch (e) {
      console.error('Failed to import project JSON:', e);
    }
    return false;
  }, [project, pushHistory]);

  return (
    <LabelContext.Provider
      value={{
        project,
        selectedElementId,
        selectedElement,
        savedProjects,
        canUndo: undoStack.length > 0,
        canRedo: redoStack.length > 0,
        zoom,
        dpi,
        gridSnap,
        showGuides,
        snapToGrid,
        gridSizeMm,
        showGrid,
        showRulers,
        setSelectedElementId,
        addElement,
        updateElement,
        removeElement,
        duplicateElement,
        bringToFront,
        sendToBack,
        moveLayer,
        toggleElementVisibility,
        toggleElementLock,
        reorderElements,
        setLabelDimensions,
        setProjectBgColor,
        setProjectName,
        setZoom,
        setDpi,
        setGridSnap,
        setShowGuides,
        setSnapToGrid,
        setGridSizeMm,
        setShowGrid,
        setShowRulers,
        realThermalPreview,
        setRealThermalPreview,
        toggleRealThermalPreview,
        autoArrangeElements,
        alignSelectedElement,
        applyGlobalColorAdjustment,
        undo,
        redo,
        pushCurrentHistory,
        saveProjectToHistory,
        loadProjectFromHistory,
        deleteProjectFromHistory,
        duplicateProjectFromHistory,
        loadTemplate,
        createNewBlankProject,
        exportProjectJson,
        importProjectJson,
      }}
    >
      {children}
    </LabelContext.Provider>
  );
};

export const useLabel = () => {
  const context = useContext(LabelContext);
  if (!context) {
    throw new Error('useLabel must be used within a LabelProvider');
  }
  return context;
};
