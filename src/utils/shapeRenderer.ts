import { LabelShape } from '../types/label';

/**
 * Creates the vector clipping path for any supported die-cut label shape.
 * Used by both CanvasEditor (live workspace) and labelRenderer (export/printing).
 */
export function createLabelShapePath(
  ctx: CanvasRenderingContext2D,
  widthPx: number,
  heightPx: number,
  shape: LabelShape,
  cornerRadiusPx: number,
  options?: { punchHole?: boolean }
): void {
  ctx.beginPath();

  switch (shape) {
    case 'circle': {
      const cx = widthPx / 2;
      const cy = heightPx / 2;
      const r = Math.min(cx, cy);
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      break;
    }

    case 'oval': {
      const cx = widthPx / 2;
      const cy = heightPx / 2;
      const rx = widthPx / 2;
      const ry = heightPx / 2;
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      break;
    }

    case 'rounded': {
      const r = Math.max(0, Math.min(cornerRadiusPx, widthPx / 2, heightPx / 2));
      if (r > 0) {
        drawRoundedRectPath(ctx, 0, 0, widthPx, heightPx, r);
      } else {
        ctx.rect(0, 0, widthPx, heightPx);
      }
      break;
    }

    case 'tag': {
      // Clothing / merchandise price tag with angled shoulders and rounded base
      const shoulderH = Math.min(heightPx * 0.22, widthPx * 0.32);
      const shoulderInset = Math.min(widthPx * 0.22, heightPx * 0.16);
      const r = Math.max(2, Math.min(cornerRadiusPx || 4, widthPx * 0.08, heightPx * 0.08));

      ctx.moveTo(shoulderInset + r, 0);
      ctx.lineTo(widthPx - shoulderInset - r, 0);
      ctx.quadraticCurveTo(widthPx - shoulderInset, 0, widthPx - shoulderInset * 0.4, shoulderH * 0.5);
      ctx.lineTo(widthPx, shoulderH + r);
      ctx.lineTo(widthPx, heightPx - r);
      ctx.arcTo(widthPx, heightPx, widthPx - r, heightPx, r);
      ctx.lineTo(r, heightPx);
      ctx.arcTo(0, heightPx, 0, heightPx - r, r);
      ctx.lineTo(0, shoulderH + r);
      ctx.lineTo(shoulderInset * 0.4, shoulderH * 0.5);
      ctx.quadraticCurveTo(shoulderInset, 0, shoulderInset + r, 0);

      // Optional hang-hole cutout using counter-clockwise arc (evenodd or punch)
      if (options?.punchHole) {
        const holeY = Math.max(shoulderH * 0.45, 12);
        const holeR = Math.max(4, Math.min(widthPx, heightPx) * 0.045);
        ctx.moveTo(widthPx / 2 + holeR, holeY);
        ctx.arc(widthPx / 2, holeY, holeR, 0, Math.PI * 2, true);
      }
      break;
    }

    case 'jewelry': {
      // Dumbbell / Barbell tag: Two flaps (left & right) connected by a narrow bridge
      const flapW = widthPx * 0.34;
      const bridgeW = widthPx * 0.32;
      const bridgeH = Math.max(8, heightPx * 0.26);
      const bridgeY = (heightPx - bridgeH) / 2;
      const r = Math.max(2, Math.min(cornerRadiusPx || 3, flapW / 4, heightPx / 4));

      // Left flap top-left
      ctx.moveTo(r, 0);
      ctx.lineTo(flapW - r, 0);
      ctx.arcTo(flapW, 0, flapW, r, r);
      // Down to bridge
      ctx.lineTo(flapW, bridgeY);
      // Across bridge top
      ctx.lineTo(flapW + bridgeW, bridgeY);
      // Up right flap
      ctx.lineTo(flapW + bridgeW, r);
      ctx.arcTo(flapW + bridgeW, 0, flapW + bridgeW + r, 0, r);
      ctx.lineTo(widthPx - r, 0);
      ctx.arcTo(widthPx, 0, widthPx, r, r);
      // Down right flap right edge
      ctx.lineTo(widthPx, heightPx - r);
      ctx.arcTo(widthPx, heightPx, widthPx - r, heightPx, r);
      ctx.lineTo(flapW + bridgeW + r, heightPx);
      ctx.arcTo(flapW + bridgeW, heightPx, flapW + bridgeW, heightPx - r, r);
      // Up to bottom of bridge
      ctx.lineTo(flapW + bridgeW, bridgeY + bridgeH);
      // Across bridge bottom
      ctx.lineTo(flapW, bridgeY + bridgeH);
      // Down left flap
      ctx.lineTo(flapW, heightPx - r);
      ctx.arcTo(flapW, heightPx, flapW - r, heightPx, r);
      ctx.lineTo(r, heightPx);
      ctx.arcTo(0, heightPx, 0, heightPx - r, r);
      ctx.lineTo(0, r);
      ctx.arcTo(0, 0, r, 0, r);
      break;
    }

    case 'cable': {
      // Cable flag label: Top flag area (full width) + Bottom wrap tail (narrow width)
      const flagH = heightPx * 0.55;
      const tailW = Math.max(16, widthPx * 0.35);
      const tailX = (widthPx - tailW) / 2;
      const r = Math.max(2, Math.min(cornerRadiusPx || 3, widthPx * 0.05, flagH * 0.1));

      ctx.moveTo(r, 0);
      ctx.lineTo(widthPx - r, 0);
      ctx.arcTo(widthPx, 0, widthPx, r, r);
      ctx.lineTo(widthPx, flagH - r);
      ctx.arcTo(widthPx, flagH, widthPx - r, flagH, r);
      // In to tail
      ctx.lineTo(tailX + tailW, flagH);
      // Down tail
      ctx.lineTo(tailX + tailW, heightPx - r);
      ctx.arcTo(tailX + tailW, heightPx, tailX + tailW - r, heightPx, r);
      ctx.lineTo(tailX + r, heightPx);
      ctx.arcTo(tailX, heightPx, tailX, heightPx - r, r);
      // Up tail to flag
      ctx.lineTo(tailX, flagH);
      ctx.lineTo(r, flagH);
      ctx.arcTo(0, flagH, 0, flagH - r, r);
      ctx.lineTo(0, r);
      ctx.arcTo(0, 0, r, 0, r);
      break;
    }

    case 'badge': {
      // Arch / Crest: Semicircular/elliptical dome at top, straight vertical sides, rounded bottom
      const r = Math.max(0, Math.min(cornerRadiusPx || 4, widthPx / 4, heightPx / 4));
      const archH = Math.max(1, Math.min(widthPx / 2, heightPx * 0.55));
      const cx = widthPx / 2;

      ctx.moveTo(widthPx, archH);
      ctx.lineTo(widthPx, heightPx - r);
      ctx.arcTo(widthPx, heightPx, widthPx - r, heightPx, r);
      ctx.lineTo(r, heightPx);
      ctx.arcTo(0, heightPx, 0, heightPx - r, r);
      ctx.lineTo(0, archH);
      // Top arch (elliptical when label is wider than tall)
      ctx.ellipse(cx, archH, cx, archH, 0, Math.PI, 0, false);
      break;
    }

    case 'rectangle':
    default: {
      ctx.rect(0, 0, widthPx, heightPx);
      break;
    }
  }

  ctx.closePath();
}

