import React, { useState, useRef, useEffect } from 'react';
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
    exportProjectJson,
    importProjectJson,
  } = useLabel();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [newSaveName, setNewSaveName] = useState<string>(project.name);
  const [showSaveCurrentBar, setShowSaveCurrentBar] = useState<boolean>(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setNewSaveName(project.name);
      setConfirmDeleteId(null);
    }
  }, [isOpen, project.name]);

  if (!isOpen) return null;

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3500);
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
    if (confirmDeleteId === p.id) {
      deleteProjectFromHistory(p.id);
      setConfirmDeleteId(null);
      showToast(`Projeto "${p.name}" removido.`);
    } else {
      setConfirmDeleteId(p.id);
    }
  };

  const handleSaveCurrent = () => {
    const trimmed = newSaveName.trim() || project.name;
    saveProjectToHistory(undefined, trimmed);
    setShowSaveCurrentBar(false);
    showToast(`Projeto "${trimmed}" salvo no histórico!`);
  };

  const handleExportJson = () => {
    const jsonStr = exportProjectJson();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    downloadBlobFile(blob, `${project.name.replace(/\s+/g, '_')}_thermal_project.json`);
    showToast('Arquivo de backup baixado!');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const success = importProjectJson(content);
      if (success) {
        showToast('Projeto importado com sucesso!');
        onClose();
      } else {
        showToast('Erro ao importar: formato de arquivo JSON inválido.', 'error');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/60 dark:bg-black/75 backdrop-blur-xs">
      <div className="relative w-full max-w-3xl bg-white dark:bg-neutral-900 rounded-xl shadow-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <h3 className="text-sm sm:text-base font-semibold text-neutral-900 dark:text-neutral-100">Histórico de Projetos Salvos</h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Gerencie modelos e mantenha backups locais
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Top Bar */}
        <div className="px-3 sm:px-6 py-2.5 border-b border-neutral-100 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-950/50 flex flex-wrap items-center justify-between gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-neutral-400 dark:text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Pesquisar projetos salvos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 text-xs bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 border border-neutral-200 dark:border-neutral-700 rounded-lg focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-neutral-400"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowSaveCurrentBar(!showSaveCurrentBar)}
              className="px-3 py-1.5 text-xs font-medium text-white dark:text-neutral-900 bg-neutral-900 dark:bg-neutral-100 hover:bg-neutral-800 dark:hover:bg-neutral-200 rounded-lg shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Salvar Projeto Atual
            </button>

            <button
              onClick={handleExportJson}
              className="p-1.5 text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-neutral-100 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-700 rounded-lg transition-colors cursor-pointer"
              title="Exportar Backup JSON"
            >
              <Download className="w-4 h-4" />
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-1.5 text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-neutral-100 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-700 rounded-lg transition-colors cursor-pointer"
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
          <div className="px-6 py-3 bg-neutral-100 dark:bg-neutral-800/80 border-b border-neutral-200 dark:border-neutral-700 flex items-center gap-3">
            <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300 shrink-0">Nome do Projeto:</span>
            <input
              type="text"
              value={newSaveName}
              onChange={(e) => setNewSaveName(e.target.value)}
              className="flex-1 px-3 py-1.5 text-xs bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 border border-neutral-300 dark:border-neutral-700 rounded-lg focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-neutral-400"
              placeholder="Ex: Etiqueta Roupa Loja 50x30"
            />
            <button
              onClick={handleSaveCurrent}
              className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer"
            >
              Confirmar e Salvar
            </button>
          </div>
        )}

        {/* Notification Toast */}
        {notification && (
          <div
            className={`px-6 py-2 text-xs font-medium border-b flex items-center gap-2 ${
              notification.type === 'error'
                ? 'bg-red-50 dark:bg-red-950/50 text-red-800 dark:text-red-200 border-red-100 dark:border-red-900/60'
                : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 border-emerald-100 dark:border-emerald-900/60'
            }`}
          >
            <Check
              className={`w-4 h-4 ${
                notification.type === 'error'
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}
            />
            {notification.msg}
          </div>
        )}

        {/* Projects List */}
        <div className="p-6 overflow-y-auto flex-1">
          {filteredProjects.length === 0 ? (
            <div className="py-16 text-center text-neutral-400 dark:text-neutral-500 text-xs">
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
                    className={`group relative p-4 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between hover:shadow-xs ${
                      isCurrent
                        ? 'border-neutral-900 dark:border-neutral-100 ring-1 ring-neutral-900 dark:ring-neutral-100 bg-neutral-50/30 dark:bg-neutral-800'
                        : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-800/50 hover:border-neutral-400 dark:hover:border-neutral-600'
                    }`}
                  >
                    <div>
                      {/* Thumbnail Placeholder Preview Box */}
                      <div className="h-24 w-full bg-neutral-50 dark:bg-neutral-950/70 rounded-lg border border-neutral-100 dark:border-neutral-800 p-2 flex flex-col items-center justify-center mb-3 group-hover:bg-neutral-100/60 dark:group-hover:bg-neutral-950 transition-colors">
                        <div
                          className="w-16 h-10 bg-white border border-neutral-300 dark:border-neutral-600 shadow-2xs rounded-xs flex flex-col items-center justify-center p-1"
                          style={{
                            aspectRatio: `${p.widthMm} / ${p.heightMm}`,
                          }}
                        >
                          <span className="text-[8px] font-mono text-neutral-500">
                            {p.widthMm}×{p.heightMm}mm
                          </span>
                        </div>
                        <span className="text-[10px] text-neutral-400 dark:text-neutral-500 mt-1.5 flex items-center gap-1">
                          <Layers className="w-3 h-3" />
                          {p.elements.length} {p.elements.length === 1 ? 'elemento' : 'elementos'}
                        </span>
                      </div>

                      {/* Title & Metadata */}
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 line-clamp-1">{p.name}</h4>
                        {isCurrent && (
                          <span className="text-[10px] text-neutral-500 dark:text-neutral-400 font-medium whitespace-nowrap">
                            (Ativo)
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 mt-1 text-[11px] text-neutral-500 dark:text-neutral-400">
                        <span>{p.widthMm} × {p.heightMm} mm</span>
                        <span aria-hidden="true">·</span>
                        <span className="flex items-center gap-1 font-mono">
                          <Calendar className="w-3 h-3" />
                          {formattedDate}
                        </span>
                      </div>
                    </div>

                    {/* Actions bar at bottom of card */}
                    <div className="pt-3 mt-3 border-t border-neutral-100 dark:border-neutral-700/60 flex items-center justify-between">
                      <span className="text-[11px] font-medium text-blue-600 dark:text-blue-400 group-hover:underline flex items-center gap-1">
                        <FolderOpen className="w-3.5 h-3.5" /> Abrir no Editor
                      </span>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={(e) => handleDuplicate(p, e)}
                          className="p-1 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-700 rounded transition-colors cursor-pointer"
                          title="Duplicar projeto"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => handleDelete(p, e)}
                          onMouseLeave={() => {
                            if (confirmDeleteId === p.id) setConfirmDeleteId(null);
                          }}
                          className={`p-1 rounded transition-colors cursor-pointer ${
                            confirmDeleteId === p.id
                              ? 'px-2 bg-red-600 text-white text-[10px] font-semibold'
                              : 'text-neutral-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50'
                          }`}
                          title={confirmDeleteId === p.id ? 'Clique novamente para confirmar exclusão' : 'Excluir projeto'}
                        >
                          {confirmDeleteId === p.id ? 'Confirmar?' : <Trash2 className="w-3.5 h-3.5" />}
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
        <div className="flex items-center justify-between px-6 py-3 bg-neutral-50 dark:bg-neutral-950/60 border-t border-neutral-200 dark:border-neutral-800 text-xs text-neutral-500 dark:text-neutral-400">
          <span>{savedProjects.length} projetos armazenados offline</span>
          <button onClick={onClose} className="hover:text-neutral-900 dark:hover:text-neutral-100 font-medium cursor-pointer">
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
