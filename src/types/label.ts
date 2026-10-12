export type CanvasElementType = 'text' | 'image' | 'barcode' | 'qrcode' | 'icon' | 'border' | 'shape';

export type DitherMode = 'none' | 'threshold' | 'floyd-steinberg' | 'atkinson';

export type BarcodeFormat = 'CODE128' | 'EAN13' | 'UPC' | 'CODE39' | 'ITF14';

export type LabelShape =
  | 'rectangle'
  | 'rounded'
  | 'circle'
  | 'oval'
  | 'tag'
  | 'jewelry'
  | 'cable'
  | 'badge';

export interface BaseElement {
  id: string;
  type: CanvasElementType;
  x: number; // in mm
  y: number; // in mm
  width: number; // in mm
  height: number; // in mm
  rotation: number; // degrees 0-360
  opacity: number; // 0-1
  locked: boolean;
  hidden: boolean;
  zIndex: number;
}

export interface TextElement extends BaseElement {
  type: 'text';
  text: string;
  fontFamily: string;
  fontSize: number; // in pt
  fontWeight: 'normal' | 'bold' | '600' | '800';
  fontStyle: 'normal' | 'italic';
  textAlign: 'left' | 'center' | 'right';
  color: string;
  letterSpacing: number;
  lineHeight: number;
  wrap: boolean;
}

export interface ImageElement extends BaseElement {
  type: 'image';
  src: string; // base64 or object URL
  originalSrc: string; // original clean base64
  name?: string;
  ditherMode: DitherMode;
  thresholdVal: number; // 0 - 255
  invert: boolean;
  removeBg: boolean;
  brightness: number; // -100 to 100
  contrast: number; // -100 to 100
}

export interface BarcodeElement extends BaseElement {
  type: 'barcode';
  data: string;
  format: BarcodeFormat;
  showText: boolean;
  lineColor: string;
}

export interface QrCodeElement extends BaseElement {
  type: 'qrcode';
  data: string;
  errorCorrectionLevel: 'L' | 'M' | 'Q' | 'H';
  color: string;
  bgColor: string;
}

export interface IconElement extends BaseElement {
  type: 'icon';
  iconId: string;
  category: string;
  svgContent: string;
  color: string;
}

export interface BorderElement extends BaseElement {
  type: 'border';
  borderStyle:
    | 'solid'
    | 'dashed'
    | 'dotted'
    | 'double'
    | 'vintage'
    | 'scalloped'
    | 'stitch'
    | 'postage'
    | 'industrial'
    | 'ticket'
    | 'floral'
    | 'certificate'
    | 'sawtooth'
    | 'hazard'
    | 'corner-brackets'
    | 'coupon'
    | 'receipt-tear'
    | 'diamond-chain'
    | 'bar-frame'
    | 'art-deco';
  strokeWidth: number; // in mm
  color: string;
  cornerRadius: number; // in mm
  padding: number; // in mm from edge
}

export interface ShapeElement extends BaseElement {
  type: 'shape';
  shapeType: 'rect' | 'circle' | 'line' | 'star' | 'badge' | 'arrow';
  fill: string;
  stroke: string;
  strokeWidth: number;
}

export type CanvasElement =
  | TextElement
  | ImageElement
  | BarcodeElement
  | QrCodeElement
  | IconElement
  | BorderElement
  | ShapeElement;

export interface LabelFormatPreset {
  id: string;
  name: string;
  category: 'thermal-roll' | 'continuous' | 'round' | 'specialty' | 'sheet-a4';
  widthMm: number;
  heightMm: number;
  shape: LabelShape;
  cornerRadiusMm: number;
  description: string;
}

export interface LabelProject {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  widthMm: number;
  heightMm: number;
  shape: LabelShape;
  cornerRadiusMm: number;
  bgColor: string;
  elements: CanvasElement[];
  previewThumbnail: string; // base64 dataUrl
  category?: string;
}

export interface AlignmentGuide {
  type: 'horizontal' | 'vertical';
  position: number;
}
