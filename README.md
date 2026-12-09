# 🏷️ Criador de Etiquetas Térmicas (Thermal Label Studio)

[![React](https://img.shields.io/badge/React-19-blue.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue.svg)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF.svg)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC.svg)](https://tailwindcss.com/)
[![Capacitor](https://img.shields.io/badge/Capacitor-8-119EFF.svg)](https://capacitorjs.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Um estúdio web completo e aplicativo nativo Android para criação, personalização, automação em lote e impressão de etiquetas em **mini impressoras térmicas portáteis Bluetooth (ESC/POS)** e convencionais.

---

> ### ⚠️ AVISO IMPORTANTE (DISCLAIMER)
> **ESTE APLICATIVO FOI 100% VIBECODADO.** ☕✨  
> Ele foi construído no puro fluxo de *vibe coding* com modelos de inteligência artificial para resolver dores de cabeça do dia a dia com etiquetas térmicas. Funciona surpreendentemente bem, possui suporte real a Bluetooth ESC/POS, vetores, dithering e automação com Excel, **MAS NÃO É UM SOFTWARE HOMOLOGADO PARA MISSÕES CRÍTICAS OU OPERAÇÕES INDUSTRIAIS ULTRA-SÉRIAS**. Use por sua conta e risco, divirta-se, imprima suas etiquetas e não coloque a culpa no autor se sua mini impressora cuspir papel de madrugada! 🖨️💨

---

## 📸 Visão Geral dos Recursos

### 🎨 1. Editor Visual e Ferramentas de Design
- **Canvas Acelerado**: Renderização precisa em escala física milimétrica real (`mm`) com cálculo automático de DPI (padrão 203 DPI de impressoras térmicas, 300 DPI de alta definição ou customizado).
- **Atalhos de Nudge com Teclas de Seta**:
  - `Seta`: move o elemento selecionado em passos finos de **1 pixel**.
  - `Shift + Seta`: move o elemento selecionado em saltos rápidos de **10 pixels**.
  - `Ctrl + Z / Ctrl + Y`: desfazer e refazer histórico ilimitado.
  - `Delete / Backspace`: exclusão do elemento selecionado.
- **Guias Magnéticas & Alinhamento Inteligente (Snapping)**:
  - Alinhamento automático ao **Centro X e Y da etiqueta** (linhas azuis com marcador losangular).
  - Alinhamento magnético às **bordas da etiqueta (0mm)** e à **margem segura de impressão (2mm)** (linhas verdes).
  - Alinhamento automático entre elementos (mesma altura, mesma largura, encostado ou empilhado com linhas magentas).
- **Controles de Grade e Réguas**:
  - Grade milimétrica comutável de pontos (`1mm`, `2mm`, `5mm`) para auxílio no design (visível na tela e **nunca sai no PNG exportado ou na impressão**).
  - Réguas milimétricas virtuais no topo e lateral.
- **Formatos de Faca de Corte (Die-Cut Contours)**:
  - Retangular simples e cantos arredondados.
  - Círculo / Redonda e Oval.
  - Tag de preço com furo passante.
  - Joias / Ótica (formato gravata/halteres com haste central estreita).
  - Cabos e fios (formato bandeira com dobra e guia adesiva).
  - Crachá / Badge com entalhe para presilha.

---

### 🧩 2. Elementos e Tipos de Conteúdo
- **Textos & Tipografia**:
  - Fontes locais e integração com Google Fonts (Plus Jakarta Sans, Inter, Roboto, Poppins, Space Mono, Bebas Neue, Montserrat, Caveat, Playfair, Courier, etc.).
  - Tamanho em pontos, negrito, itálico, alinhamento, espaçamento de linhas e caracteres.
  - Suporte a variáveis dinâmicas de substituição: `{{Nome}}`, `{{Preco}}`, `{{Codigo}}`, `{{Data}}`.
- **Códigos de Barras**:
  - Padrões suportados: `Code 128`, `EAN-13`, `UPC-A`, `Code 39`, `ITF-14`.
  - Exibição de texto legível inferior comutável e largura vetorial ajustada.
- **QR Codes**:
  - Geração nativa com níveis de redundância/correção de erro selecionáveis (`L`, `M`, `Q`, `H`).
  - Cores personalizadas de fundo e primeiro plano.
- **Suporte a Vetores SVG Puro**:
  - Upload de arquivos `.svg` ou colagem direta de código `<svg>...</svg>` copiado do Figma/Illustrator.
  - Renderização 100% vetorial pura: **nitidez infinita** sem qualquer artefato de compressão ou desfoque de bitmap.
  - Seletor de cores vetoriais (Preto Puro `#000000`, Azul, Vermelho, Verde ou cores originais).
  - Presets prontos (Selo Garantia 100%, Símbolo Reciclável, Coração/Mimo, Café, Caixa Frágil).
- **Logotipos e Imagens (Processamento Térmico 1-Bit)**:
  - Algoritmos de binarização e pontilhamento (*dithering*): **Floyd-Steinberg**, **Atkinson**, **Limiar Fixo (Threshold)**.
  - Controle interativo de brilho, contraste, corte de fundo branco (transparência) e inversão negativa (fundo preto).
- **20+ Molduras e Bordas Decorativas**:
  - *Clássicas*: Linha Fina, Borda Marcante, Dupla Clássica, Quadro Encorpado.
  - *Funcionais*: Tracejada, Pontilhada, Costura Artesanal (Stitch), Pesponto Duplo.
  - *Retrô & Selos*: Selo Postal Filatélico, Florais & Rococó, Certificado & Diploma, Dentes de Serra (Lacre Void).
  - *Industriais & Comércio*: Alerta Carga Perigosa (Hazard com faixas diagonais), Cantos Tech (Brackets `┌ ┐`), Cupom com Picote Lateral, Recibo Térmico com Rasgo Serrilhado, Corrente de Losangos (Jóias), Farmácia com Cabeçalho e Rodapé sólidos, Art Déco dos anos 1920.

---

### 📊 3. Automação em Lote (Planilhas CSV / Excel / JSON)
- **Importação de Dados**:
  - Suporte a arquivos `.csv`, `.xlsx`, `.xls` e `.json`.
  - Leitura e mapeamento automático de cabeçalhos de coluna para elementos de texto, código de barras ou QR code.
- **Gerador de Séries Sequenciais**:
  - Criação de sequências numéricas automáticas sem precisar de planilha externa.
  - Configuração de prefixo (ex: `LOTE-`), sufixo (ex: `-BR`), preenchimento com zeros à esquerda (`001`, `002`...) e passo incremental.
- **Exportação em Massa**:
  - Geração assíncrona de todas as etiquetas renderizadas em alta definição compactadas em um único arquivo `.ZIP`.

---

### 🔄 4. Fila de Bobina Contínua (Roll Queue & Gaps)
- Gerenciamento de sequência de etiquetas para bobinas contínuas térmicas sem faca de corte fixa.
- Controle fino de **espaçamento entre etiquetas (*gap* em mm)** e **avanço de rasgo (*tear-off feed* em mm)**.
- **Download da Tira do Rolo (Roll Strip)**: gera uma única imagem vertical contínua com todas as etiquetas empilhadas e linhas guia de corte.

---

### 🖨️ 5. Métodos de Impressão e Exportação
| Método | Descrição |
| :--- | :--- |
| **Bluetooth ESC/POS** | Comunicação direta via **Web Bluetooth API** com impressoras térmicas portáteis (58mm/80mm). Binarização em bitmap ESC/POS `1-bit` e envio em pacotes fragmentados (MTU) seguros. |
| **Download PNG (Limpo)** | Exportação individual em alta resolução (203 ou 300 DPI) **sem bolinhas de grade, sem réguas e sem bordas de seleção**. |
| **Download JPG (Limpo)** | Exportação JPEG com compressão otimizada sem ruídos. |
| **Copiar Imagem** | Gravação direta do bitmap limpo no Clipboard do sistema operacional para colar no app oficial da impressora. |
| **Impressão Navegador (Ctrl+P)** | Layout CSS `@media print` otimizado para etiquetas individuais ou grade de folhas de etiquetas A4 (3x8, 2x5, etc.). |

---

## 🛠️ Tecnologias Utilizadas

- **Frontend**: [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Build Tool**: [Vite 8](https://vitejs.dev/)
- **Estilização**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Ícones**: [Lucide React](https://lucide.dev/)
- **Códigos de Barras**: [JsBarcode](https://lindell.me/JsBarcode/)
- **QR Codes**: [qrcode](https://github.com/soldair/node-qrcode)
- **Planilhas**: [XLSX (SheetJS)](https://sheetjs.com/)
- **Compactação ZIP**: [JSZip](https://stuk.github.io/jszip/)
- **Empacotamento Mobile**: [Capacitor 8 (Android Platform)](https://capacitorjs.com/)

---

## ⚙️ Arquitetura e Funcionamento Interno

### 1. Pipeline de Renderização Vetorial vs. Impressão
O projeto adota uma separação rigorosa entre o **Canvas Interativo da Tela** e o **Canvas Puro de Exportação**:
1. **Canvas de Trabalho (`CanvasEditor.tsx`)**:
   - Desenha as camadas do projeto, guias magnéticas dinâmicas, pontos de grade e caixas de seleção/redimensionamento.
2. **Renderizador Puro (`labelRenderer.ts`)**:
   - Função pura `renderProjectToCanvas(project, dpi, overrides, monochrome1Bit)`.
   - Converte coordenadas milimétricas para pixels baseando-se na densidade física exata (`pxPerMm = dpi / 25.4`).
   - Aplica recorte de forma (*clipping mask*) do contorno die-cut.
   - Renderiza textos com kerning, SVGs vetoriais puros e códigos de barras.
   - **Garante que o PNG/JPG exportado e a impressão saiam 100% limpos, sem guias de tela ou bolinhas de alinhamento.**

### 2. Binarização Térmica (Dithering)
Impressoras térmicas possuem cabeças de impressão monocromáticas que só conseguem acionar o ponto como **QUEIMADO (preto)** ou **NÃO QUEIMADO (branco)**.
- O algoritmo Floyd-Steinberg percorre a matriz de pixels calculando o erro de quantização entre a cor original e o preto/branco puro e propaga esse erro para os pixels vizinhos `(x+1, y)`, `(x-1, y+1)`, `(x, y+1)` e `(x+1, y+1)`.
- Isso gera a ilusão perfeita de tons de cinza na bobina térmica sem exigir cabeças coloridas.

### 3. Protocolo de Comunicação Bluetooth ESC/POS
Para impressoras térmicas portáteis:
- Utiliza `navigator.bluetooth.requestDevice` com serviços `000018f0-0000-1000-8000-00805f9b34fb` (ou serviço serial genérico).
- Converte o canvas para bytes monocromáticos usando o comando ESC/POS padrão `GS v 0` (`0x1D, 0x76, 0x30, 0x00`).
- Fragmenta o buffer em blocos de até 512 bytes com delay de 20ms entre envios para evitar estouro de buffer (overflow) nas controladoras mais simples.

---

## 🚀 Como Instalar e Rodar Localmente

### Pré-requisitos
- [Node.js](https://nodejs.org/) versão 18 ou superior
- [npm](https://www.npmjs.com/) ou [pnpm](https://pnpm.io/)

### Passo a Passo

1. **Clone o repositório**:
   ```bash
   git clone https://github.com/SEU_USUARIO/thermal-label-maker.git
   cd thermal-label-maker
   ```

2. **Instale as dependências**:
   ```bash
   npm install
   ```

3. **Inicie o servidor de desenvolvimento**:
   ```bash
   npm run dev
   ```
   Abra no seu navegador em: `http://localhost:3000`

4. **Compilar para Produção (Web)**:
   ```bash
   npm run build
   ```
   Os arquivos otimizados serão gerados na pasta `dist/`.

---

## 📱 Empacotando para Android Nativo (Capacitor)

O aplicativo já inclui a configuração nativa do **Capacitor 8** e a pasta `android/` gerada com todas as permissões de Bluetooth e armazenamento.

### Gerando o APK no Android Studio:

1. **Compile os assets web e sincronize com o projeto Android**:
   ```bash
   npm run cap:build
   ```

2. **Abra o projeto no Android Studio**:
   ```bash
   npm run cap:open
   ```

3. **Gerar o instalador APK**:
   - No Android Studio, aguarde a sincronização do Gradle terminar.
   - Vá no menu superior: **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
   - O arquivo `.apk` será gerado em `android/app/build/outputs/apk/debug/app-debug.apk`.
   - Transfira para o seu celular Android e instale diretamente!

### Build Automático e Release via GitHub Actions

O repositório inclui o workflow `.github/workflows/android-release.yml` para gerar o APK e publicar um **GitHub Release** automaticamente:

- **Automático por Tag**: faça push de uma tag iniciada com `v` (ex: `git tag v1.0.0 && git push origin v1.0.0`) para compilar o APK e publicar o Release com o `.apk` e o checksum `.sha256`.
- **Execução Manual**: acesse **Actions > Build Android APK & Release > Run workflow** no GitHub. Informe uma tag (ex: `v1.0.0`) para criar um Release ou deixe em branco para baixar o APK apenas como artefato.
- **Assinatura de Produção (Opcional)**: por padrão, sem secrets configurados, o workflow gera um APK `debug` instalável. Para gerar um APK `release` assinado com sua chave, cadastre os seguintes **Repository Secrets** no GitHub:
  - `ANDROID_KEYSTORE_BASE64` (arquivo `.jks`/`.keystore` convertido em Base64)
  - `ANDROID_KEYSTORE_PASSWORD`
  - `ANDROID_KEY_ALIAS`
  - `ANDROID_KEY_PASSWORD`

---

## 📖 Guia Básico de Uso

1. **Escolha o Formato da Etiqueta**:
   - Clique em **Formato** na barra superior para escolher as dimensões em milímetros (ex: `50x30 mm`, `40x25 mm`, `80x50 mm`) e o contorno da etiqueta (retangular, cantos arredondados, redonda ou tag).
2. **Adicione Elementos**:
   - Use a barra de ferramentas para adicionar **Texto**, **Logo / Foto**, **Vetor SVG**, **Código de Barras**, **QR Code** ou **Molduras**.
3. **Posicione com Precisão**:
   - Arraste o elemento e observe as **linhas magnéticas azuis e verdes** para alinhar ao centro ou às margens.
   - Use as **teclas de seta** do teclado para ajustes milimétricos finos (ou `Shift + Seta` para passos de 10px).
4. **Impressão em Lote com Planilha**:
   - Clique em **Lote / Planilha**.
   - Importe seu arquivo `.xlsx` ou `.csv` com colunas como `Nome`, `Preco`, `Codigo`.
   - Adicione no texto da etiqueta o identificador `{{Nome}}` e veja a mágica acontecer!
5. **Imprima ou Baixe**:
   - Clique em **Imprimir & Exportar**.
   - Conecte sua impressora Bluetooth ou clique em **Baixar PNG (Limpo)** para salvar o arquivo de alta resolução sem nenhuma linha de grade.

---

## 📄 Licença

Distribuído sob a licença **MIT**. Consulte o arquivo `LICENSE` para obter mais informações.
