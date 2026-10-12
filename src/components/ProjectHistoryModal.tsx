import React, { useState, useRef } from 'react';
import { useLabel } from '../context/LabelContext';
import { LabelProject } from '../types/label';
import { downloadBlobFile } from '../utils/fileDownloader';
import {
  X,
  Search,
  FolderOpen,
  Copy,
  Trash2,
  Download,
  Upload,
  Calendar,
  Layers,
  Check,
  Save,
} from 'lucide-react';

interface ProjectHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProjectHistoryModal: React.FC<ProjectHistoryModalProps> = ({ isOpen, onClose }) => {
  const {
    project,
    savedProjects,
    loadProjectFromHistory,
    deleteProjectFromHistory,
    duplicateProjectFromHistory,
    saveProjectToHistory,
    setProjectName,
    exportProjectJson,
    importProjectJson,
  } = useLabel();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [newSaveName, setNewSaveName] = useState<string>(project.name);
  const [showSaveCurrentBar, setShowSaveCurrentBar] = useState<boolean>(false);
  const [notification, setNotification] = useState<string | null>(null);

  if (!isOpen) return null;

  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const filteredProjects = savedProjects.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.category && p.category.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleLoad = (p: LabelProject) => {
    loadProjectFromHistory(p.id);
    showToast(`Projeto "${p.name}" carregado com sucesso!`);
    onClose();
  };

  const handleDuplicate = (p: LabelProject, e: React.MouseEvent) => {
    e.stopPropagation();
    duplicateProjectFromHistory(p.id);
    showToast(`Cópia de "${p.name}" criada!`);
  };

