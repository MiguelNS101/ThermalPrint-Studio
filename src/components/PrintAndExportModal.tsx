import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useLabel } from '../context/LabelContext';
import {
  requestBluetoothPrinter,
  printCanvasViaBluetooth,
  sendFeedGapToPrinter,
  sendTearOffFeed,
  BluetoothPrinterDevice,
} from '../utils/bluetoothPrinter';
import { renderProjectToCanvas } from '../utils/labelRenderer';
import { getShapeInfo } from '../utils/shapeRenderer';
import { downloadCanvasAsPng, downloadCanvasAsJpg, downloadBlobFile } from '../utils/fileDownloader';
import { renderContinuousRollStrip, RollQueueItem } from '../utils/rollStripRenderer';
import * as XLSX from 'xlsx';
import JSZip from 'jszip';
import {
  X,
  Printer,
  Bluetooth,
  Download,
  Copy,
  Check,
  RefreshCw,
  Grid,
  FileSpreadsheet,
  ChevronLeft,
  ChevronRight,
  Upload,
  Sparkles,
  Archive,
  ListOrdered,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Scissors,
} from 'lucide-react';

interface PrintAndExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  renderedCanvas?: HTMLCanvasElement | null;
  initialTab?: 'thermal' | 'batch-csv' | 'queue' | 'a4-sheet';
}

// Sample presets for quick testing
const SAMPLE_CSV_PRESETS = [
  {
    name: 'Produtos & Preços',
    data: `Nome,Tamanho,Preco,CodigoBarras,Link
Vestido Linho Premium,M,"R$ 89,90",789123456780,https://loja.com/p1
Camisa Algodão Egípcio,G,"R$ 119,00",789123456781,https://loja.com/p2
Calça Jeans Slim,42,"R$ 149,90",789123456782,https://loja.com/p3
Blazer Alfaiataria,P,"R$ 199,00",789123456783,https://loja.com/p4
Saia Midi Plissada,M,"R$ 79,90",789123456784,https://loja.com/p5`,
  },
  {
    name: 'Destinatários & Envio',
    data: `Destinatario,Endereco,CEP,Rastreio
Ana Paula Costa,Rua das Flores 120 - Curitiba PR,80010-000,BR100200300SP
Carlos Eduardo Rocha,Av. Brasil 450 - Rio de Janeiro RJ,20040-002,BR100200301SP
Juliana Medeiros,Rua XV de Novembro 88 - Joinville SC,89201-000,BR100200302SP
Rodrigo Santoro,Av. Ipiranga 900 - Porto Alegre RS,90160-090,BR100200303SP`,
  },
  {
    name: 'Organização & Potes',
    data: `Tempero,Descricao,Lote
Pimenta do Reino,MOÍDA NA HORA · PURA,LOTE-01
Orégano Chileno,SELECIONADO · AROMÁTICO,LOTE-02
Curcuma Dourada,100% ORGÂNICA · PURA,LOTE-03
Páprica Defumada,ESPECIAL · IMPORTADA,LOTE-04
Sal Rosa do Himalaia,FINO · MINERAL NATURAL,LOTE-05`,
  },
];

// RFC-4180-compatible single CSV line splitter supporting quoted fields and escaped quotes
function parseCsvLine(line: string, delimiter: string): string[] {
  const fields: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      fields.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  fields.push(current.trim());
  return fields;
}