/**
 * Fallback roundRect drawer for older browsers or crisp cross-platform consistency
 */
function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
}

/**
 * Draws visual die-cut guides, punch holes, and fold lines onto the canvas.
 * Useful in the editor so designers can clearly see where the blade cuts and where tags fold.
 */
export function drawDieCutGuides(
  ctx: CanvasRenderingContext2D,
  widthPx: number,
  heightPx: number,
  shape: LabelShape,
  cornerRadiusPx: number,
  scaleFactor: number
): void {
  ctx.save();

  // Subtle die-cut cut line border
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = Math.max(1, 0.75 * (scaleFactor / 8));
  ctx.setLineDash([4, 3]);

  createLabelShapePath(ctx, widthPx, heightPx, shape, cornerRadiusPx, { punchHole: false });
  ctx.stroke();

  // Special fold lines and punch markers per shape
  if (shape === 'tag') {
    // Hang hole indicator
    const shoulderH = Math.min(heightPx * 0.22, widthPx * 0.32);
    const holeY = Math.max(shoulderH * 0.45, 12);
    const holeR = Math.max(4, Math.min(widthPx, heightPx) * 0.045);

    ctx.save();
    ctx.beginPath();
    ctx.arc(widthPx / 2, holeY, holeR, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(226, 232, 240, 0.9)';
    ctx.fill();
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 2]);
    ctx.stroke();

    // Subtle crosshair inside hole
    ctx.beginPath();
    ctx.moveTo(widthPx / 2 - holeR * 0.6, holeY);
    ctx.lineTo(widthPx / 2 + holeR * 0.6, holeY);
    ctx.moveTo(widthPx / 2, holeY - holeR * 0.6);
    ctx.lineTo(widthPx / 2, holeY + holeR * 0.6);
    ctx.strokeStyle = '#94a3b8';
    ctx.stroke();
    ctx.restore();
  } else if (shape === 'jewelry') {
    // Center fold guidelines in the bridge
    const flapW = widthPx * 0.34;
    const bridgeW = widthPx * 0.32;
    const bridgeH = Math.max(8, heightPx * 0.26);
    const bridgeY = (heightPx - bridgeH) / 2;

    ctx.save();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 2]);

    // Left fold
    ctx.beginPath();
    ctx.moveTo(flapW, bridgeY);
    ctx.lineTo(flapW, bridgeY + bridgeH);
    ctx.stroke();

    // Right fold
    ctx.beginPath();
    ctx.moveTo(flapW + bridgeW, bridgeY);
    ctx.lineTo(flapW + bridgeW, bridgeY + bridgeH);
    ctx.stroke();

    // Center fold
    ctx.beginPath();
    ctx.moveTo(flapW + bridgeW / 2, bridgeY);
    ctx.lineTo(flapW + bridgeW / 2, bridgeY + bridgeH);
    ctx.strokeStyle = '#94a3b8';
    ctx.stroke();
    ctx.restore();
  } else if (shape === 'cable') {
    // Fold guideline between printable flag and wrap-around tail
    const flagH = heightPx * 0.55;
    const tailW = Math.max(16, widthPx * 0.35);
    const tailX = (widthPx - tailW) / 2;

    ctx.save();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 2]);
    ctx.beginPath();
    ctx.moveTo(tailX, flagH);
    ctx.lineTo(tailX + tailW, flagH);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Returns user-friendly metadata for each shape
 */
