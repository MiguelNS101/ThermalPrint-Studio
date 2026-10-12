export interface IconDefinition {
  id: string;
  name: string;
  category: string;
  viewBox: string;
  svgPath: string; // Inner SVG path or elements
}

export const ICON_CATEGORIES = [
  'Todos',
  'Loja & Varejo',
  'Redes & Contato',
  'Logística & Envio',
  'Alimentos & Cozinha',
  'Feito à Mão & Moda',
  'Símbolos & Selos'
] as const;

export const ICON_LIBRARY: IconDefinition[] = [
  // --- Loja & Varejo ---
  {
    id: 'price-tag',
    name: 'Tag de Preço',
    category: 'Loja & Varejo',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8 8a2 2 0 0 0 2.828 0l7.172-7.172a2 2 0 0 0 0-2.828l-8-8zM7 8a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z"/>'
  },
  {
    id: 'shopping-bag',
    name: 'Sacola de Compras',
    category: 'Loja & Varejo',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M6 6V4a4 4 0 0 1 8 0v2h5a1 1 0 0 1 1 1.05l-1.5 13A2 2 0 0 1 16.51 22H7.49a2 2 0 0 1-1.99-1.95L4 7.05A1 1 0 0 1 5 6h1zm2 0h4V4a2 2 0 0 0-4 0v2zm-2 2l1.3 11.3a.5.5 0 0 0 .5.45h9.4a.5.5 0 0 0 .5-.45L19 8H6z"/>'
  },
  {
    id: 'shopping-cart',
    name: 'Carrinho de Compras',
    category: 'Loja & Varejo',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M3 3h2l2.6 11.6A2 2 0 0 0 9.55 16H18a2 2 0 0 0 1.95-1.55L21.5 7H6M9 20a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm9 0a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0z"/>'
  },
  {
    id: 'gift-box',
    name: 'Presente / Mimo',
    category: 'Loja & Varejo',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M20 12v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-9m18-4v3a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h18a1 1 0 0 1 1 1zm-9-5c-2.5 0-3.5 2.5-1 4h2V3zm-2 0c2.5 0 3.5 2.5 1 4h-2V3zM12 7v15"/>'
  },
  {
    id: 'discount-percent',
    name: 'Desconto %',
    category: 'Loja & Varejo',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M19 5L5 19m4-11a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zm11 11a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
  },
  {
    id: 'star-badge',
    name: 'Estrela Destaque',
    category: 'Loja & Varejo',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>'
  },
  {
    id: 'diamond-gem',
    name: 'Qualidade Diamante',
    category: 'Loja & Varejo',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M6 3h12l4 7-10 11L2 10l4-7zm1.5 2L4.5 9h3.75L9.5 5H7.5zm4 0h-1l-1.25 4h3.5L11.5 5zm2 0h-1l1.25 4h3.75l-3-4zM4.1 11l7.9 8.7 7.9-8.7H4.1z"/>'
  },
  {
    id: 'seal-badge',
    name: 'Selo Garantia',
    category: 'Loja & Varejo',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M12 2l2.4 2.2 3.2-.6 1.4 2.9 3.2.8.2 3.3 2.5 2.1-1.2 3.1 1.5 2.9-2.6 2-1 3.1-3.3.4-1.6 2.8L12 22l-2.4-2.2-3.2.6-1.4-2.9-3.2-.8-.2-3.3-2.5-2.1 1.2-3.1-1.5-2.9 2.6-2 1-3.1 3.3-.4L9.6 4.2 12 2zm-1 13.5l6-6-1.4-1.4-4.6 4.6-2.6-2.6-1.4 1.4 4 4z"/>'
  },

  // --- Redes Sociais & Contato ---
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    category: 'Redes & Contato',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm0 18.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.19 8.19 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.23 8.23zm4.52-6.17c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.39-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.15.17-.25.25-.41.08-.17.04-.31-.02-.44-.06-.12-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1 0 1.24.9 2.44 1.03 2.61.12.17 1.77 2.7 4.29 3.79.6.26 1.07.41 1.43.53.6.19 1.15.16 1.58.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.14-1.18-.06-.12-.23-.19-.48-.31z"/>'
  },
  {
    id: 'instagram',
    name: 'Instagram',
    category: 'Redes & Contato',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>'
  },
  {
    id: 'pix-logo',
    name: 'Logo PIX',
    category: 'Redes & Contato',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M9.6 5.8l-4.4 4.4a2.6 2.6 0 0 0 0 3.6l4.4 4.4a2.6 2.6 0 0 0 3.6 0l4.4-4.4a2.6 2.6 0 0 0 0-3.6l-4.4-4.4a2.6 2.6 0 0 0-3.6 0zm-2.8 5.6l3.4-3.4a1 1 0 0 1 1.4 0l3.4 3.4a1 1 0 0 1 0 1.4l-3.4 3.4a1 1 0 0 1-1.4 0l-3.4-3.4a1 1 0 0 1 0-1.4zM2.8 11.2l2.1-2.1-1.4-1.4L1.4 9.8a3.1 3.1 0 0 0 0 4.4l2.1 2.1 1.4-1.4-2.1-2.1a1.2 1.2 0 0 1 0-1.6zm18.4 0l-2.1-2.1 1.4-1.4 2.1 2.1a3.1 3.1 0 0 1 0 4.4l-2.1 2.1-1.4-1.4 2.1-2.1a1.2 1.2 0 0 0 0-1.6z"/>'
  },
  {
    id: 'phone-call',
    name: 'Telefone',
    category: 'Redes & Contato',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.02-.24c1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57.11.35.03.74-.24 1.02l-2.21 2.2z"/>'
  },
  {
    id: 'location-pin',
    name: 'Endereço / Localização',
    category: 'Redes & Contato',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/>'
  },
  {
    id: 'email-envelope',
    name: 'Email / Mensagem',
    category: 'Redes & Contato',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>'
  },
  {
    id: 'globe-web',
    name: 'Website / Internet',
    category: 'Redes & Contato',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm7.93 9h-3.95a15.65 15.65 0 0 0-1.37-5.06A8.02 8.02 0 0 1 19.93 11zm-5.96 0h-3.94a13.9 13.9 0 0 1 1.97-5.35c.78 1.62 1.48 3.42 1.97 5.35zm-5.94 2h3.94a13.9 13.9 0 0 1-1.97 5.35c-.78-1.62-1.48-3.42-1.97-5.35zm-1.97-2h-3.95a8.02 8.02 0 0 1 5.32-5.06A15.65 15.65 0 0 0 6.06 11zm-3.95 2h3.95a15.65 15.65 0 0 0 1.37 5.06A8.02 8.02 0 0 1 4.07 13zm11.95 0h3.95a8.02 8.02 0 0 1-5.32 5.06 15.65 15.65 0 0 0 1.37-5.06z"/>'
  },

  // --- Logística & Envio ---
  {
    id: 'fragile-glass',
    name: 'Frágil (Taça)',
    category: 'Logística & Envio',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M7 2v8a5 5 0 0 0 4 4.9V19H8v2h8v-2h-3v-4.1A5 5 0 0 0 17 10V2H7zm8 2v2l-3 3 1.5 1.5L12 12V2h3zM9 4h1.5v5.5l1.5-1.5-1.5-1.5V4H9z"/>'
  },
  {
    id: 'this-side-up',
    name: 'Este Lado Para Cima',
    category: 'Logística & Envio',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M7 3l-4 4h3v9h2V7h3L7 3zm10 0l-4 4h3v9h2V7h3l-4-4zM4 19h16v2H4v-2z"/>'
  },
  {
    id: 'umbrella-dry',
    name: 'Manter Seco (Chuva)',
    category: 'Logística & Envio',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12h9v7a2 2 0 1 0 4 0h-2a0 0 0 0 1 0 0v-7h9c0-5.52-4.48-10-10-10zm0 2c4.08 0 7.45 3.05 7.92 7H4.08C4.55 7.05 7.92 4 12 4z"/>'
  },
  {
    id: 'recycle-arrows',
    name: 'Reciclável',
    category: 'Logística & Envio',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M7 3l4 3.5L7 10V7H4c0 3.31 2.69 6 6 6v2c-4.42 0-8-3.58-8-8h2V3zm10 4V4h2c4.42 0 8 3.58 8 8h-2c0-3.31-2.69-6-6-6h-3V3l-4 3.5 4 3.5zm-5 10v-3l4 3.5-4 3.5v-2c-3.31 0-6-2.69-6-6h2c0 2.21 1.79 4 4 4z"/>'
  },
  {
    id: 'delivery-truck',
    name: 'Caminhão de Entrega',
    category: 'Logística & Envio',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M1 4h14v10H1V4zm14 3h4l3 4v3h-2a3 3 0 0 1-6 0h-3V7zM6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm12 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/>'
  },
  {
    id: 'shipping-box',
    name: 'Caixa de Envio',
    category: 'Logística & Envio',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>'
  },

  // --- Alimentos & Cozinha ---
  {
    id: 'coffee-cup',
    name: 'Xícara de Café',
    category: 'Alimentos & Cozinha',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M2 5v9c0 3 2.5 5.5 5.5 5.5h5c3 0 5.5-2.5 5.5-5.5V5H2zm16 2h1a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-1V7zm-14 2h12v5c0 2-1.5 3.5-3.5 3.5h-5C5.5 17.5 4 16 4 14V9zm-2 12h18v2H2v-2z"/>'
  },
  {
    id: 'organic-leaf',
    name: 'Folha / 100% Orgânico',
    category: 'Alimentos & Cozinha',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M17 2C10 2 5 7 5 14c0 3 2 5 5 5 7 0 12-5 12-12 0-2.5-2.5-5-5-5zm-2 15c-2.5 0-4-1.5-4-3 0-4 4-7 7-7 .5 3-.5 8.5-3 10zM3 21c2-3 4-4 7-4"/>'
  },
  {
    id: 'bakery-bread',
    name: 'Pão / Padaria',
    category: 'Alimentos & Cozinha',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M19 8c-1.5-2.5-4.5-4-8-4S4.5 5.5 3 8C1 11.5 1 17 3 19c2 2 6 2 8 2s6 0 8-2c2-2 2-7.5 0-11zm-8 10c-3 0-6-.5-7-1.5-1-1-.5-4.5 1-7 .5-.8 1.5-1.5 3-2 1 1.5 2 3.5 3 6.5zm2 0c1-3 2-5 3-6.5 1.5.5 2.5 1.2 3 2 1.5 2.5 2 6 1 7-1 1-4 1.5-7 1.5z"/>'
  },
  {
    id: 'fire-spicy',
    name: 'Pimenta / Fogo',
    category: 'Alimentos & Cozinha',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M12 2c.5 3-1.5 5-2 7 1.5-1 3.5-1.5 5-1 0 3-1.5 5.5-3 7 3-1 4-3 4-3s.5 2-.5 4.5c-1 2.5-3 4.5-6.5 4.5C5 21 3 17.5 3 14c0-4 3.5-7.5 7-10 1 2 1.5 4 .5 6 1-1.5 2-4.5 1.5-8z"/>'
  },
  {
    id: 'snowflake-cold',
    name: 'Gelo / Manter Gelado',
    category: 'Alimentos & Cozinha',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M11 2v3.1l-2-2-1.4 1.4 2.8 2.8-1.4.7L6 5.8 4.6 7.2l2.2 2.2H3.7v2H7l-1.5 1.5 1.4 1.4 2.1-2.1v2.1l-2.8 2.8 1.4 1.4 2-2V22h2v-3.1l2 2 1.4-1.4-2.8-2.8 1.4-.7 3 2.2 1.4-1.4-2.2-2.2h3.1v-2H17l1.5-1.5-1.4-1.4-2.1 2.1v-2.1l2.8-2.8-1.4-1.4-2 2V2h-2z"/>'
  },

  // --- Feito à Mão & Moda ---
  {
    id: 'heart-handmade',
    name: 'Coração / Com Amor',
    category: 'Feito à Mão & Moda',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>'
  },
  {
    id: 'scissors-craft',
    name: 'Tesoura / Costura',
    category: 'Feito à Mão & Moda',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M6 4a3 3 0 1 0 2.2 5.06l3.4 3.4L8.2 15.94A3 3 0 1 0 9.8 17.8l3.2-3.8 6.4 7.6 1.6-1.4L6 4zm-1 3.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm0 13a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm16-16.1l-7.4 8.8 1.6 1.4 7.4-8.8-1.6-1.4z"/>'
  },
  {
    id: 'hanger-fashion',
    name: 'Cabide / Moda',
    category: 'Feito à Mão & Moda',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M12 2a3 3 0 0 0-3 3c0 1.3.8 2.4 2 2.8V9L1 15v3h22v-3L13 9V7.8c.6-.3 1-.9 1-1.8a2 2 0 0 0-2-2zm0 14.5L4 16l8-4.8 8 4.8-8 .5z"/>'
  },
  {
    id: 'flower-floral',
    name: 'Flor Delicada',
    category: 'Feito à Mão & Moda',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm0-7a3.5 3.5 0 0 0-3.5 3.5c0 1.2.6 2.3 1.5 2.9A4.98 4.98 0 0 0 7 12a4.98 4.98 0 0 0 3 1.4c-.9.6-1.5 1.7-1.5 2.9a3.5 3.5 0 0 0 7 0c0-1.2-.6-2.3-1.5-2.9 1.8-.4 3-2 3-3.4 0-1.4-1.2-3-3-3.4.9-.6 1.5-1.7 1.5-2.9A3.5 3.5 0 0 0 12 2z"/>'
  },
  {
    id: 'ribbon-bow',
    name: 'Laço de Presente',
    category: 'Feito à Mão & Moda',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M12 11c-1 0-2 .8-2 2s1 2 2 2 2-.8 2-2-1-2-2-2zm-3-2c-2.5-2-6-3-7-1s.5 4.5 3 6c-2.5 1.5-4 4-3 6s4.5 1 7-1l1.5-2-1.5-8zm6 0l-1.5 8 1.5 2c2.5 2 6 3 7 1s-.5-4.5-3-6c2.5-1.5 4-4 3-6s-4.5-1-7 1z"/>'
  },

  // --- Símbolos & Selos ---
  {
    id: 'verified-check',
    name: 'Verificado / Aprovado',
    category: 'Símbolos & Selos',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M12 2L9.5 4.5 6 4l-.5 3.5L2 9.5 4 12l-2 2.5 3.5 2 .5 3.5 3.5-.5L12 22l2.5-2.5 3.5.5.5-3.5 3.5-2L20 12l2-2.5-3.5-2-.5-3.5-3.5.5L12 2zm-1.5 14l-4-4 1.4-1.4 2.6 2.6 6.6-6.6 1.4 1.4-8 8z"/>'
  },
  {
    id: 'crown-premium',
    name: 'Coroa / Premium',
    category: 'Símbolos & Selos',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M5 19h14v2H5v-2zm14-12l-3.5 6L12 4 8.5 13 5 7l-2 10h18l-2-10z"/>'
  },
  {
    id: 'clock-time',
    name: 'Relógio / Validade',
    category: 'Símbolos & Selos',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm1 11h-4v-2h2V7h2v6z"/>'
  },
  {
    id: 'warning-triangle',
    name: 'Atenção / Cuidado',
    category: 'Símbolos & Selos',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/>'
  },
  {
    id: 'prohibited-circle',
    name: 'Proibido / Não Fazer',
    category: 'Símbolos & Selos',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 2c1.85 0 3.55.63 4.9 1.69L5.69 16.9A7.96 7.96 0 0 1 4 12c0-4.41 3.59-8 8-8zm0 16c-1.85 0-3.55-.63-4.9-1.69L18.31 7.1A7.96 7.96 0 0 1 20 12c0 4.41-3.59 8-8 8z"/>'
  },
  // --- Cuidados & Lavagem Têxtil ---
  {
    id: 'wash-hand',
    name: 'Lavar à Mão',
    category: 'Feito à Mão & Moda',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M19 11c-.5 0-1-.3-1.4-.7l-2.4-2.8c-.4-.5-1-.8-1.7-.8h-3c-.7 0-1.3.3-1.7.8L6.4 10.3c-.4.4-.9.7-1.4.7C3.9 11 3 11.9 3 13v6c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2v-6c0-1.1-.9-2-2-2zM5 19v-4.5c.3-.2.7-.5 1.1-.9l2.4-2.8c.1-.1.3-.2.5-.2h3c.2 0 .4.1.5.2l2.4 2.8c.4.4.8.7 1.1.9V19H5z"/>'
  },
  {
    id: 'wash-iron',
    name: 'Passar a Ferro (Baixa temp)',
    category: 'Feito à Mão & Moda',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M21 16H3a1 1 0 0 1-1-1c0-4.4 3.6-8 8-8h11a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1zm-1-7h-9.5c-3 0-5.6 2.1-6.3 5h15.8V9zm-8 4a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0z"/>'
  },
  {
    id: 'wash-no-bleach',
    name: 'Não Alvejar / Sem Cloro',
    category: 'Feito à Mão & Moda',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M1 21h22L12 2 1 21zm4.5-2L12 7.7 18.5 19h-13zM10 11l4 6m0-6l-4 6"/>'
  },
  // --- Joias, Velas & Cosméticos ---
  {
    id: 'jewelry-diamond',
    name: 'Diamante / Joia',
    category: 'Símbolos & Selos',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M6 3h12l4 6-10 12L2 9l4-6zm1.5 2L5 8.5h3.4L9.5 5H7.5zm4.5 0l-1 3.5h6l-1-3.5h-4zm5 0l1.1 3.5H21.5L19 5h-2zM4.1 10.5L12 19.3l7.9-8.8H4.1z"/>'
  },
  {
    id: 'candle-flame',
    name: 'Vela / Aroma',
    category: 'Feito à Mão & Moda',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M12 2c-1.5 2-3 4-3 6.5A3 3 0 0 0 12 11.5a3 3 0 0 0 3-3C15 6 13.5 4 12 2zm-5 11h10v9H7v-9zm2 2v5h6v-5H9z"/>'
  },
  {
    id: 'leaf-eco',
    name: 'Folha / Orgânico / Eco',
    category: 'Alimentos & Cozinha',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M17 3H7c-2.8 0-5 2.2-5 5v10c0 1.7 1.3 3 3 3h10c3.9 0 7-3.1 7-7V5c0-1.1-.9-2-2-2zm0 9c0 2.8-2.2 5-5 5H4v-9c0-1.7 1.3-3 3-3h10v7z"/>'
  },
  {
    id: 'paw-pet',
    name: 'Pata / Pet & Animais',
    category: 'Símbolos & Selos',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M12 13c-2.5 0-4.5 1.8-4.5 4 0 1.5 1.2 3 3 3 1 0 1.3-.5 1.5-.5s.5.5 1.5.5c1.8 0 3-1.5 3-3 0-2.2-2-4-4.5-4zm-5.5-2c1.4 0 2.5-1.3 2.5-3s-1.1-3-2.5-3S4 6.3 4 8s1.1 3 2.5 3zm11 0c1.4 0 2.5-1.3 2.5-3s-1.1-3-2.5-3-2.5 1.3-2.5 3 1.1 3 2.5 3zM9 7.5C10.1 7.5 11 6.4 11 5S10.1 2.5 9 2.5 7 3.6 7 5s.9 2.5 2 2.5zm6 0c1.1 0 2-1.1 2-2.5S16.1 2.5 15 2.5 13 3.6 13 5s.9 2.5 2 2.5z"/>'
  },
  {
    id: 'glass-fragile',
    name: 'Taça / Vidro Frágil',
    category: 'Logística & Envio',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M6 3h12v7c0 2.8-2.2 5-5 5v5h4v2H7v-2h4v-5c-2.8 0-5-2.2-5-5V3zm2 2v5c0 1.7 1.3 3 3 3h2c1.7 0 3-1.3 3-3V5H8z"/>'
  },
  {
    id: 'umbrella-protect',
    name: 'Guarda-Chuva / Manter Seco',
    category: 'Logística & Envio',
    viewBox: '0 0 24 24',
    svgPath: '<path fill="currentColor" d="M12 3a9 9 0 0 0-9 9h8v6a2 2 0 1 1-4 0v-1H5v1a4 4 0 1 0 8 0v-6h8a9 9 0 0 0-9-9zm-7 7a7 7 0 0 1 14 0H5z"/>'
  }
];