export const PrintAndExportModal: React.FC<PrintAndExportModalProps> = ({
  isOpen,
  onClose,
  renderedCanvas,
  initialTab,
}) => {
  const { project, dpi } = useLabel();

  // Mode: Single thermal, Batch CSV/Excel/JSON, Print Queue, or A4 Sheet Grid
  const [activeTab, setActiveTab] = useState<'thermal' | 'batch-csv' | 'queue' | 'a4-sheet'>('thermal');

  // Sync initial tab and export DPI when modal opens or context DPI changes
  useEffect(() => {
    if (isOpen && initialTab) {
      setActiveTab(initialTab);
    }
    if (!isOpen) {
      setConfirmClearQueue(false);
    }
  }, [isOpen, initialTab]);

  const [exportDpi, setExportDpi] = useState<number>(dpi || 203);
  useEffect(() => {
    setExportDpi(dpi || 203);
  }, [dpi, isOpen]);

  const [monochrome1Bit, setMonochrome1Bit] = useState<boolean>(false);

  // Number of copies
  const [copiesCount, setCopiesCount] = useState<number>(1);

  // Base preview
  const [previewDataUrl, setPreviewDataUrl] = useState<string>('');
  const [isImageViewerOpen, setIsImageViewerOpen] = useState<boolean>(false);

  // Bluetooth State
  const [isConnectingBt, setIsConnectingBt] = useState<boolean>(false);
  const [btStatus, setBtStatus] = useState<string>('');
  const [btProgress, setBtProgress] = useState<number>(0);
  const [connectedDevice, setConnectedDevice] = useState<BluetoothPrinterDevice | null>(null);

  // A4 Grid settings
  const [a4Cols, setA4Cols] = useState<number>(3);
  const [a4Rows, setA4Rows] = useState<number>(8);

  // Variable Data / File Import (CSV, JSON, Excel) State
  const [csvText, setCsvText] = useState<string>('');
  const [csvHeaders, setCsvHeaders] = useState<string[]>([]);
  const [csvRows, setCsvRows] = useState<Record<string, string>[]>([]);
  const [fieldMappings, setFieldMappings] = useState<Record<string, string>>({});
  const [previewRowIndex, setPreviewRowIndex] = useState<number>(0);
  const [batchPreviewDataUrl, setBatchPreviewDataUrl] = useState<string>('');
  const [isGeneratingBatch, setIsGeneratingBatch] = useState<boolean>(false);

  // Sequential Generator state
  const [bulkMode, setBulkMode] = useState<'file' | 'sequence'>('file');
  const [seqCount, setSeqCount] = useState<number>(15);
  const [seqPrefix, setSeqPrefix] = useState<string>('LOTE-');
  const [seqStart, setSeqStart] = useState<number>(1001);
  const [seqStep, setSeqStep] = useState<number>(1);
  const [seqDigits, setSeqDigits] = useState<number>(4);
  const [seqSuffix, setSeqSuffix] = useState<string>('');

  // Print Queue State
  const [queue, setQueue] = useState<RollQueueItem[]>([]);
  const [confirmClearQueue, setConfirmClearQueue] = useState<boolean>(false);
  const [gapMm, setGapMm] = useState<number>(2); // Spacing between labels for continuous roll
  const [feedTearMm, setFeedTearMm] = useState<number>(8); // Extra feed at job end for cutter/tear bar
  const [queueStripPreviewUrl, setQueueStripPreviewUrl] = useState<string>('');
  const [isRenderingQueueStrip, setIsRenderingQueueStrip] = useState<boolean>(false);

  const printBatchContainerRef = useRef<HTMLDivElement>(null);
  const csvFileInputRef = useRef<HTMLInputElement>(null);
  const wasOpenRef = useRef<boolean>(false);
  const toastTimeoutRef = useRef<number | null>(null);

  // Toast
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimeoutRef.current !== null) {
      window.clearTimeout(toastTimeoutRef.current);
    }
    toastTimeoutRef.current = window.setTimeout(() => {
      setToastMsg(null);
      toastTimeoutRef.current = null;
    }, 3500);
  };

  useEffect(() => {
    return () => {
      if (toastTimeoutRef.current !== null) {
        window.clearTimeout(toastTimeoutRef.current);
      }
    };
  }, []);

  // Initialize queue with current design only on modal open transition if empty
  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      setQueue((prev) =>
        prev.length === 0
          ? [
              {
                id: 'initial-current',
                title: project.name || 'Etiqueta Atual',
                copies: copiesCount || 1,
              },
            ]
          : prev
      );
    }
    wasOpenRef.current = isOpen;
  }, [isOpen, project.name, copiesCount]);

  // Update base preview when canvas or project or export options change
  useEffect(() => {
    if (!isOpen) return;
    let isCurrent = true;
    renderProjectToCanvas(project, exportDpi, undefined, monochrome1Bit).then((canvas) => {
      if (isCurrent) {
        setPreviewDataUrl(canvas.toDataURL('image/png'));
      }
    });
    return () => {
      isCurrent = false;
    };
  }, [isOpen, project, exportDpi, monochrome1Bit, renderedCanvas]);

  // Auto-map columns if names loosely match
  const autoMapColumns = (headers: string[]) => {
    const initialMappings: Record<string, string> = {};
    project.elements.forEach((el) => {
      if (el.type === 'text') {
        const textLower = (el as any).text?.toLowerCase() || '';
        const match = headers.find((h) => {
          const hLower = h.toLowerCase();
          return (
            textLower.includes(hLower) ||
            hLower.includes('nome') ||
            hLower.includes('preco') ||
            hLower.includes('valor') ||
            hLower.includes('texto') ||
            hLower.includes('desc')
          );
        });
        if (match) initialMappings[el.id] = match;
      } else if (el.type === 'barcode') {
        const match = headers.find((h) => {
          const hLower = h.toLowerCase();
          return (
            hLower.includes('bar') ||
            hLower.includes('cod') ||
            hLower.includes('sku') ||
            hLower.includes('ean') ||
            hLower.includes('sequencial')
          );
        });
        if (match) initialMappings[el.id] = match;
      } else if (el.type === 'qrcode') {
        const match = headers.find((h) => {
          const hLower = h.toLowerCase();
          return (
            hLower.includes('qr') ||
            hLower.includes('link') ||
            hLower.includes('url') ||
            hLower.includes('pix') ||
            hLower.includes('sequencial')
          );
        });
        if (match) initialMappings[el.id] = match;
      }
    });
    setFieldMappings(initialMappings);
  };

  // Parse CSV when text changes
  const parseCsv = (text: string) => {
    if (!text.trim()) {
      setCsvHeaders([]);
      setCsvRows([]);
      return;
    }

    const lines = text.trim().split(/\r?\n/);
    if (lines.length < 2) return;

    // Detect delimiter (, or ; or \t)
    const headerLine = lines[0];
    const delimiter = headerLine.includes(';') ? ';' : headerLine.includes('\t') ? '\t' : ',';

    const headers = parseCsvLine(headerLine, delimiter);
    setCsvHeaders(headers);

    const rows: Record<string, string>[] = [];
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      const values = parseCsvLine(line, delimiter);
      const rowObj: Record<string, string> = {};
      headers.forEach((h, idx) => {
        rowObj[h] = values[idx] || '';
      });
      rows.push(rowObj);
    }
    setCsvRows(rows);
    setPreviewRowIndex(0);
    autoMapColumns(headers);
  };

  // Universal File Import Handler: CSV, TSV, TXT, JSON, and Excel (.xlsx, .xls)
  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const lowerName = file.name.toLowerCase();

    try {
      if (lowerName.endsWith('.xlsx') || lowerName.endsWith('.xls')) {
        // Excel Workbook Import via SheetJS
        const buffer = await file.arrayBuffer();
        const workbook = XLSX.read(buffer, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        if (!firstSheetName) {
          showToast('O arquivo Excel não possui planilhas.');
          return;
        }
        const worksheet = workbook.Sheets[firstSheetName];
        const rawJson: Record<string, any>[] = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

        if (rawJson.length === 0) {
          showToast('A planilha Excel está vazia.');
          return;
        }

        const headers = Object.keys(rawJson[0]);
        const stringRows = rawJson.map((r) => {
          const rowObj: Record<string, string> = {};
          headers.forEach((h) => {
            rowObj[h] = String(r[h] ?? '');
          });
          return rowObj;
        });

        setCsvHeaders(headers);
        setCsvRows(stringRows);
        setPreviewRowIndex(0);
        autoMapColumns(headers);
        showToast(`Sucesso: ${stringRows.length} linhas carregadas da planilha Excel (.xlsx)!`);
      } else if (lowerName.endsWith('.json')) {
        // JSON Import
        const text = await file.text();
        const parsed = JSON.parse(text);
        const rawRows = Array.isArray(parsed)
          ? parsed
          : Array.isArray(parsed.data)
          ? parsed.data
          : Array.isArray(parsed.rows)
          ? parsed.rows
          : [parsed];

        if (rawRows.length === 0) {
          showToast('Arquivo JSON vazio.');
          return;
        }

        const headers = Object.keys(rawRows[0]);
        const stringRows = rawRows.map((r: any) => {
          const rowObj: Record<string, string> = {};
          headers.forEach((h) => {
            rowObj[h] = String(r[h] ?? '');
          });
          return rowObj;
        });

        setCsvHeaders(headers);
        setCsvRows(stringRows);
        setPreviewRowIndex(0);
        autoMapColumns(headers);
        showToast(`Sucesso: ${stringRows.length} linhas importadas do arquivo JSON!`);
      } else {
        // CSV / TSV / TXT
        const text = await file.text();
        setCsvText(text);
        parseCsv(text);
        showToast(`Sucesso: Arquivo ${file.name} carregado!`);
      }
    } catch (err: any) {
      console.error('File import error:', err);
      showToast(`Erro ao carregar arquivo: ${err.message || 'formato inválido'}`);
    }
  };

  // Generate Sequential Labels (Numbers & Barcodes)
  const handleGenerateSequence = () => {
    const count = Math.max(1, Math.min(1000, Number(seqCount) || 10));
    const start = Number(seqStart) || 1;
    const step = Number(seqStep) || 1;
    const digits = Math.max(0, Math.min(12, Number(seqDigits) || 0));

    const headers = ['Sequencial', 'CodigoBarras', 'Texto', 'Numero'];
    const newRows: Record<string, string>[] = [];

    for (let i = 0; i < count; i++) {
      const currentNum = start + i * step;
      const formattedNum = digits > 0 ? String(currentNum).padStart(digits, '0') : String(currentNum);
      const fullCode = `${seqPrefix}${formattedNum}${seqSuffix}`;

      newRows.push({
        Sequencial: fullCode,
        CodigoBarras: fullCode,
        Texto: fullCode,
        Numero: String(currentNum),
      });
    }

    setCsvHeaders(headers);
    setCsvRows(newRows);
    setPreviewRowIndex(0);

    // Auto-map sequence directly to barcode, text, and qrcode
    const mappings: Record<string, string> = {};
    project.elements.forEach((el) => {
      if (el.type === 'barcode') mappings[el.id] = 'CodigoBarras';
      if (el.type === 'text') mappings[el.id] = 'Texto';
      if (el.type === 'qrcode') mappings[el.id] = 'Sequencial';
    });
    setFieldMappings(mappings);
    showToast(`Sequência de ${count} etiquetas criada com sucesso!`);
  };

  // Append sequential numbers to existing imported data
  const handleAppendSequenceToExisting = () => {
    if (csvRows.length === 0) {
      showToast('Nenhum dado importado para numerar.');
      return;
    }
    const start = Number(seqStart) || 1;
    const step = Number(seqStep) || 1;
    const digits = Math.max(0, Math.min(12, Number(seqDigits) || 0));

    const updatedRows = csvRows.map((row, idx) => {
      const currentNum = start + idx * step;
      const formattedNum = digits > 0 ? String(currentNum).padStart(digits, '0') : String(currentNum);
      const fullCode = `${seqPrefix}${formattedNum}${seqSuffix}`;
      return {
        ...row,
        Sequencial: fullCode,
      };
    });

    const headers = csvHeaders.includes('Sequencial') ? csvHeaders : [...csvHeaders, 'Sequencial'];
    setCsvHeaders(headers);
    setCsvRows(updatedRows);
    showToast(`Coluna "Sequencial" adicionada às ${csvRows.length} linhas!`);
  };

  // Re-generate batch preview when preview row or mappings change
  useEffect(() => {
    if (csvRows.length === 0 || !csvRows[previewRowIndex]) {
      setBatchPreviewDataUrl(previewDataUrl);
      return;
    }

    let isCurrent = true;
    const row = csvRows[previewRowIndex];
    const overrides = new Map<string, string>();

    Object.entries(fieldMappings).forEach(([elementId, colHeader]) => {
      if (colHeader && row[colHeader] !== undefined) {
        overrides.set(elementId, row[colHeader]);
      }
    });

    renderProjectToCanvas(project, 203, overrides, monochrome1Bit, row).then((canvas) => {
      if (isCurrent) {
        setBatchPreviewDataUrl(canvas.toDataURL('image/png'));
      }
    });

    return () => {
      isCurrent = false;
    };
  }, [csvRows, previewRowIndex, fieldMappings, project, monochrome1Bit, previewDataUrl]);

  // Update Continuous Roll Strip Preview when Queue or Gap changes
  useEffect(() => {
    if (activeTab !== 'queue') return;
    if (queue.length === 0) {
      setQueueStripPreviewUrl('');
      setIsRenderingQueueStrip(false);
      return;
    }
    let isCurrent = true;
    setIsRenderingQueueStrip(true);

    renderContinuousRollStrip({
      project,
      items: queue,
      gapMm,
      feedTearMm,
      dpi: 150, // fast preview DPI
      monochrome1Bit,
      showCutLines: true,
    })
      .then((stripCanvas) => {
        if (isCurrent) {
          setQueueStripPreviewUrl(stripCanvas.toDataURL('image/png'));
        }
      })
      .catch((err) => {
        console.error('Failed to render continuous roll strip preview:', err);
      })
      .finally(() => {
        if (isCurrent) setIsRenderingQueueStrip(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [activeTab, queue, gapMm, feedTearMm, project, monochrome1Bit]);

  // Bridge: Add all bulk generated items to the Print Queue
  const handleAddBatchToQueue = () => {
    if (csvRows.length === 0) {
      showToast('Nenhum dado variável gerado para enfileirar.');
      return;
    }

    const newQueueItems: RollQueueItem[] = csvRows.map((row, idx) => {
      const overrides = new Map<string, string>();
      Object.entries(fieldMappings).forEach(([elId, col]) => {
        if (col && row[col] !== undefined) overrides.set(elId, row[col]);
      });

      const firstVal = Object.values(row)[0] || `Etiqueta #${idx + 1}`;
      return {
        id: `batch-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 6)}`,
        title: `${firstVal} (${idx + 1}/${csvRows.length})`,
        copies: 1,
        fieldValues: row,
        overrides,
      };
    });

    setQueue((prev) => [...prev, ...newQueueItems]);
    setActiveTab('queue');
    showToast(`${newQueueItems.length} etiquetas adicionadas à Fila de Impressão!`);
  };

  // Add single current design to queue
  const handleAddCurrentToQueue = () => {
    const newItem: RollQueueItem = {
      id: `manual-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      title: `${project.name || 'Etiqueta'} (${queue.length + 1})`,
      copies: copiesCount || 1,
    };
    setQueue((prev) => [...prev, newItem]);
    showToast('Etiqueta adicionada à Fila de Impressão!');
  };

  // Queue item manipulation
  const handleUpdateQueueCopies = (id: string, delta: number) => {
    setQueue((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, copies: Math.max(1, Math.min(999, (item.copies || 1) + delta)) } : item
      )
    );
  };

  const handleMoveQueueItem = (index: number, direction: 'up' | 'down') => {
    setQueue((prev) => {
      const next = [...prev];
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= next.length) return prev;
      const temp = next[index];
      next[index] = next[targetIndex];
      next[targetIndex] = temp;
      return next;
    });
  };

  const handleDuplicateQueueItem = (index: number) => {
    setQueue((prev) => {
      const next = [...prev];
      const item = next[index];
      const copy: RollQueueItem = {
        ...item,
        id: `${item.id}-copy-${Date.now()}`,
        title: `${item.title} (Cópia)`,
      };
      next.splice(index + 1, 0, copy);
      return next;
    });
  };

  const handleRemoveQueueItem = (id: string) => {
    setQueue((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearQueue = () => {
    if (!confirmClearQueue) {
      setConfirmClearQueue(true);
      return;
    }
    setQueue([]);
    setConfirmClearQueue(false);
    showToast('Fila de impressão limpa.');
  };

  // Total copies across queue
  const totalQueueCopies = useMemo(() => {
    return queue.reduce((sum, item) => sum + Math.max(1, item.copies || 1), 0);
  }, [queue]);

  if (!isOpen) return null;

  // Single, Batch, and Print Queue Bluetooth Print
  const handleBluetoothPrint = async () => {
    setIsConnectingBt(true);
    setBtStatus('Procurando impressora Bluetooth (BLE)...');
    setBtProgress(10);

    try {
      let printer = connectedDevice;
      if (!printer || !printer.device.gatt?.connected) {
        printer = await requestBluetoothPrinter();
        setConnectedDevice(printer);
      }

      if (activeTab === 'queue' && queue.length > 0) {
        // Print Queue execution with inter-label gap spacing
        let printedCount = 0;
        const total = totalQueueCopies;

        for (let i = 0; i < queue.length; i++) {
          const item = queue[i];
          const copies = Math.max(1, item.copies || 1);

          for (let c = 0; c < copies; c++) {
            printedCount++;
            setBtStatus(`Imprimindo da fila: ${item.title} (${printedCount}/${total})...`);
            setBtProgress(Math.round((printedCount / total) * 90));

            const canvas = await renderProjectToCanvas(
              project,
              exportDpi,
              item.overrides,
              monochrome1Bit,
              item.fieldValues
            );

            await printCanvasViaBluetooth(printer, canvas);

            // Send hardware paper feed for gap between labels on continuous roll
            if (gapMm > 0) {
              await sendFeedGapToPrinter(printer, gapMm);
            }

            await new Promise((r) => setTimeout(r, 150));
          }
        }

        // Final tear-off feed
        if (feedTearMm > 0) {
          setBtStatus('Avançando papel para corte/destaque...');
          await sendTearOffFeed(printer, feedTearMm);
        }

        setBtProgress(100);
        setBtStatus(`Fila de ${total} etiquetas impressa com sucesso!`);
        showToast(`Fila de impressão concluída: ${total} etiquetas emitidas!`);
      } else if (activeTab === 'batch-csv' && csvRows.length > 0) {
        // Variable data batch loop
        const total = csvRows.length;
        for (let i = 0; i < total; i++) {
          const row = csvRows[i];
          setBtStatus(`Imprimindo etiqueta variável ${i + 1} de ${total}...`);
          setBtProgress(Math.round(((i + 1) / total) * 90));

          const overrides = new Map<string, string>();
          Object.entries(fieldMappings).forEach(([elId, col]) => {
            if (col && row[col] !== undefined) overrides.set(elId, row[col]);
          });

          const canvas = await renderProjectToCanvas(project, exportDpi, overrides, monochrome1Bit, row);
          await printCanvasViaBluetooth(printer, canvas);

          if (gapMm > 0) {
            await sendFeedGapToPrinter(printer, gapMm);
          }

          await new Promise((r) => setTimeout(r, 150));
        }

        if (feedTearMm > 0) {
          await sendTearOffFeed(printer, feedTearMm);
        }

        setBtProgress(100);
        setBtStatus(`Lote de ${total} etiquetas impresso com sucesso!`);
        showToast(`Lote completo de ${total} etiquetas impresso!`);
      } else {
        // Static copies loop
        const count = Math.max(1, copiesCount);
        const canvas = await renderProjectToCanvas(project, exportDpi, undefined, monochrome1Bit);

        for (let i = 0; i < count; i++) {
          setBtStatus(`Imprimindo cópia ${i + 1} de ${count}...`);
          setBtProgress(Math.round(((i + 1) / count) * 90));
          await printCanvasViaBluetooth(printer, canvas);

          if (i < count - 1 && gapMm > 0) {
            await sendFeedGapToPrinter(printer, gapMm);
          }
          await new Promise((r) => setTimeout(r, 150));
        }

        if (feedTearMm > 0) {
          await sendTearOffFeed(printer, feedTearMm);
        }

        setBtProgress(100);
        setBtStatus(`Impressão de ${count} cópia(s) concluída!`);
        showToast('Impressão concluída com sucesso!');
      }
    } catch (err: any) {
      console.error('Bluetooth error:', err);
      if (connectedDevice && !connectedDevice.device.gatt?.connected) {
        setConnectedDevice(null);
      }
      setBtStatus(`Erro: ${err.message || 'Falha ao conectar'}`);
      showToast('Falha na conexão Bluetooth.');
    } finally {
      setIsConnectingBt(false);
    }
  };

  // Download continuous roll strip as a single vertical PNG
  const handleDownloadRollStripPng = async () => {
    if (queue.length === 0) {
      showToast('Fila vazia.');
      return;
    }
    try {
      showToast('Renderizando tira contínua do rolo...');
      const stripCanvas = await renderContinuousRollStrip({
        project,
        items: queue,
        gapMm,
        feedTearMm,
        dpi: exportDpi,
        monochrome1Bit,
        showCutLines: true,
      });

      downloadCanvasAsPng(stripCanvas, `rolo_continuo_${queue.length}_etiquetas_${gapMm}mm_gap.png`);
      showToast('Tira contínua do rolo baixada com sucesso!');
    } catch (err) {
      console.error('Failed to download roll strip:', err);
      showToast('Erro ao baixar tira contínua.');
    }
  };

  // Download single image (always clean without grid dots, guides or editor handles)
  const handleDownloadSinglePng = async () => {
    try {
      showToast('Gerando PNG limpo sem marcas de grade...');
      const canvas = await renderProjectToCanvas(project, exportDpi, undefined, monochrome1Bit);
      const safeName = project.name.trim().replace(/[^a-zA-Z0-9_\-]/g, '_') || 'etiqueta';
      await downloadCanvasAsPng(canvas, `${safeName}.png`);
      showToast('Etiqueta PNG limpa (sem bolinhas da grade) baixada com sucesso!');
    } catch (err) {
      console.error('Failed to download PNG:', err);
      showToast('Erro ao baixar PNG.');
    }
  };

  const handleDownloadSingleJpg = async () => {
    try {
      showToast('Gerando JPG limpo sem marcas de grade...');
      const canvas = await renderProjectToCanvas(project, exportDpi, undefined, monochrome1Bit);
      const safeName = project.name.trim().replace(/[^a-zA-Z0-9_\-]/g, '_') || 'etiqueta';
      await downloadCanvasAsJpg(canvas, `${safeName}.jpg`, 0.95);
      showToast('Etiqueta JPG limpa (sem bolinhas da grade) baixada com sucesso!');
    } catch (err) {
      console.error('Failed to download JPG:', err);
      showToast('Erro ao baixar JPG.');
    }
  };

  // Download ZIP of all queue labels
  const handleDownloadQueueZip = async () => {
    if (queue.length === 0) {
      showToast('Fila vazia.');
      return;
    }

    setIsGeneratingBatch(true);
    showToast('Gerando arquivos individuais da fila...');

    try {
      const zip = new JSZip();
      const folder = zip.folder('fila_impressao');

      let itemIndex = 1;
      for (let i = 0; i < queue.length; i++) {
        const item = queue[i];
        const copies = Math.max(1, item.copies || 1);
        const canvas = await renderProjectToCanvas(
          project,
          exportDpi,
          item.overrides,
          monochrome1Bit,
          item.fieldValues
        );
        const dataUrl = canvas.toDataURL('image/png');
        const base64Data = dataUrl.replace(/^data:image\/png;base64,/, '');

        for (let c = 0; c < copies; c++) {
          const cleanName = item.title.replace(/[^a-zA-Z0-9_\-]/g, '_');
          const filename = `${String(itemIndex).padStart(3, '0')}_${cleanName}${copies > 1 ? `_copia_${c + 1}` : ''}.png`;
          folder?.file(filename, base64Data, { base64: true });
          itemIndex++;
        }
      }

      const content = await zip.generateAsync({ type: 'blob' });
      downloadBlobFile(content, `fila_impressao_${totalQueueCopies}_etiquetas.zip`);
      showToast(`Arquivo ZIP com ${totalQueueCopies} etiquetas baixado!`);
    } catch (err) {
      console.error('ZIP generation error:', err);
      showToast('Erro ao criar arquivo ZIP.');
    } finally {
      setIsGeneratingBatch(false);
    }
  };

  // Download ZIP of all CSV batch labels
  const handleDownloadBatchZip = async () => {
    if (csvRows.length === 0) {
      showToast('Nenhum dado importado.');
      return;
    }

    setIsGeneratingBatch(true);
    showToast(`Gerando ${csvRows.length} etiquetas em alta resolução...`);

    try {
      const zip = new JSZip();
      const folder = zip.folder('etiquetas');

      for (let i = 0; i < csvRows.length; i++) {
        const row = csvRows[i];
        const overrides = new Map<string, string>();
        Object.entries(fieldMappings).forEach(([elId, col]) => {
          if (col && row[col] !== undefined) overrides.set(elId, row[col]);
        });

        const canvas = await renderProjectToCanvas(project, exportDpi, overrides, monochrome1Bit, row);
        const dataUrl = canvas.toDataURL('image/png');
        const base64Data = dataUrl.replace(/^data:image\/png;base64,/, '');

        const firstColVal = Object.values(row)[0] || `item_${i + 1}`;
        const cleanName = String(firstColVal).replace(/[^a-zA-Z0-9_\-]/g, '_').substring(0, 20);
        const filename = `${String(i + 1).padStart(3, '0')}_${cleanName}.png`;

        folder?.file(filename, base64Data, { base64: true });
      }

      const content = await zip.generateAsync({ type: 'blob' });
      downloadBlobFile(content, `lote_etiquetas_${csvRows.length}_unidades.zip`);
      showToast(`Arquivo ZIP com ${csvRows.length} etiquetas baixado com sucesso!`);
    } catch (err) {
      console.error('ZIP generation error:', err);
      showToast('Erro ao criar arquivo ZIP.');
    } finally {
      setIsGeneratingBatch(false);
    }
  };

  // Copy Image to Clipboard (clean high-res render without grid dots)
  const handleCopyToClipboard = async () => {
    try {
      const canvas = await renderProjectToCanvas(project, exportDpi, undefined, monochrome1Bit);
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/png')
      );
      if (!blob) {
        throw new Error('Falha ao gerar imagem para área de transferência.');
      }
      await navigator.clipboard.write([
        new ClipboardItem({
          'image/png': blob,
        }),
      ]);
      showToast('Imagem limpa (sem grade de pontos) copiada para a Área de Transferência!');
    } catch (err) {
      console.error('Clipboard copy failed:', err);
      showToast('Falha ao copiar. Baixe o arquivo PNG diretamente.');
    }
  };

  // Standard Browser Print
  const handleBrowserPrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/60 dark:bg-black/75 backdrop-blur-xs">
      <div className="relative w-full max-w-4xl bg-white dark:bg-neutral-900 rounded-xl shadow-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden flex flex-col max-h-[94vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <h3 className="text-sm sm:text-base font-semibold text-neutral-900 dark:text-neutral-100">
              Imprimir & Gerador em Lote
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Imprima via Bluetooth, gere lotes sequenciais de CSV/Excel/JSON e gerencie sua fila de rolos contínuos
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex items-center px-3 sm:px-6 pt-2.5 pb-2 border-b border-neutral-100 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-950/50 gap-1.5 overflow-x-auto text-xs">
          <button
            onClick={() => setActiveTab('thermal')}
            className={`px-3 py-1.5 font-medium rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'thermal'
                ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800'
            }`}
          >
            <Bluetooth className="w-3.5 h-3.5" />
            Etiqueta Simples & Cópias
          </button>

          <button
            onClick={() => setActiveTab('batch-csv')}
            className={`px-3 py-1.5 font-medium rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'batch-csv'
                ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800'
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Gerador em Lote (CSV / Excel / JSON)
          </button>

          <button
            onClick={() => setActiveTab('queue')}
            className={`px-3 py-1.5 font-medium rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer relative ${
              activeTab === 'queue'
                ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800'
            }`}
          >
            <ListOrdered className="w-3.5 h-3.5" />
            <span>Fila de Impressão ({queue.length})</span>
            {totalQueueCopies > 0 && (
              <span
                className={`ml-1 text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                  activeTab === 'queue'
                    ? 'bg-neutral-700 dark:bg-neutral-300 text-white dark:text-neutral-900'
                    : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200'
                }`}
              >
                {totalQueueCopies}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('a4-sheet')}
            className={`px-3 py-1.5 font-medium rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'a4-sheet'
                ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            Grade em Folha A4 Comum
          </button>
        </div>

        {/* Toast Alert */}
        {toastMsg && (
          <div className="px-6 py-2 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 text-xs font-medium border-b border-emerald-100 dark:border-emerald-900/60 flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* Content Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1">
          {/* TAB 1: Single Label Thermal Printing & Export */}
          {activeTab === 'thermal' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column: Live Preview & Image Actions */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                    Prévia de Saída ({project.widthMm} × {project.heightMm} mm)
                  </span>
                  <button
                    onClick={() => setIsImageViewerOpen(true)}
                    className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium cursor-pointer"
                  >
                    Visualizar em Alta Resolução
                  </button>
                </div>

                <div className="relative border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-950 rounded-xl p-4 flex items-center justify-center min-h-[220px] max-h-[280px] overflow-hidden">
                  {previewDataUrl ? (
                    <img
                      src={previewDataUrl}
                      alt="Prévia de Impressão"
                      className="max-h-[220px] max-w-full object-contain shadow-md rounded bg-white"
                      style={{ imageRendering: 'pixelated' }}
                    />
                  ) : (
                    <span className="text-xs text-neutral-400 dark:text-neutral-500">Carregando prévia...</span>
                  )}
                </div>

                {/* Copies Counter & Add to Queue */}
                <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-neutral-50 dark:bg-neutral-950/60 rounded-xl border border-neutral-200 dark:border-neutral-800">
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300">Número de Cópias:</label>
                    <div className="flex items-center border border-neutral-300 dark:border-neutral-700 rounded-lg bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 overflow-hidden">
                      <button
                        onClick={() => setCopiesCount((c) => Math.max(1, c - 1))}
                        className="px-2.5 py-1 text-xs hover:bg-neutral-100 dark:hover:bg-neutral-700 font-bold cursor-pointer"
                      >
                        -
                      </button>
                      <span className="px-3 py-1 text-xs font-mono font-semibold">{copiesCount}</span>
                      <button
                        onClick={() => setCopiesCount((c) => c + 1)}
                        className="px-2.5 py-1 text-xs hover:bg-neutral-100 dark:hover:bg-neutral-700 font-bold cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={handleAddCurrentToQueue}
                    className="px-3 py-1.5 text-xs font-semibold text-neutral-800 dark:text-neutral-200 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 hover:border-neutral-900 dark:hover:border-neutral-400 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Adicionar à Fila</span>
                  </button>
                </div>
              </div>

              {/* Right Column: Print & Direct Export */}
              <div className="space-y-4">
                {/* Bluetooth Thermal Print Card */}
                <div className="p-4 bg-neutral-900 dark:bg-neutral-950 border border-neutral-800 text-white rounded-xl shadow-md space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Bluetooth className="w-4 h-4 text-blue-400" />
                      <span className="font-semibold text-xs text-white">Impressora Bluetooth Mini</span>
                    </div>
                    <span className="text-[10px] font-mono text-neutral-400">BLE 203 DPI</span>
                  </div>

                  <p className="text-[11px] text-neutral-300">
                    Envia os comandos ESC/POS raster diretamente para impressoras térmicas portáteis (58mm, 80mm, Cat Printer, Peripage, Phomemo).
                  </p>

                  {btStatus && (
                    <div className="p-2 bg-neutral-800 rounded-lg text-[11px] font-mono text-amber-300 flex items-center gap-2">
                      {isConnectingBt && <RefreshCw className="w-3 h-3 animate-spin shrink-0" />}
                      <span>{btStatus}</span>
                    </div>
                  )}

                  <button
                    onClick={handleBluetoothPrint}
                    disabled={isConnectingBt}
                    className="w-full py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    {isConnectingBt ? 'Conectando & Imprimindo...' : `Imprimir ${copiesCount} Cópia(s) via Bluetooth`}
                  </button>
                </div>

                {/* Direct Image Download */}
                <div className="p-4 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-800/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 block">
                      Exportação Direta de Arquivo
                    </span>
                    <span className="text-[10px] text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-900/60 px-2 py-0.5 rounded font-medium">
                      Alta Definição · Sem Grade
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={handleDownloadSinglePng}
                      className="py-2 px-3 rounded-lg border border-neutral-300 dark:border-neutral-700 hover:border-neutral-900 dark:hover:border-neutral-400 bg-white dark:bg-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      title="Baixar imagem PNG de alta qualidade sem pontos ou bolinhas de grade"
                    >
                      <Download className="w-3.5 h-3.5 text-neutral-600 dark:text-neutral-400" />
                      Baixar PNG (Limpo)
                    </button>
                    <button
                      onClick={handleDownloadSingleJpg}
                      className="py-2 px-3 rounded-lg border border-neutral-300 dark:border-neutral-700 hover:border-neutral-900 dark:hover:border-neutral-400 bg-white dark:bg-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      title="Baixar imagem JPEG de alta qualidade sem pontos ou bolinhas de grade"
                    >
                      <Download className="w-3.5 h-3.5 text-neutral-600 dark:text-neutral-400" />
                      Baixar JPG (Limpo)
                    </button>
                  </div>

                  <button
                    onClick={handleCopyToClipboard}
                    className="w-full py-2 px-3 rounded-lg bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    title="Copiar imagem limpa para a área de transferência"
                  >
                    <Copy className="w-3.5 h-3.5 text-neutral-700 dark:text-neutral-300" />
                    Copiar Imagem Limpa
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Bulk Generator (CSV / Excel / JSON & Sequential Numbers/Barcodes) */}
          {activeTab === 'batch-csv' && (
            <div className="space-y-6">
              {/* Sub-modes: File Import vs. Sequential Generator */}
              <div className="flex items-center gap-2 border-b border-neutral-200 dark:border-neutral-800 pb-2">
                <button
                  onClick={() => setBulkMode('file')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
                    bulkMode === 'file'
                      ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900'
                      : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-neutral-100'
                  }`}
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Importar Planilha (CSV / Excel / JSON)</span>
                </button>

                <button
                  onClick={() => setBulkMode('sequence')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
                    bulkMode === 'sequence'
                      ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900'
                      : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-neutral-100'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Gerador Sequencial Automático</span>
                </button>
              </div>

              {/* MODE 1: File Import (Excel .xlsx, JSON, CSV) */}
              {bulkMode === 'file' && (
                <div className="p-4 bg-neutral-50 dark:bg-neutral-950/60 border border-neutral-200 dark:border-neutral-800 rounded-xl space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h4 className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 flex items-center gap-1.5">
                        <FileSpreadsheet className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        Importação de Planilha ou Dados em Lote
                      </h4>
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                        Aceita arquivos <strong>.xlsx, .xls (Excel)</strong>, <strong>.json</strong> ou <strong>.csv</strong> com detecção automática de colunas
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => csvFileInputRef.current?.click()}
                        className="px-3.5 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
                      >
                        <Upload className="w-4 h-4" />
                        Carregar Excel / JSON / CSV
                      </button>
                      <input
                        ref={csvFileInputRef}
                        type="file"
                        accept=".xlsx,.xls,.json,.csv,.tsv,.txt"
                        onChange={handleFileImport}
                        className="hidden"
                      />
                    </div>
                  </div>

                  {/* Sample Presets */}
                  <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                    <span className="text-neutral-500 dark:text-neutral-400 text-[11px]">Exemplos prontos para testar:</span>
                    {SAMPLE_CSV_PRESETS.map((sample) => (
                      <button
                        key={sample.name}
                        onClick={() => {
                          setCsvText(sample.data);
                          parseCsv(sample.data);
                        }}
                        className="px-2.5 py-1 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 hover:border-neutral-400 dark:hover:border-neutral-500 rounded-md text-[11px] font-medium text-neutral-700 dark:text-neutral-200 cursor-pointer"
                      >
                        {sample.name}
                      </button>
                    ))}
                  </div>

                  {/* CSV text editor fallback */}
                  <div>
                    <textarea
                      rows={2}
                      value={csvText}
                      onChange={(e) => {
                        setCsvText(e.target.value);
                        parseCsv(e.target.value);
                      }}
                      placeholder="Ou cole seu texto CSV / JSON aqui (ex: Nome,Preco,CodigoBarras)"
                      className="w-full p-2.5 text-xs font-mono border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 rounded-lg focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-neutral-400"
                    />
                  </div>
                </div>
              )}

              {/* MODE 2: Sequential Number & Barcode Generator */}
              {bulkMode === 'sequence' && (
                <div className="p-4 bg-amber-50/60 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-900/60 rounded-xl space-y-4">
                  <div>
                    <h4 className="text-xs font-bold text-amber-950 dark:text-amber-200 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                      Gerador Sequencial de Lotes (Números, Códigos de Barras e QR Codes)
                    </h4>
                    <p className="text-[11px] text-amber-800 dark:text-amber-300/80">
                      Gere automaticamente dezenas ou centenas de etiquetas numeradas sequencialmente sem precisar de arquivo externo.
                    </p>
                  </div>

                  {/* Sequence Configuration Fields */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                        Quantidade
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={1000}
                        value={seqCount}
                        onChange={(e) => setSeqCount(Math.max(1, Number(e.target.value) || 1))}
                        className="w-full px-2.5 py-1.5 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 border border-neutral-300 dark:border-neutral-700 rounded-lg text-xs font-mono text-center font-bold"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                        Prefixo
                      </label>
                      <input
                        type="text"
                        value={seqPrefix}
                        onChange={(e) => setSeqPrefix(e.target.value)}
                        placeholder="ex: LOTE-"
                        className="w-full px-2.5 py-1.5 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 border border-neutral-300 dark:border-neutral-700 rounded-lg text-xs font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                        Número Inicial
                      </label>
                      <input
                        type="number"
                        value={seqStart}
                        onChange={(e) => setSeqStart(Number(e.target.value) || 1)}
                        className="w-full px-2.5 py-1.5 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 border border-neutral-300 dark:border-neutral-700 rounded-lg text-xs font-mono text-center"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                        Passo (+N)
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={seqStep}
                        onChange={(e) => setSeqStep(Math.max(1, Number(e.target.value) || 1))}
                        className="w-full px-2.5 py-1.5 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 border border-neutral-300 dark:border-neutral-700 rounded-lg text-xs font-mono text-center"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                        Dígitos (000X)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={10}
                        value={seqDigits}
                        onChange={(e) => setSeqDigits(Math.max(0, Number(e.target.value) || 0))}
                        className="w-full px-2.5 py-1.5 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 border border-neutral-300 dark:border-neutral-700 rounded-lg text-xs font-mono text-center"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                        Sufixo
                      </label>
                      <input
                        type="text"
                        value={seqSuffix}
                        onChange={(e) => setSeqSuffix(e.target.value)}
                        placeholder="ex: -BR"
                        className="w-full px-2.5 py-1.5 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 border border-neutral-300 dark:border-neutral-700 rounded-lg text-xs font-mono"
                      />
                    </div>
                  </div>

                  {/* Sample Preview of Generated String */}
                  <div className="p-2.5 bg-white dark:bg-neutral-900 rounded-lg border border-amber-200 dark:border-amber-900/60 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-neutral-600 dark:text-neutral-400">Exemplo da sequência gerada:</span>
                    <span className="font-mono font-bold text-neutral-900 dark:text-amber-200 bg-amber-100/70 dark:bg-amber-950/70 px-2.5 py-0.5 rounded">
                      {seqPrefix}
                      {seqDigits > 0 ? String(seqStart).padStart(seqDigits, '0') : seqStart}
                      {seqSuffix}
                      {' → '}
                      {seqPrefix}
                      {seqDigits > 0
                        ? String(seqStart + (seqCount - 1) * seqStep).padStart(seqDigits, '0')
                        : seqStart + (seqCount - 1) * seqStep}
                      {seqSuffix}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      onClick={handleGenerateSequence}
                      className="px-4 py-2 bg-neutral-900 dark:bg-neutral-100 hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 text-xs font-semibold rounded-lg flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-400 dark:text-amber-600" />
                      <span>Gerar Lote Sequencial ({seqCount} etiquetas)</span>
                    </button>

                    {csvRows.length > 0 && (
                      <button
                        onClick={handleAppendSequenceToExisting}
                        className="px-3.5 py-2 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 hover:border-neutral-900 dark:hover:border-neutral-400 text-neutral-800 dark:text-neutral-200 text-xs font-medium rounded-lg transition-colors cursor-pointer"
                      >
                        Adicionar aos Dados Importados Atuais
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Data Rows Loaded: Mapping & Batch Preview Carousel */}
              {csvRows.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Left: Column to Element Mapping */}
                  <div className="border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-800/40 rounded-xl p-4 space-y-4">
                    <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800 pb-2">
                      <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                        Mapeamento de Campos ({csvRows.length} itens)
                      </span>
                      <span className="text-[11px] text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded font-mono">
                        {csvHeaders.length} campos
                      </span>
                    </div>

                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400 leading-relaxed">
                      Associe quais dados substituem cada texto, código de barras ou QR Code do design:
                    </p>

                    <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                      {project.elements
                        .filter((el) => el.type === 'text' || el.type === 'barcode' || el.type === 'qrcode')
                        .map((el) => {
                          const currentMapping = fieldMappings[el.id] || '';
                          const labelTitle =
                            el.type === 'text'
                              ? `Texto: "${(el as any).text.substring(0, 16)}..."`
                              : el.type === 'barcode'
                              ? `Código de Barras (${(el as any).format})`
                              : `QR Code`;

                          return (
                            <div
                              key={el.id}
                              className="p-2.5 rounded-lg border border-neutral-100 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/70 flex items-center justify-between gap-3 text-xs"
                            >
                              <span className="font-medium text-neutral-800 dark:text-neutral-200 truncate max-w-[150px]">
                                {labelTitle}
                              </span>

                              <select
                                value={currentMapping}
                                onChange={(e) =>
                                  setFieldMappings((prev) => ({
                                    ...prev,
                                    [el.id]: e.target.value,
                                  }))
                                }
                                className="px-2 py-1 border border-neutral-300 dark:border-neutral-700 rounded bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 font-mono text-[11px] focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-neutral-400"
                              >
                                <option value="">(Não alterar)</option>
                                {csvHeaders.map((col) => (
                                  <option key={col} value={col}>
                                    Campo: {col}
                                  </option>
                                ))}
                              </select>
                            </div>
                          );
                        })}
                    </div>
                  </div>

                  {/* Right: Batch Live Preview & Queue Bridge */}
                  <div className="border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-800/40 rounded-xl p-4 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800 pb-2">
                        <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                          Prévia do Lote em Tempo Real
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => setPreviewRowIndex((i) => Math.max(0, i - 1))}
                            disabled={previewRowIndex <= 0}
                            className="p-1 rounded border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 disabled:opacity-30 hover:bg-neutral-50 dark:hover:bg-neutral-800 cursor-pointer"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs font-mono font-medium text-neutral-700 dark:text-neutral-300 min-w-[70px] text-center">
                            {previewRowIndex + 1} de {csvRows.length}
                          </span>
                          <button
                            onClick={() => setPreviewRowIndex((i) => Math.min(csvRows.length - 1, i + 1))}
                            disabled={previewRowIndex >= csvRows.length - 1}
                            className="p-1 rounded border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 disabled:opacity-30 hover:bg-neutral-50 dark:hover:bg-neutral-800 cursor-pointer"
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Canvas Image Preview */}
                      <div className="h-44 w-full bg-neutral-100 dark:bg-neutral-950 rounded-lg border border-neutral-200 dark:border-neutral-800 p-3 flex items-center justify-center mt-3 overflow-hidden">
                        {batchPreviewDataUrl ? (
                          <img
                            src={batchPreviewDataUrl}
                            alt="Preview Row"
                            className="max-h-full max-w-full object-contain bg-white rounded"
                            style={{ imageRendering: 'pixelated' }}
                          />
                        ) : (
                          <span className="text-xs text-neutral-400 dark:text-neutral-500">Gerando prévia...</span>
                        )}
                      </div>

                      {/* Current row values summary */}
                      <div className="mt-2 p-2 bg-neutral-50 dark:bg-neutral-900 rounded border border-neutral-100 dark:border-neutral-800 text-[10px] font-mono text-neutral-600 dark:text-neutral-400 line-clamp-1">
                        {Object.entries(csvRows[previewRowIndex] || {})
                          .map(([k, v]) => `${k}: ${v}`)
                          .join(' | ')}
                      </div>
                    </div>

                    {/* Batch Actions & Send to Queue */}
                    <div className="space-y-2 pt-2 border-t border-neutral-100 dark:border-neutral-800">
                      <button
                        onClick={handleAddBatchToQueue}
                        className="w-full py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        <ListOrdered className="w-4 h-4" />
                        <span>Adicionar Lote ({csvRows.length} etiquetas) à Fila de Impressão</span>
                      </button>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={handleBluetoothPrint}
                          disabled={isConnectingBt}
                          className="py-2 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          Imprimir Direto
                        </button>

                        <button
                          onClick={handleDownloadBatchZip}
                          disabled={isGeneratingBatch}
                          className="py-2 px-3 rounded-lg border border-neutral-300 dark:border-neutral-700 hover:border-neutral-900 dark:hover:border-neutral-400 bg-white dark:bg-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Archive className="w-3.5 h-3.5 text-neutral-600 dark:text-neutral-400" />
                          {isGeneratingBatch ? 'Compactando...' : 'Baixar ZIP'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Print Queue (Fila de Impressão & Rolo Contínuo) */}
          {activeTab === 'queue' && (
            <div className="space-y-6">
              {/* Queue Controls & Continuous Spacing Bar */}
              <div className="p-4 bg-neutral-50 dark:bg-neutral-950/60 border border-neutral-200 dark:border-neutral-800 rounded-xl space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="text-xs font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-1.5">
                      <ListOrdered className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      Gerenciador da Fila de Impressão Contínua
                    </h4>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                      Organize a ordem, defina cópias individuais e ajuste o espaçamento milimétrico (gap) entre as etiquetas do rolo térmico
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleAddCurrentToQueue}
                      className="px-3 py-1.5 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 hover:border-neutral-900 dark:hover:border-neutral-400 text-neutral-800 dark:text-neutral-200 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Adicionar Design Atual
                    </button>

                    {queue.length > 0 && (
                      <button
                        onClick={handleClearQueue}
                        onMouseLeave={() => setConfirmClearQueue(false)}
                        className={`px-3 py-1.5 text-xs rounded-lg transition-colors cursor-pointer ${
                          confirmClearQueue
                            ? 'bg-red-600 text-white font-semibold hover:bg-red-700'
                            : 'text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/50'
                        }`}
                      >
                        {confirmClearQueue ? 'Confirmar Limpar?' : 'Limpar Fila'}
                      </button>
                    )}
                  </div>
                </div>

                {/* Spacing & Gap Adjustment Settings for Continuous Rolls */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 pt-2 border-t border-neutral-200 dark:border-neutral-800 text-xs">
                  {/* Gap between labels */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="font-semibold text-neutral-700 dark:text-neutral-300 flex items-center gap-1">
                        <Scissors className="w-3.5 h-3.5 text-neutral-500 dark:text-neutral-400" />
                        Espaçamento / Gap entre Etiquetas:
                      </label>
                      <span className="font-mono font-bold text-neutral-900 dark:text-neutral-100 bg-white dark:bg-neutral-800 px-2 py-0.5 rounded border border-neutral-200 dark:border-neutral-700">
                        {gapMm} mm
                      </span>
                    </div>

                    <input
                      type="range"
                      min={0}
                      max={20}
                      step={0.5}
                      value={gapMm}
                      onChange={(e) => setGapMm(Number(e.target.value))}
                      className="w-full accent-neutral-900 dark:accent-neutral-100 cursor-pointer"
                    />

                    <div className="flex items-center gap-1 text-[10px] text-neutral-500 dark:text-neutral-400">
                      {[0, 2, 3, 5, 8].map((g) => (
                        <button
                          key={g}
                          onClick={() => setGapMm(g)}
                          className={`px-1.5 py-0.5 rounded border cursor-pointer ${
                            gapMm === g
                              ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 border-neutral-900 dark:border-neutral-100 font-bold'
                              : 'bg-white dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-700'
                          }`}
                        >
                          {g === 0 ? '0mm (Contínuo)' : `${g}mm`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Feed Tear-Off margin at end */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="font-semibold text-neutral-700 dark:text-neutral-300">Avanço Final de Corte (Tear-off):</label>
                      <span className="font-mono font-bold text-neutral-900 dark:text-neutral-100 bg-white dark:bg-neutral-800 px-2 py-0.5 rounded border border-neutral-200 dark:border-neutral-700">
                        {feedTearMm} mm
                      </span>
                    </div>

                    <input
                      type="range"
                      min={0}
                      max={25}
                      step={1}
                      value={feedTearMm}
                      onChange={(e) => setFeedTearMm(Number(e.target.value))}
                      className="w-full accent-neutral-900 dark:accent-neutral-100 cursor-pointer"
                    />

                    <div className="flex items-center gap-1 text-[10px] text-neutral-500 dark:text-neutral-400">
                      {[0, 5, 8, 12, 16].map((f) => (
                        <button
                          key={f}
                          onClick={() => setFeedTearMm(f)}
                          className={`px-1.5 py-0.5 rounded border cursor-pointer ${
                            feedTearMm === f
                              ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 border-neutral-900 dark:border-neutral-100 font-bold'
                              : 'bg-white dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-700'
                          }`}
                        >
                          {f}mm
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Summary / Total Labels */}
                  <div className="p-3 bg-white dark:bg-neutral-900 rounded-lg border border-neutral-200 dark:border-neutral-800 flex flex-col justify-center space-y-1">
                    <span className="text-[11px] text-neutral-500 dark:text-neutral-400">Total a Imprimir:</span>
                    <span className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                      {totalQueueCopies} etiquetas ({queue.length} modelos na fila)
                    </span>
                    <span className="text-[10px] font-mono text-neutral-400 dark:text-neutral-500">
                      Comprimento estimado:{' '}
                      {Math.round(
                        ((project.heightMm * totalQueueCopies + gapMm * Math.max(0, totalQueueCopies - 1) + feedTearMm) / 10) * 10
                      ) / 10} cm
                    </span>
                  </div>
                </div>
              </div>

              {/* Queue Items List & Continuous Roll Strip Preview Split */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Left: Queue Items Management */}
                <div className="border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-800/40 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800 pb-2">
                    <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                      Itens na Fila ({queue.length})
                    </span>
                    <span className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400">
                      {totalQueueCopies} cópias totais
                    </span>
                  </div>

                  {queue.length === 0 ? (
                    <div className="p-8 text-center text-neutral-400 dark:text-neutral-500 space-y-2">
                      <ListOrdered className="w-8 h-8 mx-auto stroke-1" />
                      <p className="text-xs">A fila de impressão está vazia.</p>
                      <button
                        onClick={handleAddCurrentToQueue}
                        className="px-3 py-1.5 bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 rounded-lg text-xs font-medium cursor-pointer"
                      >
                        Adicionar Design Atual
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                      {queue.map((item, idx) => (
                        <div
                          key={item.id}
                          className="p-2.5 rounded-lg border border-neutral-200 dark:border-neutral-700/70 bg-neutral-50/60 dark:bg-neutral-900/70 hover:bg-neutral-50 dark:hover:bg-neutral-900 flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <span className="w-5 h-5 rounded-full bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 font-mono text-[10px] font-bold flex items-center justify-center shrink-0">
                              {idx + 1}
                            </span>
                            <div className="min-w-0">
                              <span className="font-semibold text-neutral-900 dark:text-neutral-100 block truncate">
                                {item.title}
                              </span>
                              <span className="text-[10px] text-neutral-500 dark:text-neutral-400 block truncate">
                                {item.fieldValues
                                  ? Object.entries(item.fieldValues)
                                      .slice(0, 2)
                                      .map(([k, v]) => `${k}:${v}`)
                                      .join(' · ')
                                  : 'Design Padrão'}
                              </span>
                            </div>
                          </div>

                          {/* Stepper for copies */}
                          <div className="flex items-center gap-1.5 shrink-0">
                            <div className="flex items-center border border-neutral-300 dark:border-neutral-700 rounded bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100">
                              <button
                                onClick={() => handleUpdateQueueCopies(item.id, -1)}
                                className="px-1.5 py-0.5 text-xs hover:bg-neutral-100 dark:hover:bg-neutral-700 font-bold cursor-pointer"
                              >
                                -
                              </button>
                              <span className="px-2 py-0.5 text-xs font-mono font-bold min-w-[24px] text-center">
                                {item.copies}
                              </span>
                              <button
                                onClick={() => handleUpdateQueueCopies(item.id, 1)}
                                className="px-1.5 py-0.5 text-xs hover:bg-neutral-100 dark:hover:bg-neutral-700 font-bold cursor-pointer"
                              >
                                +
                              </button>
                            </div>

                            {/* Move Up/Down */}
                            <button
                              onClick={() => handleMoveQueueItem(idx, 'up')}
                              disabled={idx === 0}
                              className="p-1 text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 disabled:opacity-20 cursor-pointer"
                              title="Subir na fila"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleMoveQueueItem(idx, 'down')}
                              disabled={idx === queue.length - 1}
                              className="p-1 text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 disabled:opacity-20 cursor-pointer"
                              title="Descer na fila"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>

                            {/* Duplicate */}
                            <button
                              onClick={() => handleDuplicateQueueItem(idx)}
                              className="p-1 text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 cursor-pointer"
                              title="Duplicar"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>

                            {/* Delete */}
                            <button
                              onClick={() => handleRemoveQueueItem(item.id)}
                              className="p-1 text-neutral-400 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                              title="Remover da fila"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Right: Continuous Roll Strip Live Visualizer & Actions */}
                <div className="border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-800/40 rounded-xl p-4 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800 pb-2">
                      <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 flex items-center gap-1.5">
                        <Scissors className="w-3.5 h-3.5 text-neutral-600 dark:text-neutral-400" />
                        Simulação do Rolo Contínuo ({gapMm}mm gap)
                      </span>
                      {isRenderingQueueStrip && (
                        <span className="text-[10px] text-neutral-400 dark:text-neutral-500 flex items-center gap-1">
                          <RefreshCw className="w-3 h-3 animate-spin" /> Atualizando...
                        </span>
                      )}
                    </div>

                    {/* Strip Preview Container */}
                    <div className="h-60 w-full bg-neutral-100 dark:bg-neutral-950 rounded-lg border border-neutral-200 dark:border-neutral-800 p-3 flex items-center justify-center mt-3 overflow-y-auto">
                      {queueStripPreviewUrl ? (
                        <div className="max-h-full flex flex-col items-center">
                          <img
                            src={queueStripPreviewUrl}
                            alt="Continuous Roll Strip"
                            className="max-h-56 object-contain shadow-md rounded bg-white"
                            style={{ imageRendering: 'pixelated' }}
                          />
                        </div>
                      ) : (
                        <span className="text-xs text-neutral-400 dark:text-neutral-500">Aguardando itens na fila...</span>
                      )}
                    </div>

                    <p className="text-[10px] text-neutral-500 dark:text-neutral-400 mt-2 text-center">
                      As linhas tracejadas indicam os pontos de destaque com espaçamento de {gapMm}mm configurado.
                    </p>
                  </div>

                  {/* Actions for Queue Printing */}
                  <div className="space-y-2 pt-2 border-t border-neutral-100 dark:border-neutral-800">
                    <button
                      onClick={handleBluetoothPrint}
                      disabled={isConnectingBt || queue.length === 0}
                      className="w-full py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      <Printer className="w-4 h-4" />
                      {isConnectingBt
                        ? 'Enviando Fila à Impressora...'
                        : `Imprimir Fila via Bluetooth (${totalQueueCopies} etiquetas)`}
                    </button>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={handleDownloadRollStripPng}
                        disabled={queue.length === 0}
                        className="py-2 px-3 rounded-lg border border-neutral-300 dark:border-neutral-700 hover:border-neutral-900 dark:hover:border-neutral-400 bg-white dark:bg-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                        title="Baixar imagem contínua em formato vertical com os gaps calculados"
                      >
                        <Download className="w-3.5 h-3.5 text-neutral-600 dark:text-neutral-400" />
                        Baixar Tira do Rolo
                      </button>

                      <button
                        onClick={handleDownloadQueueZip}
                        disabled={isGeneratingBatch || queue.length === 0}
                        className="py-2 px-3 rounded-lg border border-neutral-300 dark:border-neutral-700 hover:border-neutral-900 dark:hover:border-neutral-400 bg-white dark:bg-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                        title="Baixar arquivos de imagem individuais compactados em ZIP"
                      >
                        <Archive className="w-3.5 h-3.5 text-neutral-600 dark:text-neutral-400" />
                        {isGeneratingBatch ? 'Gerando ZIP...' : 'Baixar ZIP da Fila'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: A4 Sheet Grid Print Configuration */}
          {activeTab === 'a4-sheet' && (
            <div className="space-y-6">
              <div className="p-4 bg-neutral-50 dark:bg-neutral-950/60 border border-neutral-200 dark:border-neutral-800 rounded-xl flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h4 className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">Grade de Etiquetas em Folha A4</h4>
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                    Repete sua etiqueta em uma folha A4 comum para recortar com tesoura ou guilhotina
                  </p>
                </div>

                <div className="flex items-center gap-4 text-xs">
                  <div>
                    <label className="text-neutral-600 dark:text-neutral-300 mr-2">Colunas:</label>
                    <input
                      type="number"
                      min={1}
                      max={6}
                      value={a4Cols}
                      onChange={(e) => setA4Cols(Math.max(1, Math.min(6, Number(e.target.value) || 1)))}
                      className="w-14 px-2 py-1 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 border border-neutral-300 dark:border-neutral-700 rounded font-mono text-center"
                    />
                  </div>

                  <div>
                    <label className="text-neutral-600 dark:text-neutral-300 mr-2">Linhas:</label>
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={a4Rows}
                      onChange={(e) => setA4Rows(Math.max(1, Math.min(12, Number(e.target.value) || 1)))}
                      className="w-14 px-2 py-1 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 border border-neutral-300 dark:border-neutral-700 rounded font-mono text-center"
                    />
                  </div>
                </div>
              </div>

              {/* Printable sheet container preview */}
              <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 bg-neutral-100/70 dark:bg-neutral-950 flex flex-col items-center">
                <div
                  ref={printBatchContainerRef}
                  className="bg-white border border-neutral-300 dark:border-neutral-700 shadow-sm p-4 print-target"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: `repeat(${a4Cols}, 1fr)`,
                    gridTemplateRows: `repeat(${a4Rows}, 1fr)`,
                    gap: '4px',
                    width: '100%',
                    maxWidth: '480px',
                    aspectRatio: '210 / 297',
                  }}
                >
                  {Array.from({ length: a4Cols * a4Rows }).map((_, idx) => (
                    <div
                      key={idx}
                      className="border border-neutral-200 border-dashed rounded p-1 flex items-center justify-center overflow-hidden bg-neutral-50/50"
                    >
                      {previewDataUrl && (
                        <img
                          src={previewDataUrl}
                          alt={`A4 Grid item ${idx + 1}`}
                          className="max-h-full max-w-full object-contain"
                        />
                      )}
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <button
                    onClick={handleBrowserPrint}
                    className="py-2.5 px-6 rounded-lg bg-neutral-900 dark:bg-neutral-100 hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 text-xs font-semibold shadow-xs flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    Imprimir Folha A4 ({a4Cols * a4Rows} etiquetas) (Ctrl + P)
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3 bg-neutral-50 dark:bg-neutral-950/60 border-t border-neutral-200 dark:border-neutral-800 text-xs text-neutral-500 dark:text-neutral-400">
          <span>
            {project.widthMm} × {project.heightMm} mm · {getShapeInfo(project.shape).name}
            {activeTab === 'queue' && ` · Fila: ${totalQueueCopies} etiquetas`}
            {activeTab === 'batch-csv' && csvRows.length > 0 && ` · Lote: ${csvRows.length} etiquetas`}
            {activeTab === 'thermal' && copiesCount > 1 && ` · ${copiesCount} cópias`}
          </span>
          <button onClick={onClose} className="hover:text-neutral-900 dark:hover:text-neutral-100 font-medium cursor-pointer">
            Fechar
          </button>
        </div>
      </div>

      {/* Lightbox / In-App Image Viewer Modal */}
      {isImageViewerOpen && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950/60">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-xs text-neutral-900 dark:text-neutral-100">
                  Visualização em Alta Resolução ({exportDpi} DPI)
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-neutral-200 dark:bg-neutral-800 font-mono text-neutral-700 dark:text-neutral-300">
                  {project.widthMm} × {project.heightMm} mm
                </span>
              </div>
              <button
                onClick={() => setIsImageViewerOpen(false)}
                className="p-1.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 p-6 overflow-auto bg-neutral-100 dark:bg-neutral-950 flex items-center justify-center min-h-[280px]">
              <div className="bg-white p-3 rounded-xl shadow-lg border border-neutral-300 dark:border-neutral-700 max-w-full flex items-center justify-center">
                <img
                  src={previewDataUrl}
                  alt="Etiqueta em Alta Resolução"
                  className="max-h-[50vh] max-w-full object-contain rounded select-all"
                  style={{ imageRendering: 'pixelated' }}
                />
              </div>
            </div>

            <div className="px-5 py-3 border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                💡 Clique com botão direito na imagem para <strong>"Salvar imagem como..."</strong> ou <strong>"Copiar imagem"</strong>
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyToClipboard}
                  className="px-3 py-1.5 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                  Copiar Imagem
                </button>
                <button
                  onClick={handleDownloadSingleJpg}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Baixar JPG
                </button>
                <button
                  onClick={handleDownloadSinglePng}
                  className="px-3 py-1.5 bg-neutral-900 dark:bg-neutral-100 hover:bg-black dark:hover:bg-neutral-200 text-white dark:text-neutral-900 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Baixar PNG
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
