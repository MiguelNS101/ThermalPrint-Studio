/**
 * Google Fonts Integration for Thermal Label Designer
 * Allows browsing, searching, and dynamically loading any Google Font into the canvas
 */

export interface GoogleFontItem {
  id: string; // family name
  name: string;
  category: 'sans' | 'display' | 'serif' | 'mono' | 'handwriting' | 'decorative';
  categoryLabel: string;
  weights: string[];
  sampleText?: string;
  recommendedFor?: string;
}

export const GOOGLE_FONTS_CATALOG: GoogleFontItem[] = [
  // --- SANS-SERIF (Modernas & Limpas) ---
  {
    id: 'Plus Jakarta Sans',
    name: 'Plus Jakarta Sans',
    category: 'sans',
    categoryLabel: 'Sem Serifa / Moderna',
    weights: ['400', '600', '700', '800'],
    sampleText: 'ETIQUETA TÉRMICA 2026',
    recommendedFor: 'Rótulos corporativos, marcas modernas e tags limpas',
  },
  {
    id: 'Montserrat',
    name: 'Montserrat',
    category: 'sans',
    categoryLabel: 'Sem Serifa / Moderna',
    weights: ['400', '600', '700', '800', '900'],
    sampleText: 'COLEÇÃO PRIMAVERA',
    recommendedFor: 'Títulos em caixa alta, logos e confecção',
  },
  {
    id: 'Inter',
    name: 'Inter',
    category: 'sans',
    categoryLabel: 'Sem Serifa / Moderna',
    weights: ['400', '500', '600', '700'],
    sampleText: 'Ref: #9048-A Lote: 24',
    recommendedFor: 'Legibilidade máxima em tamanhos pequenos',
  },
  {
    id: 'Roboto',
    name: 'Roboto',
    category: 'sans',
    categoryLabel: 'Sem Serifa / Moderna',
    weights: ['400', '500', '700'],
    sampleText: 'Peso Líquido: 500g',
    recommendedFor: 'Padrão industrial e especificações técnicas',
  },
  {
    id: 'Poppins',
    name: 'Poppins',
    category: 'sans',
    categoryLabel: 'Sem Serifa / Moderna',
    weights: ['400', '600', '700', '800'],
    sampleText: 'Orgânico & Natural',
    recommendedFor: 'Cosméticos, produtos naturais e mimos',
  },
  {
    id: 'DM Sans',
    name: 'DM Sans',
    category: 'sans',
    categoryLabel: 'Sem Serifa / Moderna',
    weights: ['400', '500', '700'],
    sampleText: 'Fabricado no Brasil',
    recommendedFor: 'Minimalismo escandinavo',
  },
  {
    id: 'Oswald',
    name: 'Oswald',
    category: 'sans',
    categoryLabel: 'Sem Serifa / Moderna',
    weights: ['500', '600', '700'],
    sampleText: 'OFERTA ESPECIAL',
    recommendedFor: 'Gôndola de supermercado e etiquetas estreitas',
  },
  {
    id: 'Nunito',
    name: 'Nunito',
    category: 'sans',
    categoryLabel: 'Sem Serifa / Moderna',
    weights: ['400', '600', '700', '800'],
    sampleText: 'Feito com Amor',
    recommendedFor: 'Lembrancinhas, infantil e confeitaria',
  },
  {
    id: 'Raleway',
    name: 'Raleway',
    category: 'sans',
    categoryLabel: 'Sem Serifa / Moderna',
    weights: ['400', '600', '700', '800'],
    sampleText: 'Ateliê Criativo',
    recommendedFor: 'Boutiques elegantes e papelaria fina',
  },

  // --- DISPLAY & PREÇO (Gordas, Condensadas e de Grande Impacto) ---
  {
    id: 'Bebas Neue',
    name: 'Bebas Neue',
    category: 'display',
    categoryLabel: 'Display / Preço & Destaque',
    weights: ['400'],
    sampleText: 'R$ 49,90 À VISTA',
    recommendedFor: 'Preços em destaque, tamanhos de roupa (P, M, G, GG)',
  },
  {
    id: 'Anton',
    name: 'Anton',
    category: 'display',
    categoryLabel: 'Display / Preço & Destaque',
    weights: ['400'],
    sampleText: 'SUPER QUEIMA 50%',
    recommendedFor: 'Promoções de gôndola e avisos urgentes',
  },
  {
    id: 'Archivo Black',
    name: 'Archivo Black',
    category: 'display',
    categoryLabel: 'Display / Preço & Destaque',
    weights: ['400'],
    sampleText: 'CUIDADO FRÁGIL',
    recommendedFor: 'Avisos de logística, transporte e caixas pesadas',
  },
  {
    id: 'Alfa Slab One',
    name: 'Alfa Slab One',
    category: 'display',
    categoryLabel: 'Display / Preço & Destaque',
    weights: ['400'],
    sampleText: 'BURGER ARTESANAL',
    recommendedFor: 'Food trucks, cervejas artesanais e lanchonetes',
  },
  {
    id: 'Righteous',
    name: 'Righteous',
    category: 'display',
    categoryLabel: 'Display / Preço & Destaque',
    weights: ['400'],
    sampleText: 'RETRO EDITION',
    recommendedFor: 'Moda jovem, streetwear e games',
  },
  {
    id: 'Russo One',
    name: 'Russo One',
    category: 'display',
    categoryLabel: 'Display / Preço & Destaque',
    weights: ['400'],
    sampleText: 'LOTE INDUSTRIAL #4',
    recommendedFor: 'Autopeças, ferragens e ferramentas',
  },
  {
    id: 'Bangers',
    name: 'Bangers',
    category: 'display',
    categoryLabel: 'Display / Preço & Destaque',
    weights: ['400'],
    sampleText: 'BOMBÁSTICO!',
    recommendedFor: 'Etiquetas temáticas e eventos divertidos',
  },
  {
    id: 'Rubik Mono One',
    name: 'Rubik Mono One',
    category: 'display',
    categoryLabel: 'Display / Preço & Destaque',
    weights: ['400'],
    sampleText: 'VAL: 10/12/2026',
    recommendedFor: 'Carimbos térmicos e blocos pesados',
  },

  // --- SERIFADAS (Luxo, Clássico & Joalheria) ---
  {
    id: 'Playfair Display',
    name: 'Playfair Display',
    category: 'serif',
    categoryLabel: 'Serifada / Sofisticada',
    weights: ['400', '600', '700', '800'],
    sampleText: 'Joias & Semi-joias',
    recommendedFor: 'Prata 925, ouro, velas aromáticas e perfumaria',
  },
  {
    id: 'Cinzel',
    name: 'Cinzel',
    category: 'serif',
    categoryLabel: 'Serifada / Sofisticada',
    weights: ['400', '600', '700'],
    sampleText: 'EDIZIONE LIMITATA',
    recommendedFor: 'Vinhos finos, queijos nobres e alta gastronomia',
  },
  {
    id: 'Cormorant Garamond',
    name: 'Cormorant Garamond',
    category: 'serif',
    categoryLabel: 'Serifada / Sofisticada',
    weights: ['400', '600', '700'],
    sampleText: 'Essência Botânica',
    recommendedFor: 'Cosméticos artesanais e saboaria',
  },
  {
    id: 'Merriweather',
    name: 'Merriweather',
    category: 'serif',
    categoryLabel: 'Serifada / Sofisticada',
    weights: ['400', '700'],
    sampleText: 'Ingredientes Naturais',
    recommendedFor: 'Rótulos nutricionais e chás artesanais',
  },
  {
    id: 'Bodoni Moda',
    name: 'Bodoni Moda',
    category: 'serif',
    categoryLabel: 'Serifada / Sofisticada',
    weights: ['400', '700', '800'],
    sampleText: 'HAUTE COUTURE',
    recommendedFor: 'Etiquetas de alfaiataria e moda premium',
  },
  {
    id: 'Prata',
    name: 'Prata',
    category: 'serif',
    categoryLabel: 'Serifada / Sofisticada',
    weights: ['400'],
    sampleText: 'Coleção Exclusiva',
    recommendedFor: 'Bijuterias finas e óculos de sol',
  },

  // --- MONOSPACE (Códigos, Logística & Automação) ---
  {
    id: 'JetBrains Mono',
    name: 'JetBrains Mono',
    category: 'mono',
    categoryLabel: 'Mono / Código & Logística',
    weights: ['400', '500', '700'],
    sampleText: 'COD: BR-98324-X9',
    recommendedFor: 'Almoxarifado, controle de estoque e cabos de TI',
  },
  {
    id: 'Courier Prime',
    name: 'Courier Prime',
    category: 'mono',
    categoryLabel: 'Mono / Código & Logística',
    weights: ['400', '700'],
    sampleText: 'SERIE: #00049281',
    recommendedFor: 'Estilo máquina de escrever retrô e laudos técnicos',
  },
  {
    id: 'Space Mono',
    name: 'Space Mono',
    category: 'mono',
    categoryLabel: 'Mono / Código & Logística',
    weights: ['400', '700'],
    sampleText: 'TRACKING: 9400 1000',
    recommendedFor: 'Rastreamento de correios e encomendas',
  },
  {
    id: 'Roboto Mono',
    name: 'Roboto Mono',
    category: 'mono',
    categoryLabel: 'Mono / Código & Logística',
    weights: ['400', '600', '700'],
    sampleText: 'FAB: 09/10/26 VLD: 12M',
    recommendedFor: 'Etiquetas de validade e lote farmacêutico',
  },
  {
    id: 'VT323',
    name: 'VT323',
    category: 'mono',
    categoryLabel: 'Mono / Código & Logística',
    weights: ['400'],
    sampleText: '1984 VINTAGE COMP',
    recommendedFor: 'Estilo terminal verde retrô e eletrônicos',
  },
  {
    id: 'Share Tech Mono',
    name: 'Share Tech Mono',
    category: 'mono',
    categoryLabel: 'Mono / Código & Logística',
    weights: ['400'],
    sampleText: 'PASS: OK / TESTED',
    recommendedFor: 'Controle de qualidade e calibração',
  },

  // --- MANUSCRITAS (Artesanato, Carinho & Feito à Mão) ---
  {
    id: 'Pacifico',
    name: 'Pacifico',
    category: 'handwriting',
    categoryLabel: 'Manuscrita & Artesanal',
    weights: ['400'],
    sampleText: 'Obrigado pelo carinho!',
    recommendedFor: 'Cartões de agradecimento e embalagens de delivery',
  },
  {
    id: 'Caveat',
    name: 'Caveat',
    category: 'handwriting',
    categoryLabel: 'Manuscrita & Artesanal',
    weights: ['400', '700'],
    sampleText: 'Feito com amor à mão',
    recommendedFor: 'Doces caseiros, compotas e geleias',
  },
  {
    id: 'Dancing Script',
    name: 'Dancing Script',
    category: 'handwriting',
    categoryLabel: 'Manuscrita & Artesanal',
    weights: ['400', '600', '700'],
    sampleText: 'Um mimo especial para você',
    recommendedFor: 'Lembrancinhas de casamento e aniversários',
  },
  {
    id: 'Great Vibes',
    name: 'Great Vibes',
    category: 'handwriting',
    categoryLabel: 'Manuscrita & Artesanal',
    weights: ['400'],
    sampleText: 'Com Carinho',
    recommendedFor: 'Flores, presentes e caixas surpresa',
  },
  {
    id: 'Sacramento',
    name: 'Sacramento',
    category: 'handwriting',
    categoryLabel: 'Manuscrita & Artesanal',
    weights: ['400'],
    sampleText: 'Delícias da Vovó',
    recommendedFor: 'Confeitaria artística e macarons',
  },
  {
    id: 'Satisfy',
    name: 'Satisfy',
    category: 'handwriting',
    categoryLabel: 'Manuscrita & Artesanal',
    weights: ['400'],
    sampleText: 'Doceria Gourmet',
    recommendedFor: 'Bolos de pote e brownies',
  },
  {
    id: 'Kalam',
    name: 'Kalam',
    category: 'handwriting',
    categoryLabel: 'Manuscrita & Artesanal',
    weights: ['400', '700'],
    sampleText: 'Receita Tradicional',
    recommendedFor: 'Pães artesanais e fermentação natural',
  },
  {
    id: 'Indie Flower',
    name: 'Indie Flower',
    category: 'handwriting',
    categoryLabel: 'Manuscrita & Artesanal',
    weights: ['400'],
    sampleText: 'Cultivado com carinho',
    recommendedFor: 'Plantas, suculentas e mudas',
  },

  // --- DECORATIVAS & TEMÁTICAS ---
  {
    id: 'Press Start 2P',
    name: 'Press Start 2P',
    category: 'decorative',
    categoryLabel: 'Decorativa & Retrô',
    weights: ['400'],
    sampleText: 'LEVEL 1 COMPLETE',
    recommendedFor: 'Etiquetas gamers, pixel art e informática',
  },
  {
    id: 'Special Elite',
    name: 'Special Elite',
    category: 'decorative',
    categoryLabel: 'Decorativa & Retrô',
    weights: ['400'],
    sampleText: 'DOCUMENTO CONFIDENCIAL',
    recommendedFor: 'Carimbos rústicos, vintage e cartas',
  },
  {
    id: 'Orbitron',
    name: 'Orbitron',
    category: 'decorative',
    categoryLabel: 'Decorativa & Retrô',
    weights: ['400', '700'],
    sampleText: 'CYBER-SERIES 2026',
    recommendedFor: 'Robótica, eletrônicos e tech futurista',
  },
  {
    id: 'Monoton',
    name: 'Monoton',
    category: 'decorative',
    categoryLabel: 'Decorativa & Retrô',
    weights: ['400'],
    sampleText: 'DISCO VINTAGE',
    recommendedFor: 'Etiquetas de vinil e moda anos 70/80',
  },
];