export function getShapeInfo(shape: LabelShape): {
  id: LabelShape;
  name: string;
  description: string;
  badge: string;
} {
  switch (shape) {
    case 'circle':
      return {
        id: 'circle',
        name: 'Circular / Redondo',
        description: 'Selo redondo die-cut (doces, potes, lacres, artesanais)',
        badge: 'Redondo',
      };
    case 'oval':
      return {
        id: 'oval',
        name: 'Oval / Elíptica',
        description: 'Corte elíptico curvado para vidros, potes e cosméticos',
        badge: 'Oval',
      };
    case 'tag':
      return {
        id: 'tag',
        name: 'Tag com Furo (Vestuário)',
        description: 'Etiqueta com ombros chanfrados e furo para cordão/trava',
        badge: 'Tag Furo',
      };
    case 'jewelry':
      return {
        id: 'jewelry',
        name: 'Jóias & Óculos (Haltere)',
        description: 'Duas abas com ponte fina central para prender anéis e armações',
        badge: 'Haltere',
      };
    case 'cable':
      return {
        id: 'cable',
        name: 'Cabos & Fios (Bandeira T)',
        description: 'Bandeira imprimível com cauda adesiva para enrolar no fio',
        badge: 'Bandeira',
      };
    case 'badge':
      return {
        id: 'badge',
        name: 'Brasão / Arco (Topo Curvo)',
        description: 'Formato clássico com cúpula em arco no topo e base reta',
        badge: 'Arco',
      };
    case 'rounded':
      return {
        id: 'rounded',
        name: 'Cantos Arredondados',
        description: 'Padrão dos rolos térmicos convencionais com raio suave',
        badge: 'Bordas Suaves',
      };
    case 'rectangle':
    default:
      return {
        id: 'rectangle',
        name: 'Retangular Reto',
        description: 'Corte reto tradicional 90° (papel contínuo ou envios)',
        badge: 'Retangular',
      };
  }
}
