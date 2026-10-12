import React from 'react';
import { CanvasElement } from '../types/label';

interface RulerOverlayProps {
  widthMm: number;
  heightMm: number;
  pxPerMm: number;
  selectedElement: CanvasElement | null;
  cursorMm: { x: number; y: number } | null;
}

export const RulerOverlay: React.FC<RulerOverlayProps> = ({
  widthMm,
  heightMm,
  pxPerMm,
  selectedElement,
  cursorMm,
}) => {
  const rulerThickness = 20; // px
  const widthPx = Math.round(widthMm * pxPerMm);
  const heightPx = Math.round(heightMm * pxPerMm);

  // Generate ticks for Horizontal Ruler
  const horizontalTicks = [];
  for (let mm = 0; mm <= widthMm; mm += 1) {
    const x = mm * pxPerMm;
    const isMajor = mm % 10 === 0;
    const isMid = mm % 5 === 0 && !isMajor;
    const tickHeight = isMajor ? 12 : isMid ? 7 : 4;

    horizontalTicks.push(
      <g key={`h-${mm}`}>
        <line
          x1={x}
          y1={rulerThickness - tickHeight}
          x2={x}
          y2={rulerThickness}
          stroke="#9ca3af"
          strokeWidth={isMajor ? 1.2 : 0.8}
        />
        {isMajor && (
          <text
            x={x + 2}
            y={9}
            fontSize="8"
            fontFamily="monospace"
            fill="#4b5563"
            textAnchor="start"
          >
            {mm}
          </text>
        )}
      </g>
    );
  }

  // Generate ticks for Vertical Ruler
  const verticalTicks = [];
  for (let mm = 0; mm <= heightMm; mm += 1) {
    const y = mm * pxPerMm;
    const isMajor = mm % 10 === 0;
    const isMid = mm % 5 === 0 && !isMajor;
    const tickWidth = isMajor ? 12 : isMid ? 7 : 4;

    verticalTicks.push(
      <g key={`v-${mm}`}>
        <line
          x1={rulerThickness - tickWidth}
          y1={y}
          x2={rulerThickness}
          y2={y}
          stroke="#9ca3af"
          strokeWidth={isMajor ? 1.2 : 0.8}
        />
        {isMajor && (
          <text
            x={2}
            y={y + 8}
            fontSize="8"
            fontFamily="monospace"
            fill="#4b5563"
            textAnchor="start"
          >
            {mm}
          </text>
        )}
      </g>
    );
  }

  return (
    <>
      {/* Corner Box (Intersection) */}
      <div
        className="absolute z-20 flex items-center justify-center bg-neutral-200 border-r border-b border-neutral-300 select-none text-[9px] font-mono font-bold text-neutral-600"
        style={{
          width: rulerThickness,
          height: rulerThickness,
          top: -rulerThickness,
          left: -rulerThickness,
        }}
        title="Escala em milímetros (mm)"
      >
        mm
      </div>

      {/* Top Horizontal Ruler */}
      <div
        className="absolute z-10 bg-neutral-100 border-b border-neutral-300 select-none overflow-hidden"
        style={{
          top: -rulerThickness,
          left: 0,
          width: widthPx,
          height: rulerThickness,
        }}
      >
        <svg width={widthPx} height={rulerThickness} className="block pointer-events-none">
          {/* Selected Element Span Highlight */}
          {selectedElement && !selectedElement.hidden && (
            <rect
              x={selectedElement.x * pxPerMm}
              y={0}
              width={Math.max(1, selectedElement.width * pxPerMm)}
              height={rulerThickness}
              fill="rgba(59, 130, 246, 0.2)"
            />
          )}

          {horizontalTicks}

          {/* Cursor tracking indicator */}
          {cursorMm && cursorMm.x >= 0 && cursorMm.x <= widthMm && (
            <line
              x1={cursorMm.x * pxPerMm}
              y1={0}
              x2={cursorMm.x * pxPerMm}
              y2={rulerThickness}
              stroke="#ef4444"
              strokeWidth={1.5}
            />
          )}
        </svg>
      </div>

      {/* Left Vertical Ruler */}
      <div
        className="absolute z-10 bg-neutral-100 border-r border-neutral-300 select-none overflow-hidden"
        style={{
          top: 0,
          left: -rulerThickness,
          width: rulerThickness,
          height: heightPx,
        }}
      >
        <svg width={rulerThickness} height={heightPx} className="block pointer-events-none">
          {/* Selected Element Span Highlight */}
          {selectedElement && !selectedElement.hidden && (
            <rect
              x={0}
              y={selectedElement.y * pxPerMm}
              width={rulerThickness}
              height={Math.max(1, selectedElement.height * pxPerMm)}
              fill="rgba(59, 130, 246, 0.2)"
            />
          )}

          {verticalTicks}

          {/* Cursor tracking indicator */}
          {cursorMm && cursorMm.y >= 0 && cursorMm.y <= heightMm && (
            <line
              x1={0}
              y1={cursorMm.y * pxPerMm}
              x2={rulerThickness}
              y2={cursorMm.y * pxPerMm}
              stroke="#ef4444"
              strokeWidth={1.5}
            />
          )}
        </svg>
      </div>
    </>
  );
};