// Set of loaded font families in the browser
const loadedFontsSet = new Set<string>([
  'Plus Jakarta Sans',
  'Montserrat',
  'Bebas Neue',
  'Playfair Display',
  'JetBrains Mono',
  'Courier Prime',
  'DM Sans',
  'sans-serif',
]);

/**
 * Dynamically loads any font from Google Fonts by family name.
 * Injects a link tag if not already present and waits for document.fonts.load().
 */
export async function loadGoogleFont(fontFamily: string): Promise<boolean> {
  const familyClean = fontFamily.trim().replace(/^['"]|['"]$/g, '');
  if (!familyClean) return false;
  if (loadedFontsSet.has(familyClean)) return true;

  try {
    const formattedFamily = familyClean.replace(/\s+/g, '+');
    const linkId = `gfont-${formattedFamily.toLowerCase()}`;

    if (!document.getElementById(linkId)) {
      const link = document.createElement('link');
      link.id = linkId;
      link.rel = 'stylesheet';
      link.href = `https://fonts.googleapis.com/css2?family=${formattedFamily}:wght@300;400;600;700;800;900&display=swap`;
      document.head.appendChild(link);
    }

    // Wait for the font to load into document.fonts
    if ('fonts' in document) {
      await (document as any).fonts.load(`16px "${familyClean}"`);
      await (document as any).fonts.ready;
    }

    loadedFontsSet.add(familyClean);
    return true;
  } catch (err) {
    console.warn(`Could not load Google Font "${fontFamily}":`, err);
    return false;
  }
}

/**
 * Searches the catalog or formats a custom Google Font query
 */
export function searchGoogleFontsCatalog(query: string, category = 'all'): GoogleFontItem[] {
  const q = query.trim().toLowerCase();
  return GOOGLE_FONTS_CATALOG.filter((font) => {
    const matchesCategory = category === 'all' || font.category === category;
    const matchesQuery =
      !q ||
      font.name.toLowerCase().includes(q) ||
      font.categoryLabel.toLowerCase().includes(q) ||
      (font.recommendedFor && font.recommendedFor.toLowerCase().includes(q));
    return matchesCategory && matchesQuery;
  });
}
