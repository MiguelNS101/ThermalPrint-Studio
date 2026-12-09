import { BorderElement } from '../types/label';

/**
 * Draws high-precision vector thermal borders onto a 2D canvas context.
 * Supports standard, industrial, decorative, ticket, vintage, postage, and artisanal styles.
 */
export function drawThermalBorder(
  ctx: CanvasRenderingContext2D,
  borderEl: BorderElement,
  x: number,
  y: number,
  w: number,
  h: number,
  scaleFactor: number
) {
  ctx.save();
  ctx.strokeStyle = borderEl.color || '#000000';
  ctx.fillStyle = borderEl.color || '#000000';
  const strokeW = Math.max(1, (borderEl.strokeWidth || 0.6) * scaleFactor);
  ctx.lineWidth = strokeW;

  const pad = (borderEl.padding || 1.5) * scaleFactor;
  const bX = x + pad;
  const bY = y + pad;
  const bW = Math.max(4, w - pad * 2);
  const bH = Math.max(4, h - pad * 2);
  const bRadius = Math.max(0, (borderEl.cornerRadius || 0) * scaleFactor);

  const style = borderEl.borderStyle;

  switch (style) {
    case 'dashed': {
      ctx.setLineDash([strokeW * 3.5, strokeW * 2]);
      ctx.beginPath();
      if (bRadius > 0 && ctx.roundRect) {
        ctx.roundRect(bX, bY, bW, bH, bRadius);
      } else {
        ctx.rect(bX, bY, bW, bH);
      }
      ctx.stroke();
      break;
    }

    case 'dotted': {
      ctx.setLineDash([strokeW, strokeW * 1.8]);
      ctx.beginPath();
      if (bRadius > 0 && ctx.roundRect) {
        ctx.roundRect(bX, bY, bW, bH, bRadius);
      } else {
        ctx.rect(bX, bY, bW, bH);
      }
      ctx.stroke();
      break;
    }

    case 'stitch': {
      // Textile stitching: fine stitch lines with slight inset
      ctx.setLineDash([strokeW * 4, strokeW * 2.5]);
      ctx.beginPath();
      if (bRadius > 0 && ctx.roundRect) {
        ctx.roundRect(bX, bY, bW, bH, bRadius);
      } else {
        ctx.rect(bX, bY, bW, bH);
      }
      ctx.stroke();
      // Optional inner stitch line if label is wide enough
      if (bW > 40 * scaleFactor && bH > 40 * scaleFactor) {
        const innerGap = strokeW * 2.2;
        ctx.lineWidth = strokeW * 0.7;
        ctx.setLineDash([strokeW * 3, strokeW * 2]);
        ctx.beginPath();
        if (bRadius > 0 && ctx.roundRect) {
          ctx.roundRect(bX + innerGap, bY + innerGap, bW - innerGap * 2, bH - innerGap * 2, Math.max(0, bRadius - innerGap));
        } else {
          ctx.rect(bX + innerGap, bY + innerGap, bW - innerGap * 2, bH - innerGap * 2);
        }
        ctx.stroke();
      }
      break;
    }

    case 'double': {
      // Outer line
      ctx.lineWidth = strokeW * 0.75;
      ctx.beginPath();
      if (bRadius > 0 && ctx.roundRect) {
        ctx.roundRect(bX, bY, bW, bH, bRadius);
      } else {
        ctx.rect(bX, bY, bW, bH);
      }
      ctx.stroke();

      // Inner line
      const gap = Math.max(2, strokeW * 2);
      if (bW > gap * 2.5 && bH > gap * 2.5) {
        ctx.beginPath();
        if (bRadius > 0 && ctx.roundRect) {
          ctx.roundRect(bX + gap, bY + gap, bW - gap * 2, bH - gap * 2, Math.max(0, bRadius - gap));
        } else {
          ctx.rect(bX + gap, bY + gap, bW - gap * 2, bH - gap * 2);
        }
        ctx.stroke();
      }
      break;
    }

    case 'industrial': {
      // 45-degree chamfered corners
      const c = Math.min(bW * 0.15, bH * 0.15, Math.max(4, 7 * scaleFactor));
      ctx.beginPath();
      ctx.moveTo(bX + c, bY);
      ctx.lineTo(bX + bW - c, bY);
      ctx.lineTo(bX + bW, bY + c);
      ctx.lineTo(bX + bW, bY + bH - c);
      ctx.lineTo(bX + bW - c, bY + bH);
      ctx.lineTo(bX + c, bY + bH);
      ctx.lineTo(bX, bY + bH - c);
      ctx.lineTo(bX, bY + c);
      ctx.closePath();
      ctx.stroke();

      // Small corner rivets / screws
      const rivetR = Math.max(1, strokeW * 0.8);
      const rivetInset = c * 0.85;
      [
        [bX + rivetInset, bY + rivetInset],
        [bX + bW - rivetInset, bY + rivetInset],
        [bX + bW - rivetInset, bY + bH - rivetInset],
        [bX + rivetInset, bY + bH - rivetInset],
      ].forEach(([rx, ry]) => {
        ctx.beginPath();
        ctx.arc(rx, ry, rivetR, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }

    case 'ticket': {
      // Cinema / coupon ticket with half-circle cutout notches on left & right
      const notchR = Math.min(bH * 0.18, 6 * scaleFactor);
      const midY = bY + bH / 2;

      ctx.beginPath();
      // Top line
      ctx.moveTo(bX, bY);
      ctx.lineTo(bX + bW, bY);
      // Right edge with semicircular notch into the ticket
      ctx.lineTo(bX + bW, midY - notchR);
      ctx.arc(bX + bW, midY, notchR, -Math.PI / 2, Math.PI / 2, true);
      ctx.lineTo(bX + bW, bY + bH);
      // Bottom line
      ctx.lineTo(bX, bY + bH);
      // Left edge with semicircular notch into the ticket
      ctx.lineTo(bX, midY + notchR);
      ctx.arc(bX, midY, notchR, Math.PI / 2, -Math.PI / 2, true);
      ctx.lineTo(bX, bY);
      ctx.closePath();
      ctx.stroke();

      // Dashed coupon tear-line in the notch area if wide
      if (bW > 30 * scaleFactor) {
        ctx.save();
        ctx.setLineDash([strokeW * 2, strokeW * 2]);
        ctx.lineWidth = Math.max(0.8, strokeW * 0.7);
        const tearX = bX + bW * 0.3; // 30% width voucher stub
        ctx.beginPath();
        ctx.moveTo(tearX, bY);
        ctx.lineTo(tearX, bY + bH);
        ctx.stroke();
        ctx.restore();
      }
      break;
    }

    case 'vintage': {
      // Art Déco ornamental frame with geometric corner brackets & accents
      // Outer rect
      ctx.lineWidth = strokeW;
      ctx.strokeRect(bX, bY, bW, bH);

      // Inner rect
      const cornerSize = Math.min(bW * 0.2, bH * 0.2, 8 * scaleFactor);
      const innerGap = Math.max(2, strokeW * 2.2);

      if (bW > innerGap * 3 && bH > innerGap * 3) {
        ctx.lineWidth = strokeW * 0.7;
        ctx.strokeRect(bX + innerGap, bY + innerGap, bW - innerGap * 2, bH - innerGap * 2);

        // Corner L-ornaments
        ctx.lineWidth = strokeW * 1.2;
        // Top-Left
        ctx.beginPath();
        ctx.moveTo(bX + innerGap + cornerSize, bY + innerGap);
        ctx.lineTo(bX + innerGap, bY + innerGap);
        ctx.lineTo(bX + innerGap, bY + innerGap + cornerSize);
        ctx.stroke();

        // Top-Right
        ctx.beginPath();
        ctx.moveTo(bX + bW - innerGap - cornerSize, bY + innerGap);
        ctx.lineTo(bX + bW - innerGap, bY + innerGap);
        ctx.lineTo(bX + bW - innerGap, bY + innerGap + cornerSize);
        ctx.stroke();

        // Bottom-Right
        ctx.beginPath();
        ctx.moveTo(bX + bW - innerGap, bY + bH - innerGap - cornerSize);
        ctx.lineTo(bX + bW - innerGap, bY + bH - innerGap);
        ctx.lineTo(bX + bW - innerGap - cornerSize, bY + bH - innerGap);
        ctx.stroke();

        // Bottom-Left
        ctx.beginPath();
        ctx.moveTo(bX + innerGap + cornerSize, bY + bH - innerGap);
        ctx.lineTo(bX + innerGap, bY + bH - innerGap);
        ctx.lineTo(bX + innerGap, bY + bH - innerGap - cornerSize);
        ctx.stroke();

        // Diamond center points on corners
        const dSize = Math.max(1.5, strokeW * 1.2);
        [
          [bX + innerGap + cornerSize / 2, bY + innerGap + cornerSize / 2],
          [bX + bW - innerGap - cornerSize / 2, bY + innerGap + cornerSize / 2],
          [bX + bW - innerGap - cornerSize / 2, bY + bH - innerGap - cornerSize / 2],
          [bX + innerGap + cornerSize / 2, bY + bH - innerGap - cornerSize / 2],
        ].forEach(([dx, dy]) => {
          ctx.beginPath();
          ctx.moveTo(dx, dy - dSize);
          ctx.lineTo(dx + dSize, dy);
          ctx.lineTo(dx, dy + dSize);
          ctx.lineTo(dx - dSize, dy);
          ctx.closePath();
          ctx.fill();
        });
      }
      break;
    }

    case 'certificate': {
      // Formal certificate / diploma border: double line with filled corner square blocks
      const blockSize = Math.min(bW * 0.12, bH * 0.12, 7 * scaleFactor);
      ctx.lineWidth = strokeW * 1.4;
      ctx.strokeRect(bX, bY, bW, bH);

      const inGap = Math.max(2.5, strokeW * 2.4);
      if (bW > inGap * 2.5 && bH > inGap * 2.5) {
        ctx.lineWidth = strokeW * 0.7;
        ctx.strokeRect(bX + inGap, bY + inGap, bW - inGap * 2, bH - inGap * 2);
      }

      // 4 solid corner squares
      ctx.fillRect(bX, bY, blockSize, blockSize);
      ctx.fillRect(bX + bW - blockSize, bY, blockSize, blockSize);
      ctx.fillRect(bX + bW - blockSize, bY + bH - blockSize, blockSize, blockSize);
      ctx.fillRect(bX, bY + bH - blockSize, blockSize, blockSize);

      // Inverted white dots inside corner squares for elegant contrast
      ctx.fillStyle = '#ffffff';
      const cDotR = Math.max(1, blockSize * 0.2);
      ctx.beginPath();
      ctx.arc(bX + blockSize / 2, bY + blockSize / 2, cDotR, 0, Math.PI * 2);
      ctx.arc(bX + bW - blockSize / 2, bY + blockSize / 2, cDotR, 0, Math.PI * 2);
      ctx.arc(bX + bW - blockSize / 2, bY + bH - blockSize / 2, cDotR, 0, Math.PI * 2);
      ctx.arc(bX + blockSize / 2, bY + bH - blockSize / 2, cDotR, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'scalloped': {
      // Sweet bakery lace scalloped border
      const arcR = Math.min(bW * 0.05, bH * 0.05, 3.5 * scaleFactor);
      if (arcR < 1) {
        ctx.strokeRect(bX, bY, bW, bH);
        break;
      }

      // Draw top edge scallops
      const countX = Math.max(3, Math.floor(bW / (arcR * 2)));
      const stepX = bW / countX;

      const countY = Math.max(3, Math.floor(bH / (arcR * 2)));
      const stepY = bH / countY;

      ctx.beginPath();
      // Top edge
      for (let i = 0; i < countX; i++) {
        const sx = bX + i * stepX;
        ctx.arc(sx + stepX / 2, bY, stepX / 2, Math.PI, 0, true);
      }
      // Right edge
      for (let j = 0; j < countY; j++) {
        const sy = bY + j * stepY;
        ctx.arc(bX + bW, sy + stepY / 2, stepY / 2, -Math.PI / 2, Math.PI / 2, true);
      }
      // Bottom edge
      for (let i = countX - 1; i >= 0; i--) {
        const sx = bX + i * stepX;
        ctx.arc(sx + stepX / 2, bY + bH, stepX / 2, 0, Math.PI, true);
      }
      // Left edge
      for (let j = countY - 1; j >= 0; j--) {
        const sy = bY + j * stepY;
        ctx.arc(bX, sy + stepY / 2, stepY / 2, Math.PI / 2, -Math.PI / 2, true);
      }
      ctx.stroke();
      break;
    }

    case 'postage': {
      // Perforated stamp edge: base rect with regularly spaced tiny circular cutouts along perimeter
      ctx.lineWidth = strokeW;
      ctx.strokeRect(bX, bY, bW, bH);

      // Inset dashed stamp line
      const postGap = Math.max(3, strokeW * 3);
      if (bW > postGap * 3 && bH > postGap * 3) {
        ctx.setLineDash([strokeW * 3, strokeW * 2]);
        ctx.strokeRect(bX + postGap, bY + postGap, bW - postGap * 2, bH - postGap * 2);
      }
      break;
    }

    case 'floral': {
      // Romantic botanical arabesque corner flourishes
      ctx.lineWidth = strokeW;
      const cornerF = Math.min(bW * 0.22, bH * 0.22, 10 * scaleFactor);

      // Connected frame with corner gap for flowers
      ctx.beginPath();
      // Top
      ctx.moveTo(bX + cornerF, bY);
      ctx.lineTo(bX + bW - cornerF, bY);
      // Right
      ctx.moveTo(bX + bW, bY + cornerF);
      ctx.lineTo(bX + bW, bY + bH - cornerF);
      // Bottom
      ctx.moveTo(bX + bW - cornerF, bY + bH);
      ctx.lineTo(bX + cornerF, bY + bH);
      // Left
      ctx.moveTo(bX, bY + bH - cornerF);
      ctx.lineTo(bX, bY + cornerF);
      ctx.stroke();

      // Delicate corner flourishes
      [
        { cx: bX, cy: bY, sx: 1, sy: 1 },
        { cx: bX + bW, cy: bY, sx: -1, sy: 1 },
        { cx: bX + bW, cy: bY + bH, sx: -1, sy: -1 },
        { cx: bX, cy: bY + bH, sx: 1, sy: -1 },
      ].forEach(({ cx, cy, sx, sy }) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(sx, sy);
        ctx.beginPath();
        // Leaf/petal arc
        ctx.moveTo(0, cornerF);
        ctx.bezierCurveTo(cornerF * 0.4, cornerF * 0.8, cornerF * 0.8, cornerF * 0.4, cornerF, 0);
        ctx.bezierCurveTo(cornerF * 0.5, cornerF * 0.2, cornerF * 0.2, cornerF * 0.5, 0, cornerF);
        ctx.stroke();
        // Small inner bud circle
        ctx.beginPath();
        ctx.arc(cornerF * 0.4, cornerF * 0.4, Math.max(1, strokeW * 0.9), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      break;
    }

    case 'sawtooth': {
      // Zigzag security seal border
      const toothW = Math.min(bW * 0.06, bH * 0.06, 3 * scaleFactor);
      const numX = Math.max(4, Math.floor(bW / toothW));
      const stepX = bW / numX;
      const numY = Math.max(4, Math.floor(bH / toothW));
      const stepY = bH / numY;

      ctx.beginPath();
      // Top
      ctx.moveTo(bX, bY);
      for (let i = 0; i < numX; i++) {
        ctx.lineTo(bX + (i + 0.5) * stepX, bY + (i % 2 === 0 ? toothW : 0));
        ctx.lineTo(bX + (i + 1) * stepX, bY);
      }
      // Right
      for (let j = 0; j < numY; j++) {
        ctx.lineTo(bX + bW - (j % 2 === 0 ? toothW : 0), bY + (j + 0.5) * stepY);
        ctx.lineTo(bX + bW, bY + (j + 1) * stepY);
      }
      // Bottom
      for (let i = numX - 1; i >= 0; i--) {
        ctx.lineTo(bX + (i + 0.5) * stepX, bY + bH - (i % 2 === 0 ? toothW : 0));
        ctx.lineTo(bX + i * stepX, bY + bH);
      }
      // Left
      for (let j = numY - 1; j >= 0; j--) {
        ctx.lineTo(bX + (j % 2 === 0 ? toothW : 0), bY + (j + 0.5) * stepY);
        ctx.lineTo(bX, bY + j * stepY);
      }
      ctx.closePath();
      ctx.stroke();
      break;
    }

    case 'hazard': {
      // Industrial safety hazard warning stripes (alternating diagonal blocks)
      const barH = Math.max(3 * scaleFactor, Math.min(6 * scaleFactor, bH * 0.14));
      // Top hazard bar
      ctx.save();
      ctx.beginPath();
      ctx.rect(bX, bY, bW, barH);
      ctx.clip();
      ctx.strokeStyle = borderEl.color || '#000000';
      ctx.lineWidth = strokeW * 2.5;
      for (let sx = -barH; sx < bW + barH; sx += barH * 0.9) {
        ctx.beginPath();
        ctx.moveTo(bX + sx, bY);
        ctx.lineTo(bX + sx + barH, bY + barH);
        ctx.stroke();
      }
      ctx.restore();

      // Bottom hazard bar
      ctx.save();
      ctx.beginPath();
      ctx.rect(bX, bY + bH - barH, bW, barH);
      ctx.clip();
      ctx.strokeStyle = borderEl.color || '#000000';
      ctx.lineWidth = strokeW * 2.5;
      for (let sx = -barH; sx < bW + barH; sx += barH * 0.9) {
        ctx.beginPath();
        ctx.moveTo(bX + sx, bY + bH - barH);
        ctx.lineTo(bX + sx + barH, bY + bH);
        ctx.stroke();
      }
      ctx.restore();

      // Outer boundary and divider lines
      ctx.beginPath();
      ctx.rect(bX, bY, bW, bH);
      ctx.moveTo(bX, bY + barH);
      ctx.lineTo(bX + bW, bY + barH);
      ctx.moveTo(bX, bY + bH - barH);
      ctx.lineTo(bX + bW, bY + bH - barH);
      ctx.stroke();
      break;
    }

    case 'corner-brackets': {
      // Modern high-tech corner brackets: ┌ ┐ └ ┘
      const armLen = Math.min(bW * 0.28, bH * 0.28, 12 * scaleFactor);
      ctx.lineWidth = Math.max(1.5, strokeW * 1.5);

      ctx.beginPath();
      // Top-Left
      ctx.moveTo(bX, bY + armLen);
      ctx.lineTo(bX, bY);
      ctx.lineTo(bX + armLen, bY);

      // Top-Right
      ctx.moveTo(bX + bW - armLen, bY);
      ctx.lineTo(bX + bW, bY);
      ctx.lineTo(bX + bW, bY + armLen);

      // Bottom-Right
      ctx.moveTo(bX + bW, bY + bH - armLen);
      ctx.lineTo(bX + bW, bY + bH);
      ctx.lineTo(bX + bW - armLen, bY + bH);

      // Bottom-Left
      ctx.moveTo(bX + armLen, bY + bH);
      ctx.lineTo(bX, bY + bH);
      ctx.lineTo(bX, bY + bH - armLen);
      ctx.stroke();

      // Delicate inner crosshair dots at bracket corners
      const dotOffset = armLen * 0.35;
      const dotRadius = Math.max(1, strokeW * 0.8);
      [
        { cx: bX + dotOffset, cy: bY + dotOffset },
        { cx: bX + bW - dotOffset, cy: bY + dotOffset },
        { cx: bX + bW - dotOffset, cy: bY + bH - dotOffset },
        { cx: bX + dotOffset, cy: bY + bH - dotOffset },
      ].forEach((d) => {
        ctx.beginPath();
        ctx.arc(d.cx, d.cy, dotRadius, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }

    case 'coupon': {
      // Coupon / voucher border with side cutout notches and dashed line
      const notchR = Math.min(bW * 0.1, bH * 0.16, 5 * scaleFactor);
      const midY = bY + bH / 2;

      ctx.setLineDash([strokeW * 3.5, strokeW * 2]);
      ctx.beginPath();
      // Top
      ctx.moveTo(bX, bY);
      ctx.lineTo(bX + bW, bY);
      // Right down to notch
      ctx.lineTo(bX + bW, midY - notchR);
      ctx.arc(bX + bW, midY, notchR, -Math.PI / 2, Math.PI / 2, true);
      ctx.lineTo(bX + bW, bY + bH);
      // Bottom
      ctx.lineTo(bX, bY + bH);
      // Left up to notch
      ctx.lineTo(bX, midY + notchR);
      ctx.arc(bX, midY, notchR, Math.PI / 2, -Math.PI / 2, true);
      ctx.closePath();
      ctx.stroke();

      // Scissor or dash separator across notch line
      if (bW > notchR * 2 + 6) {
        ctx.setLineDash([strokeW * 2, strokeW * 3]);
        ctx.beginPath();
        ctx.moveTo(bX + notchR + 2, midY);
        ctx.lineTo(bX + bW - notchR - 2, midY);
        ctx.stroke();
      }
      break;
    }

    case 'receipt-tear': {
      // Thermal receipt with perforated saw-tooth cut line at top and bottom
      const zigW = Math.max(1, Math.min(3 * scaleFactor, bW / 16));
      const numTeeth = Math.max(4, Math.floor(bW / zigW));
      const actualZig = bW / numTeeth;

      ctx.beginPath();
      // Top jagged tear line
      ctx.moveTo(bX, bY);
      for (let i = 0; i < numTeeth; i++) {
        const apexY = i % 2 === 0 ? bY + zigW : bY;
        ctx.lineTo(bX + (i + 0.5) * actualZig, apexY);
        ctx.lineTo(bX + (i + 1) * actualZig, bY);
      }
      // Right edge
      ctx.lineTo(bX + bW, bY + bH);
      // Bottom jagged tear line
      for (let i = numTeeth - 1; i >= 0; i--) {
        const apexY = i % 2 === 0 ? bY + bH - zigW : bY + bH;
        ctx.lineTo(bX + (i + 0.5) * actualZig, apexY);
        ctx.lineTo(bX + i * actualZig, bY + bH);
      }
      // Left edge
      ctx.closePath();
      ctx.stroke();
      break;
    }

    case 'diamond-chain': {
      // Delicate repeating diamond chain along the perimeter
      const dSize = Math.min(4 * scaleFactor, Math.min(bW, bH) * 0.1);
      const nX = Math.max(3, Math.floor(bW / (dSize * 1.5)));
      const sX = bW / nX;
      const nY = Math.max(3, Math.floor(bH / (dSize * 1.5)));
      const sY = bH / nY;

      // Draw continuous outer guide line
      ctx.strokeRect(bX, bY, bW, bH);

      // Draw diamond markers
      const drawDiamond = (cx: number, cy: number, r: number) => {
        ctx.beginPath();
        ctx.moveTo(cx, cy - r);
        ctx.lineTo(cx + r, cy);
        ctx.lineTo(cx, cy + r);
        ctx.lineTo(cx - r, cy);
        ctx.closePath();
        ctx.fill();
      };

      const r = dSize * 0.45;
      // Top and bottom diamonds
      for (let i = 0; i <= nX; i++) {
        drawDiamond(bX + i * sX, bY, r);
        drawDiamond(bX + i * sX, bY + bH, r);
      }
      // Left and right diamonds
      for (let j = 1; j < nY; j++) {
        drawDiamond(bX, bY + j * sY, r);
        drawDiamond(bX + bW, bY + j * sY, r);
      }
      break;
    }

    case 'bar-frame': {
      // Bold pharmacy / logistics header & footer bar with thin side framing
      const barHeight = Math.max(4 * scaleFactor, Math.min(8 * scaleFactor, bH * 0.16));

      // Solid header bar
      ctx.fillRect(bX, bY, bW, barHeight);
      // Solid footer bar
      ctx.fillRect(bX, bY + bH - barHeight, bW, barHeight);

      // Double thin vertical side borders
      ctx.lineWidth = Math.max(1, strokeW * 0.8);
      ctx.beginPath();
      // Outer box
      ctx.rect(bX, bY, bW, bH);
      // Inset box
      const inGap = 2 * scaleFactor;
      const innerW = bW - inGap * 2;
      const innerH = bH - barHeight * 2 - inGap * 2;
      if (innerW > 2 && innerH > 2) {
        ctx.rect(bX + inGap, bY + barHeight + inGap, innerW, innerH);
      }
      ctx.stroke();
      break;
    }

    case 'art-deco': {
      // Elegant stepped vintage corners (1920s Art Deco geometric frame)
      const cStep = Math.min(bW * 0.22, bH * 0.22, 9 * scaleFactor);
      const half = cStep * 0.5;

      ctx.beginPath();
      // Outer perimeter with stepped corners
      ctx.moveTo(bX + cStep, bY);
      ctx.lineTo(bX + bW - cStep, bY);
      // Top-right step
      ctx.lineTo(bX + bW - cStep, bY + half);
      ctx.lineTo(bX + bW - half, bY + half);
      ctx.lineTo(bX + bW - half, bY + cStep);
      ctx.lineTo(bX + bW, bY + cStep);
      // Right edge
      ctx.lineTo(bX + bW, bY + bH - cStep);
      // Bottom-right step
      ctx.lineTo(bX + bW - half, bY + bH - cStep);
      ctx.lineTo(bX + bW - half, bY + bH - half);
      ctx.lineTo(bX + bW - cStep, bY + bH - half);
      ctx.lineTo(bX + bW - cStep, bY + bH);
      // Bottom edge
      ctx.lineTo(bX + cStep, bY + bH);
      // Bottom-left step
      ctx.lineTo(bX + cStep, bY + bH - half);
      ctx.lineTo(bX + half, bY + bH - half);
      ctx.lineTo(bX + half, bY + bH - cStep);
      ctx.lineTo(bX, bY + bH - cStep);
      // Left edge
      ctx.lineTo(bX, bY + cStep);
      // Top-left step
      ctx.lineTo(bX + half, bY + cStep);
      ctx.lineTo(bX + half, bY + half);
      ctx.lineTo(bX + cStep, bY + half);
      ctx.closePath();
      ctx.stroke();

      // Inner inset rectangle
      const inPad = cStep * 0.7;
      if (bW > inPad * 2 + 2 && bH > inPad * 2 + 2) {
        ctx.strokeRect(bX + inPad, bY + inPad, bW - inPad * 2, bH - inPad * 2);
      }
      break;
    }

    case 'solid':
    default: {
      ctx.beginPath();
      if (bRadius > 0 && ctx.roundRect) {
        ctx.roundRect(bX, bY, bW, bH, bRadius);
      } else {
        ctx.rect(bX, bY, bW, bH);
      }
      ctx.stroke();
      break;
    }
  }

  ctx.restore();
}
