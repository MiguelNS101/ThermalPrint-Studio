import { LabelProject } from '../types/label';
import { renderProjectToCanvas } from './labelRenderer';

export interface RollQueueItem {
  id: string;
  title: string;
  copies: number;
  fieldValues?: Record<string, string>;
  overrides?: Map<string, string>;
}

export interface RenderRollStripOptions {
  project: LabelProject;
  items: RollQueueItem[];
  gapMm: number;
  feedTearMm?: number;
  dpi?: number;
  monochrome1Bit?: boolean;
  showCutLines?: boolean;
}

/**
 * Renders a sequence of queued labels into a single continuous vertical strip canvas
 * with precise millimeter gaps/spacing between them for continuous thermal rolls.
 */
export async function renderContinuousRollStrip({
  project,
  items,
  gapMm,
  feedTearMm = 0,
  dpi = 203,
  monochrome1Bit = false,
  showCutLines = true,
}: RenderRollStripOptions): Promise<HTMLCanvasElement> {
  const pxPerMm = (dpi / 25.4);
  const labelWidthPx = Math.round(project.widthMm * pxPerMm);
  const labelHeightPx = Math.round(project.heightMm * pxPerMm);
  const gapPx = Math.max(0, Math.round(gapMm * pxPerMm));
  const tearPx = Math.max(0, Math.round(feedTearMm * pxPerMm));

  // Expand items by copies
  const expandedList: { title: string; overrides?: Map<string, string>; fieldValues?: Record<string, string> }[] = [];
  items.forEach((item) => {
    const count = Math.max(1, item.copies || 1);
    for (let c = 0; c < count; c++) {
      expandedList.push({
        title: item.title,
        overrides: item.overrides,
        fieldValues: item.fieldValues,
      });
    }
  });

  const totalLabels = expandedList.length;
  if (totalLabels === 0) {
    const emptyCanvas = document.createElement('canvas');
    emptyCanvas.width = labelWidthPx;
    emptyCanvas.height = labelHeightPx;
    const ctx = emptyCanvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, labelWidthPx, labelHeightPx);
    }
    return emptyCanvas;
  }

  const totalGapsPx = gapPx * (totalLabels - 1);
  const totalHeightPx = labelHeightPx * totalLabels + totalGapsPx + tearPx;

  const stripCanvas = document.createElement('canvas');
  stripCanvas.width = labelWidthPx;
  stripCanvas.height = totalHeightPx;
  const ctx = stripCanvas.getContext('2d');
  if (!ctx) return stripCanvas;

  // Fill continuous roll paper background (white)
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, labelWidthPx, totalHeightPx);

  let currentY = 0;

  for (let i = 0; i < totalLabels; i++) {
    const labelData = expandedList[i];
    const labelCanvas = await renderProjectToCanvas(
      project,
      dpi,
      labelData.overrides,
      monochrome1Bit,
      labelData.fieldValues
    );

    // Draw label onto strip
    ctx.drawImage(labelCanvas, 0, currentY, labelWidthPx, labelHeightPx);

    // Optional cut guide / gap indicator between labels
    if (i < totalLabels - 1 && gapPx > 0) {
      const gapStartY = currentY + labelHeightPx;
      const gapMidY = gapStartY + gapPx / 2;

      if (showCutLines) {
        ctx.save();
        ctx.strokeStyle = '#d4d4d4';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(0, gapMidY);
        ctx.lineTo(labelWidthPx, gapMidY);
        ctx.stroke();

        // Small notch marks on edges
        ctx.fillStyle = '#a3a3a3';
        ctx.fillRect(0, gapMidY - 1, 6, 2);
        ctx.fillRect(labelWidthPx - 6, gapMidY - 1, 6, 2);
        ctx.restore();
      }
    }

    currentY += labelHeightPx + gapPx;
  }

  // Draw tear-off feed margin indicator at end if configured
  if (tearPx > 0) {
    const tearY = currentY;
    if (showCutLines) {
      ctx.save();
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 2]);
      ctx.beginPath();
      ctx.moveTo(0, tearY + tearPx / 2);
      ctx.lineTo(labelWidthPx, tearY + tearPx / 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  return stripCanvas;
}
