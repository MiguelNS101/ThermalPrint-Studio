export interface BorderPreset {
  id: string;
  name: string;
  style:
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
  defaultStrokeWidth: number; // in mm
  defaultPadding: number; // in mm
  description: string;
}

export const BORDER_PRESETS: BorderPreset[] = [
  {
    id: 'border-solid-clean',
    name: 'Linha Simples Fina',
    style: 'solid',
    defaultStrokeWidth: 0.5,
    defaultPadding: 1.5,
    description: 'Moldura minimalista e nítida para qualquer etiqueta'
  },
  {
    id: 'border-solid-thick',
    name: 'Borda Marcante',
    style: 'solid',
    defaultStrokeWidth: 1.2,
    defaultPadding: 1.5,
    description: 'Borda preta densa para destacar avisos e tags'
  },
  {
    id: 'border-double',
    name: 'Moldura Dupla Clássica',
    style: 'double',
    defaultStrokeWidth: 0.8,
    defaultPadding: 2,
    description: 'Elegante para produtos gourmet, cosméticos e artesanato'
  },
  {
    id: 'border-dashed',
    name: 'Linha Tracejada (Cupom)',
    style: 'dashed',
    defaultStrokeWidth: 0.6,
    defaultPadding: 1.5,
    description: 'Ideal para vales, cupons de desconto e destacáveis'
  },
  {
    id: 'border-dotted',
    name: 'Pontilhada Delicada',
    style: 'dotted',
    defaultStrokeWidth: 0.6,
    defaultPadding: 1.5,
    description: 'Suave para mimos, lembrancinhas e confeitaria'
  },
  {
    id: 'border-stitch',
    name: 'Estilo Costura (Stitch)',
    style: 'stitch',
    defaultStrokeWidth: 0.5,
    defaultPadding: 2,
    description: 'Perfeita para roupas, tecidos e ateliê feito à mão'
  },
  {
    id: 'border-postage',
    name: 'Selo Postal / Filatélico',
    style: 'postage',
    defaultStrokeWidth: 0.6,
    defaultPadding: 2.5,
    description: 'Borda com furos perfurados como selos postais retrô'
  },
  {
    id: 'border-industrial',
    name: 'Cantos Chanfrados Industrial',
    style: 'industrial',
    defaultStrokeWidth: 0.8,
    defaultPadding: 2,
    description: 'Ideal para logística, cabos, eletrônicos e almoxarifado'
  },
  {
    id: 'border-vintage',
    name: 'Ornamental / Art Déco',
    style: 'vintage',
    defaultStrokeWidth: 0.7,
    defaultPadding: 2,
    description: 'Moldura sofisticada com cantos geométricos e losangos para velas e jóias'
  },
  {
    id: 'border-scalloped',
    name: 'Confeitaria / Ondulada',
    style: 'scalloped',
    defaultStrokeWidth: 0.8,
    defaultPadding: 2,
    description: 'Borda com acabamento em ondas rendadas para doces e mimos'
  },
  {
    id: 'border-ticket',
    name: 'Ticket / Ingresso (Picote)',
    style: 'ticket',
    defaultStrokeWidth: 0.7,
    defaultPadding: 2,
    description: 'Entalhes em meia-lua nas laterais e linha divisória destacável'
  },
  {
    id: 'border-certificate',
    name: 'Certificado & Diploma',
    style: 'certificate',
    defaultStrokeWidth: 0.8,
    defaultPadding: 2.2,
    description: 'Dupla linha formal com blocos quadrados sólidos nos 4 cantos'
  },
  {
    id: 'border-floral',
    name: 'Florais & Rococó',
    style: 'floral',
    defaultStrokeWidth: 0.6,
    defaultPadding: 2,
    description: 'Cantos com arabescos delicados para cosméticos botânicos e noivas'
  },
  {
    id: 'border-sawtooth',
    name: 'Dentes de Serra / Lacre',
    style: 'sawtooth',
    defaultStrokeWidth: 0.8,
    defaultPadding: 1.8,
    description: 'Bordas em zigue-zague para lacres de segurança e garantia void'
  },
  {
    id: 'border-heavy-frame',
    name: 'Quadro Encorpado / Aviso',
    style: 'double',
    defaultStrokeWidth: 1.4,
    defaultPadding: 1.8,
    description: 'Borda dupla grossa para destaque máximo de advertências e lotes'
  },
  {
    id: 'border-delicate-stitch',
    name: 'Pesponto Duplo Têxtil',
    style: 'stitch',
    defaultStrokeWidth: 0.4,
    defaultPadding: 2.2,
    description: 'Linha de costura artesanal perfeita para confecção e crochê'
  },
  {
    id: 'border-coupon-dashed',
    name: 'Destaque Cupom / Vale-Brinde',
    style: 'dashed',
    defaultStrokeWidth: 0.8,
    defaultPadding: 1.5,
    description: 'Linhas tracejadas nítidas simulando cupom de desconto destacável'
  },
  {
    id: 'border-hazard',
    name: 'Alerta & Carga Perigosa (Hazard)',
    style: 'hazard',
    defaultStrokeWidth: 0.8,
    defaultPadding: 1.5,
    description: 'Faixas diagonais de segurança industrial para produtos frágeis e avisos'
  },
  {
    id: 'border-corner-brackets',
    name: 'Cantos Tech (Brackets)',
    style: 'corner-brackets',
    defaultStrokeWidth: 0.9,
    defaultPadding: 1.8,
    description: 'Moldura moderna aberta nos 4 cantos para eletrônicos e códigos de barras'
  },
  {
    id: 'border-coupon-notched',
    name: 'Cupom com Picote Lateral',
    style: 'coupon',
    defaultStrokeWidth: 0.7,
    defaultPadding: 2,
    description: 'Entalhes circulares e linha divisória pontilhada para vouchers e promoções'
  },
  {
    id: 'border-receipt-tear',
    name: 'Recibo Térmico (Rasgo Perfurado)',
    style: 'receipt-tear',
    defaultStrokeWidth: 0.8,
    defaultPadding: 1.8,
    description: 'Corte picotado em dentes de serra no topo e base como recibo fiscal'
  },
  {
    id: 'border-diamond-chain',
    name: 'Corrente de Losangos / Jóias',
    style: 'diamond-chain',
    defaultStrokeWidth: 0.6,
    defaultPadding: 2,
    description: 'Borda sofisticada com losangos geométricos para joalheria e confeitaria fina'
  },
  {
    id: 'border-bar-frame',
    name: 'Farmácia / Cabeçalho & Rodapé',
    style: 'bar-frame',
    defaultStrokeWidth: 0.8,
    defaultPadding: 1.5,
    description: 'Barras pretas sólidas superior e inferior para farmácia de manipulação e logística'
  },
  {
    id: 'border-art-deco',
    name: 'Art Déco Geométrico Luxo',
    style: 'art-deco',
    defaultStrokeWidth: 0.7,
    defaultPadding: 2.2,
    description: 'Cantos geométricos escalonados estilo vintage dos anos 1920 para velas e perfumes'
  }
];
