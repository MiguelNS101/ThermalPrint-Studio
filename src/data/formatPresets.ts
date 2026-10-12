import { LabelFormatPreset } from '../types/label';

export const LABEL_FORMAT_PRESETS: LabelFormatPreset[] = [
  // --- Mini Rolos Térmicos Muito Comuns ---
  {
    id: 'preset-50x30',
    name: '50 × 30 mm',
    category: 'thermal-roll',
    widthMm: 50,
    heightMm: 30,
    shape: 'rounded',
    cornerRadiusMm: 2,
    description: 'Padrão mais popular de mini impressoras (Phomemo, PeriPage, Niimbot, FunPrint)'
  },
  {
    id: 'preset-40x30',
    name: '40 × 30 mm',
    category: 'thermal-roll',
    widthMm: 40,
    heightMm: 30,
    shape: 'rounded',
    cornerRadiusMm: 2,
    description: 'Ideal para alimentos, validade, potes pequenos e caixas'
  },
  {
    id: 'preset-40x20',
    name: '40 × 20 mm',
    category: 'thermal-roll',
    widthMm: 40,
    heightMm: 20,
    shape: 'rounded',
    cornerRadiusMm: 1.5,
    description: 'Compacto para preço, código de barras e estoque'
  },
  {
    id: 'preset-30x20',
    name: '30 × 20 mm',
    category: 'thermal-roll',
    widthMm: 30,
    heightMm: 20,
    shape: 'rounded',
    cornerRadiusMm: 1.5,
    description: 'Mini etiqueta para frascos, maquiagem e componentes'
  },
  {
    id: 'preset-57x30',
    name: '57 × 30 mm',
    category: 'thermal-roll',
    widthMm: 57,
    heightMm: 30,
    shape: 'rectangle',
    cornerRadiusMm: 0,
    description: 'Largura padrão de rolinhos de 58mm (cupom térmico)'
  },
  {
    id: 'preset-57x50',
    name: '57 × 50 mm',
    category: 'thermal-roll',
    widthMm: 57,
    heightMm: 50,
    shape: 'rounded',
    cornerRadiusMm: 2.5,
    description: 'Etiqueta quadrada média para informações detalhadas'
  },

  // --- Rolos Médios e Grandes ---
  {
    id: 'preset-80x50',
    name: '80 × 50 mm',
    category: 'thermal-roll',
    widthMm: 80,
    heightMm: 50,
    shape: 'rectangle',
    cornerRadiusMm: 1.5,
    description: 'Impressoras térmicas de 80mm e etiquetas de logística'
  },
  {
    id: 'preset-100x150',
    name: '100 × 150 mm (Envios)',
    category: 'thermal-roll',
    widthMm: 100,
    heightMm: 150,
    shape: 'rectangle',
    cornerRadiusMm: 0,
    description: 'Etiqueta padrão de frete (Mercado Livre, Shopee, Correios)'
  },

  // --- Redondos & Ovais (Die-Cut) ---
  {
    id: 'preset-round-40',
    name: 'Ø 40 mm (Redondo)',
    category: 'round',
    widthMm: 40,
    heightMm: 40,
    shape: 'circle',
    cornerRadiusMm: 20,
    description: 'Selo adesivo circular para embalagens, doces e sacolas'
  },
  {
    id: 'preset-round-50',
    name: 'Ø 50 mm (Redondo)',
    category: 'round',
    widthMm: 50,
    heightMm: 50,
    shape: 'circle',
    cornerRadiusMm: 25,
    description: 'Adesivo redondo grande para marcas e presentes'
  },
  {
    id: 'preset-oval-50x30',
    name: '50 × 30 mm (Oval)',
    category: 'round',
    widthMm: 50,
    heightMm: 30,
    shape: 'oval',
    cornerRadiusMm: 15,
    description: 'Etiqueta elíptica die-cut para potes de geléia, velas e mel'
  },
  {
    id: 'preset-oval-60x40',
    name: '60 × 40 mm (Oval)',
    category: 'round',
    widthMm: 60,
    heightMm: 40,
    shape: 'oval',
    cornerRadiusMm: 20,
    description: 'Formato oval clássico para cosméticos e garrafas artesanais'
  },

  // --- Especiais (Tags, Jóias & Cabos) ---
  {
    id: 'preset-tag-40x60',
    name: '40 × 60 mm (Tag Vestuário)',
    category: 'specialty',
    widthMm: 40,
    heightMm: 60,
    shape: 'tag',
    cornerRadiusMm: 4,
    description: 'Tag com ombros chanfrados e furo superior para roupas e calçados'
  },
  {
    id: 'preset-tag-50x70',
    name: '50 × 70 mm (Tag Grande com Furo)',
    category: 'specialty',
    widthMm: 50,
    heightMm: 70,
    shape: 'tag',
    cornerRadiusMm: 5,
    description: 'Etiqueta pendurável para malas, presentes e produtos premium'
  },
  {
    id: 'preset-badge-50x50',
    name: '50 × 50 mm (Arco / Brasão)',
    category: 'specialty',
    widthMm: 50,
    heightMm: 50,
    shape: 'badge',
    cornerRadiusMm: 4,
    description: 'Die-cut em formato de arco de topo arredondado para cervejas e doces'
  },
  {
    id: 'preset-jewelry',
    name: '70 × 12 mm (Jóias & Óculos Haltere)',
    category: 'specialty',
    widthMm: 70,
    heightMm: 12,
    shape: 'jewelry',
    cornerRadiusMm: 2,
    description: 'Tag haltere com abas duplas e ponte fina para anéis e armações'
  },
  {
    id: 'preset-cable',
    name: '60 × 25 mm (Cabos & Fios Bandeira)',
    category: 'specialty',
    widthMm: 60,
    heightMm: 25,
    shape: 'cable',
    cornerRadiusMm: 2,
    description: 'Bandeira T com cauda adesiva para identificação de redes e fios'
  },

  // --- Rolo Contínuo Sem Fim ---
  {
    id: 'preset-continuous-57x80',
    name: '57 × 80 mm (Contínuo)',
    category: 'continuous',
    widthMm: 57,
    heightMm: 80,
    shape: 'rectangle',
    cornerRadiusMm: 0,
    description: 'Papel contínuo sem corte prévio para listas e comprovantes'
  },

  // --- Folhas A4 Comuns ---
  {
    id: 'preset-a4-sheet',
    name: 'Folha A4 (Grade de Etiquetas)',
    category: 'sheet-a4',
    widthMm: 210,
    heightMm: 297,
    shape: 'rectangle',
    cornerRadiusMm: 0,
    description: 'Folha A4 inteira com repetição em grade de etiquetas para impressoras comuns'
  }
];