  const handleDelete = (p: LabelProject, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(`Deseja excluir o projeto "${p.name}"?`)) {
      deleteProjectFromHistory(p.id);
      showToast(`Projeto removido.`);
    }
  };

  const handleSaveCurrent = () => {
    if (newSaveName.trim()) {
      setProjectName(newSaveName.trim());
    }
    saveProjectToHistory();
    setShowSaveCurrentBar(false);
    showToast(`Projeto atual salvo no histórico!`);
  };

  const handleExportJson = () => {
    const jsonStr = exportProjectJson();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    downloadBlobFile(blob, `${project.name.replace(/\s+/g, '_')}_thermal_project.json`);
    showToast('Arquivo de backup baixado!');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const success = importProjectJson(content);
      if (success) {
        showToast('Projeto importado com sucesso!');
        onClose();
      } else {
        alert('Erro ao importar: formato de arquivo inválido.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/60 backdrop-blur-xs">
      <div className="relative w-full max-w-3xl bg-white rounded-xl shadow-2xl border border-neutral-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-neutral-200">
          <div>
            <h3 className="text-sm sm:text-base font-semibold text-neutral-900">Histórico de Projetos Salvos</h3>
            <p className="text-xs text-neutral-500">
              Gerencie modelos e mantenha backups locais
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-neutral-700 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Top Bar */}
        <div className="px-3 sm:px-6 py-2.5 border-b border-neutral-100 bg-neutral-50/50 flex flex-wrap items-center justify-between gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Pesquisar projetos salvos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 text-xs bg-white border border-neutral-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-neutral-900"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowSaveCurrentBar(!showSaveCurrentBar)}
              className="px-3 py-1.5 text-xs font-medium text-white bg-neutral-900 hover:bg-neutral-800 rounded-lg shadow-2xs transition-colors flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              Salvar Projeto Atual
            </button>

            <button
              onClick={handleExportJson}
              className="p-1.5 text-neutral-600 hover:text-neutral-900 bg-white border border-neutral-200 hover:bg-neutral-50 rounded-lg transition-colors"
              title="Exportar Backup JSON"
            >
              <Download className="w-4 h-4" />
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-1.5 text-neutral-600 hover:text-neutral-900 bg-white border border-neutral-200 hover:bg-neutral-50 rounded-lg transition-colors"
              title="Importar Backup JSON"
            >
              <Upload className="w-4 h-4" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImportJson}
              className="hidden"
            />
          </div>
        </div>

        {/* Save Current Project inline form */}
        {showSaveCurrentBar && (
          <div className="px-6 py-3 bg-neutral-100 border-b border-neutral-200 flex items-center gap-3">
            <span className="text-xs font-medium text-neutral-700 shrink-0">Nome do Projeto:</span>
            <input
              type="text"
              value={newSaveName}
              onChange={(e) => setNewSaveName(e.target.value)}
              className="flex-1 px-3 py-1.5 text-xs bg-white border border-neutral-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-neutral-900"
              placeholder="Ex: Etiqueta Roupa Loja 50x30"
            />
            <button
              onClick={handleSaveCurrent}
              className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
            >
              Confirmar e Salvar
            </button>
          </div>
        )}

        {/* Notification Toast */}
        {notification && (
          <div className="px-6 py-2 bg-emerald-50 text-emerald-800 text-xs font-medium border-b border-emerald-100 flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600" />
            {notification}
          </div>
        )}

        {/* Projects List */}
        <div className="p-6 overflow-y-auto flex-1">
          {filteredProjects.length === 0 ? (
            <div className="py-16 text-center text-neutral-400 text-xs">
              Nenhum projeto encontrado. Clique em "Salvar Projeto Atual" para guardar seu primeiro modelo!
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {filteredProjects.map((p) => {
                const isCurrent = p.id === project.id;
                const formattedDate = new Date(p.updatedAt).toLocaleDateString('pt-BR', {
                  day: '2-digit',
                  month: '2-digit',
                  year: '2-digit',
                });

                return (
                  <div
                    key={p.id}
                    onClick={() => handleLoad(p)}
                    className={`group relative p-4 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between bg-white hover:shadow-xs ${
                      isCurrent
                        ? 'border-neutral-900 ring-1 ring-neutral-900 bg-neutral-50/30'
                        : 'border-neutral-200 hover:border-neutral-400'
                    }`}
                  >
                    <div>
                      {/* Thumbnail Placeholder Preview Box */}
                      <div className="h-24 w-full bg-neutral-50 rounded-lg border border-neutral-100 p-2 flex flex-col items-center justify-center mb-3 group-hover:bg-neutral-100/60 transition-colors">
                        <div
                          className="w-16 h-10 bg-white border border-neutral-300 shadow-2xs rounded-xs flex flex-col items-center justify-center p-1"
                          style={{
                            aspectRatio: `${p.widthMm} / ${p.heightMm}`,
                          }}
                        >
                          <span className="text-[8px] font-mono text-neutral-500">
                            {p.widthMm}×{p.heightMm}mm
                          </span>
                        </div>
                        <span className="text-[10px] text-neutral-400 mt-1.5 flex items-center gap-1">
                          <Layers className="w-3 h-3" />
                          {p.elements.length} {p.elements.length === 1 ? 'elemento' : 'elementos'}
                        </span>
                      </div>

                      {/* Title & Metadata */}
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-xs font-semibold text-neutral-900 line-clamp-1">{p.name}</h4>
                        {isCurrent && (
                          <span className="text-[10px] text-neutral-500 font-medium whitespace-nowrap">
                            (Ativo)
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 mt-1 text-[11px] text-neutral-500">
                        <span>{p.widthMm} × {p.heightMm} mm</span>
                        <span aria-hidden="true">·</span>
                        <span className="flex items-center gap-1 font-mono">
                          <Calendar className="w-3 h-3" />
                          {formattedDate}
                        </span>
                      </div>
                    </div>

                    {/* Actions bar at bottom of card */}
                    <div className="pt-3 mt-3 border-t border-neutral-100 flex items-center justify-between">
                      <span className="text-[11px] font-medium text-blue-600 group-hover:underline flex items-center gap-1">
                        <FolderOpen className="w-3.5 h-3.5" /> Abrir no Editor
                      </span>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={(e) => handleDuplicate(p, e)}
                          className="p-1 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 rounded transition-colors"
                          title="Duplicar projeto"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => handleDelete(p, e)}
                          className="p-1 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                          title="Excluir projeto"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3 bg-neutral-50 border-t border-neutral-200 text-xs text-neutral-500">
          <span>{savedProjects.length} projetos armazenados offline</span>
          <button onClick={onClose} className="hover:text-neutral-900 font-medium">
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
