/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { LabelProvider, useLabel } from './context/LabelContext';
import { ThemeProvider } from './context/ThemeContext';
import { CanvasEditor } from './components/CanvasEditor';
import { Header } from './components/Header';
import { Toolbar } from './components/Toolbar';
import { PropertiesPanel } from './components/PropertiesPanel';
import { MobileBottomBar } from './components/MobileBottomBar';
import { MobileContextualBar } from './components/MobileContextualBar';
import { MobileBottomSheet } from './components/MobileBottomSheet';
import { MobileAddMenuModal } from './components/MobileAddMenuModal';
import { ImageImportModal } from './components/ImageImportModal';
import { ElementLibraryModal } from './components/ElementLibraryModal';
import { FormatSelectorModal } from './components/FormatSelectorModal';
import { TemplateGalleryModal } from './components/TemplateGalleryModal';
import { ProjectHistoryModal } from './components/ProjectHistoryModal';
import { PrintAndExportModal } from './components/PrintAndExportModal';

function EditorWorkspace() {
  const {
    undo,
    redo,
    pushCurrentHistory,
    selectedElementId,
    selectedElement,
    updateElement,
    zoom,
    removeElement,
    setSelectedElementId,
  } = useLabel();

  const lastNudgeRef = useRef<{ time: number; elementId: string | null }>({ time: 0, elementId: null });

  // Modal states
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [imageModalTab, setImageModalTab] = useState<'upload' | 'svg'>('upload');
  const [editingImageId, setEditingImageId] = useState<string | null>(null);
  const [isLibraryModalOpen, setIsLibraryModalOpen] = useState(false);
  const [libraryInitialTab, setLibraryInitialTab] = useState<'icons' | 'borders'>('icons');
  const [isFormatsModalOpen, setIsFormatsModalOpen] = useState(false);
  const [isTemplatesModalOpen, setIsTemplatesModalOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [printModalTab, setPrintModalTab] = useState<'thermal' | 'batch-csv' | 'queue' | 'a4-sheet'>('thermal');

  const handleOpenImageModal = (tab: 'upload' | 'svg' = 'upload', editElementId: string | null = null) => {
    setImageModalTab(tab);
    setEditingImageId(editElementId);
    setIsImageModalOpen(true);
  };

  const handleOpenPrint = (tab: 'thermal' | 'batch-csv' | 'queue' | 'a4-sheet' = 'thermal') => {
    setPrintModalTab(tab);
    setIsPrintModalOpen(true);
  };

  // Mobile specific bottom sheet and menu states
  const [isMobileAddOpen, setIsMobileAddOpen] = useState(false);
  const [isMobileSheetOpen, setIsMobileSheetOpen] = useState(false);
  const [mobileSheetTab, setMobileSheetTab] = useState<'properties' | 'layers'>('properties');

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in an input or textarea
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA' ||
        document.activeElement?.tagName === 'SELECT'
      ) {
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
        e.preventDefault();
        redo();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedElementId) {
          e.preventDefault();
          removeElement(selectedElementId);
        }
      } else if (e.key === 'Escape') {
        setSelectedElementId(null);
      } else if (
        e.key === 'ArrowUp' ||
        e.key === 'ArrowDown' ||
        e.key === 'ArrowLeft' ||
        e.key === 'ArrowRight'
      ) {
        if (selectedElementId && selectedElement && !selectedElement.locked) {
          e.preventDefault();
          // Step: 1px normal step, 10px shift-step modifier
          const stepPx = e.shiftKey ? 10 : 1;
          const pxPerMm = 6 * (zoom || 1);
          const stepMm = stepPx / pxPerMm;

          let dx = 0;
          let dy = 0;
          if (e.key === 'ArrowLeft') dx = -stepMm;
          if (e.key === 'ArrowRight') dx = stepMm;
          if (e.key === 'ArrowUp') dy = -stepMm;
          if (e.key === 'ArrowDown') dy = stepMm;

          const now = Date.now();
          if (
            lastNudgeRef.current.elementId !== selectedElementId ||
            now - lastNudgeRef.current.time > 450
          ) {
            pushCurrentHistory();
          }
          lastNudgeRef.current = { time: now, elementId: selectedElementId };

          updateElement(selectedElementId, {
            x: Math.round((selectedElement.x + dx) * 100) / 100,
            y: Math.round((selectedElement.y + dy) * 100) / 100,
          });
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo, pushCurrentHistory, selectedElementId, selectedElement, updateElement, zoom, removeElement, setSelectedElementId]);

  const handleOpenLibrary = (tab: 'icons' | 'borders' = 'icons') => {
    setLibraryInitialTab(tab);
    setIsLibraryModalOpen(true);
  };

  const handleOpenMobileProperties = () => {
    setMobileSheetTab('properties');
    setIsMobileSheetOpen(true);
  };

  const handleOpenMobileLayers = () => {
    setMobileSheetTab('layers');
    setIsMobileSheetOpen(true);
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-neutral-100 dark:bg-neutral-950 font-sans text-neutral-900 dark:text-neutral-100 transition-colors duration-150">
      {/* 1. Responsive Top Bar with Mobile Navigation Drawer */}
      <Header
        onOpenTemplates={() => setIsTemplatesModalOpen(true)}
        onOpenHistory={() => setIsHistoryModalOpen(true)}
        onOpenFormats={() => setIsFormatsModalOpen(true)}
        onOpenElements={() => handleOpenLibrary('icons')}
        onOpenPrint={handleOpenPrint}
      />

      {/* 2. Desktop Workspace Toolbar (hidden on mobile) */}
      <Toolbar
        onOpenImageModal={() => handleOpenImageModal('upload')}
        onOpenSvgModal={() => handleOpenImageModal('svg')}
        onOpenElementLibrary={handleOpenLibrary}
        onOpenFormatSelector={() => setIsFormatsModalOpen(true)}
        onOpenTemplates={() => setIsTemplatesModalOpen(true)}
        onOpenHistory={() => setIsHistoryModalOpen(true)}
        onOpenBulk={() => handleOpenPrint('batch-csv')}
        onOpenQueue={() => handleOpenPrint('queue')}
      />

      {/* 3. Main Center Split (Canvas Editor + Desktop Properties Sidebar) */}
      <main className="flex-1 flex overflow-hidden relative">
        <CanvasEditor />

        {/* Desktop Sidebar (hidden on mobile) */}
        <PropertiesPanel
          onOpenImageSettings={() =>
            handleOpenImageModal('upload', selectedElement?.type === 'image' ? selectedElement.id : null)
          }
          onOpenElementLibrary={(tab) => handleOpenLibrary(tab || 'icons')}
          onOpenFormatSelector={() => setIsFormatsModalOpen(true)}
        />
      </main>

      {/* 4. Mobile Contextual Action Floating Bar (when an element is selected on mobile) */}
      <MobileContextualBar onOpenProperties={handleOpenMobileProperties} />

      {/* 5. Mobile Bottom Navigation & Creation Dock */}
      <MobileBottomBar
        onOpenAddMenu={() => setIsMobileAddOpen(true)}
        onOpenProperties={handleOpenMobileProperties}
        onOpenLayers={handleOpenMobileLayers}
        onOpenFormatSelector={() => setIsFormatsModalOpen(true)}
      />

      {/* 6. Mobile Properties & Layers Bottom Sheet */}
      <MobileBottomSheet
        isOpen={isMobileSheetOpen}
        onClose={() => setIsMobileSheetOpen(false)}
      >
        <PropertiesPanel
          isMobile={true}
          initialTab={mobileSheetTab}
          onClose={() => setIsMobileSheetOpen(false)}
          onOpenImageSettings={() => {
            setIsMobileSheetOpen(false);
            handleOpenImageModal('upload', selectedElement?.type === 'image' ? selectedElement.id : null);
          }}
          onOpenElementLibrary={(tab) => {
            setIsMobileSheetOpen(false);
            handleOpenLibrary(tab || 'icons');
          }}
          onOpenFormatSelector={() => {
            setIsMobileSheetOpen(false);
            setIsFormatsModalOpen(true);
          }}
        />
      </MobileBottomSheet>

      {/* 7. Mobile Add Element Menu Modal */}
      <MobileAddMenuModal
        isOpen={isMobileAddOpen}
        onClose={() => setIsMobileAddOpen(false)}
        onOpenImageModal={() => handleOpenImageModal('upload', null)}
        onOpenSvgModal={() => handleOpenImageModal('svg', null)}
        onOpenElementLibrary={handleOpenLibrary}
        onOpenBulk={() => {
          setIsMobileAddOpen(false);
          handleOpenPrint('batch-csv');
        }}
        onOpenQueue={() => {
          setIsMobileAddOpen(false);
          handleOpenPrint('queue');
        }}
      />

      {/* 8. Studio Modals */}
      <ImageImportModal
        isOpen={isImageModalOpen}
        initialTab={imageModalTab}
        editingElementId={editingImageId}
        onClose={() => {
          setIsImageModalOpen(false);
          setEditingImageId(null);
        }}
      />

      <ElementLibraryModal
        isOpen={isLibraryModalOpen}
        initialTab={libraryInitialTab}
        onClose={() => setIsLibraryModalOpen(false)}
      />

      <FormatSelectorModal
        isOpen={isFormatsModalOpen}
        onClose={() => setIsFormatsModalOpen(false)}
      />

      <TemplateGalleryModal
        isOpen={isTemplatesModalOpen}
        onClose={() => setIsTemplatesModalOpen(false)}
      />

      <ProjectHistoryModal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
      />

      <PrintAndExportModal
        isOpen={isPrintModalOpen}
        initialTab={printModalTab}
        onClose={() => setIsPrintModalOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LabelProvider>
        <EditorWorkspace />
      </LabelProvider>
    </ThemeProvider>
  );
}

