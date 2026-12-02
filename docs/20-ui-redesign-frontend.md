# Especificação de Arquitetura Visual & UI/UX — `docs/20-ui-redesign-frontend.md`

**Alvo:** [`index.html`](../index.html), [`styles.css`](../styles.css) e [`script.js`](../script.js)  
**Referência de Plano:** [`19-plano-redesign-frontend.md`](./19-plano-redesign-frontend.md)  
**Diretriz Base:** Skill `gemini-frontend-design` — Dark / Tech Craftsmanship sem clichês neon, rigor tipográfico de 2 famílias e 3 escalas no corpo, zero ruído decorativo e preservação integral das 16 aplicações e do Modal de Sandbox.

---

## 1. Direção Visual & Sistema de Tokens (`styles.css`)

### 1.1. Conceito Estético: *Deep Marine Ink*
Abandona o padrão genérico "dark zinc/slate + glow neon ciano/roxo" em favor de uma mesa de engenharia naval e computacional em **Deep Marine Ink** (`#070b14`), superfícies discretas por variação tonal, divisores hairline de `1px` (`#1e293b`), tipografia giz de alto contraste e **um único acento deliberado** em Sky/Cobalt (`#38bdf8`).

- **Zero `box-shadow` de neon glow** (`--glow-cyan` removido). Elevação e separação são comunicadas por contraste de superfície, borda `1px` e sombra neutra apenas no modal flutuante.
- **Cores de status reservadas para estado real:** apenas o estado de carregamento/erro real do `#preview-modal` (e estados internos autênticos dentro dos previews interativos de criptografia/SQLi) utilizam cores semânticas; zero pontos verdes pulsantes decorativos (`ONLINE`, `LIVE PARSER`).

### 1.2. Tokens CSS Obrigatórios (`:root`)

```css
:root {
  /* Superfícies — Deep Marine Ink */
  --bg-canvas: #070b14;
  --bg-surface: #0d1320;
  --bg-surface-elevated: #131b2c;
  --bg-surface-hover: #182236;
  --bg-header-scrolled: rgba(7, 11, 20, 0.88);
  --bg-scrim: rgba(4, 7, 14, 0.84);

  /* Divisores & Bordas Hairline */
  --border-hairline: #1e293b;
  --border-strong: #2d3b52;

  /* Tipografia & Contraste (WCAG AA >= 4.5:1 validado) */
  --text-primary: #f1f5f9;   /* ~17.5:1 sobre #070b14 */
  --text-secondary: #94a3b8; /* ~6.8:1 sobre #070b14 | ~6.1:1 sobre #0d1320 */
  --text-muted: #7e8fa6;     /* ~5.4:1 sobre #070b14 | ~4.8:1 sobre #0d1320 */
  --text-on-accent: #04121f; /* ~10.4:1 sobre #38bdf8 */

  /* Acento Deliberado Único (Cobalt/Sky) */
  --accent: #38bdf8;
  --accent-hover: #7dd3fc;
  --accent-subtle: rgba(56, 189, 248, 0.1);
  --accent-border: rgba(56, 189, 248, 0.35);

  /* Estado Semântico Real (exclusivo para Sandbox/Simulação ativa) */
  --status-success: #34d399;
  --status-danger: #f87171;
  --status-danger-bg: rgba(248, 113, 113, 0.12);

  /* Famílias Tipográficas (Máximo 2) */
  --font-sans: 'Space Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;

  /* Escala Tipográfica Estrita (3 passos abaixo do Hero) */
  --text-heading: clamp(1.5rem, 2.5vw, 2rem); /* 24px - 32px */
  --text-body: 1rem;                           /* 16px — todo corpo, listas e h3 de cards */
  --text-sm: 0.875rem;                         /* 14px — labels, UI, nav, botões, meta */

  /* Exceções da Dobra */
  --text-hero: clamp(2.75rem, 6.2vw, 5.25rem); /* 44px - 84px */
  --text-wordmark: 1.25rem;                    /* 20px */

  /* Medidas & Raios */
  --container-max: 1200px;
  --prose-max: 65ch;
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 14px;

  /* Movimento Explícito (Zero transition: all) */
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --duration-fast: 160ms;
  --duration-base: 180ms;

  /* Sombras Neutras (sem glow) */
  --shadow-modal: 0 24px 64px -12px rgba(2, 6, 14, 0.88), 0 0 0 1px var(--border-hairline);
}
```

### 1.3. Carregamento de Fontes (`<head>`)
Substituir o link do Google Fonts atual por `'Space Grotesk'` (pesos `400;500;600;700`) e `'JetBrains Mono'` (pesos `400;500`), mantendo `<link rel="preconnect">`:
```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet">
```

---

## 2. Disciplina Tipográfica & Regras de UI

1. **Regra das 2 Famílias:**
   - `--font-sans` (`Space Grotesk`) em toda a interface, headings, botões, contadores e navegação.
   - `font-variant-numeric: tabular-nums;` aplicado a `.segmented-count`, métricas numéricas na seção Sobre, timers/contadores nos mockups e no palco do Hero.
   - `--font-mono` (`JetBrains Mono`) aplicada **exclusivamente** em `code`, `pre`, trechos SQL/AST e payloads reais no `#hero-stage` e mockups `p_sqlerd` / `p_markdown`.
2. **Regra dos 3 Tamanhos Abaixo do Hero:**
   - `--text-heading`: `<h2>` de todas as seções (`#destaques`, `#laboratorio`, `#sobre`) e títulos dos 5 Case Studies (`<h3>`).
   - `--text-body` (`1rem`, `line-height: 1.6`): **todos** os parágrafos (`p`), descrições de seções, listas, texto editorial de Desafio/Solução, e títulos `<h3>` dos 16 cards do Laboratório (diferenciados com `font-weight: 600; color: var(--text-primary); letter-spacing: -0.015em`). Nunca criar tamanhos intermediários como `1.125rem`, `1.25rem` ou `.lead` maior.
   - `--text-sm` (`0.875rem`, `14px`): links de navegação, botões, controle segmentado, linha de categoria em texto simples, linha de stack técnica, links secundários e rodapé.
   - **Proibição acima da dobra e em UI:** zero texto menor que `14px` (`0.875rem`) fora de diagramas SVG/código reduzido em viewport estreito; zero `ALL CAPS` com tracking esticado (`text-transform: uppercase; letter-spacing: 0.08em`). Usar **sentence case** em todas as labels.
   - **Largura de leitura:** todo parágrafo editorial possui `max-width: var(--prose-max)` (`65ch`).

---

## 3. Header & Hero com Palco Interativo (Acima da Dobra)

### 3.1. Header (`.site-header`)
- **1 única linha compacta** em desktop (`1440px`) e mobile (`390px`).
- **Em `y = 0`:** `position: fixed; top: 0; inset-inline: 0; z-index: 100; background-color: transparent; border-bottom: 1px solid transparent;`. O fundo do Hero sangra até `y = 0`.
- **Ao rolar (`header.is-scrolled` via `script.js` quando `window.scrollY > 16`):**
  ```css
  .site-header.is-scrolled {
    background-color: var(--bg-header-scrolled);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border-bottom-color: var(--border-hairline);
  }
  ```
- **Remoções obrigatórias:** remover `.status-pill` e remover os colchetes `<` `/>` da marca.
- **Wordmark dominante:**
  ```html
  <header class="site-header" id="site-header">
    <div class="container header-inner">
      <a href="#hero" class="brand-wordmark" aria-label="sandro.dev página inicial">
        sandro<span class="brand-accent">.dev</span>
      </a>
      <nav class="nav-links" aria-label="Navegação principal">
        <a href="#destaques" class="nav-link">Destaques</a>
        <a href="#laboratorio" class="nav-link">Laboratório</a>
        <a href="#sobre" class="nav-link">Sobre</a>
        <a href="https://github.com/sanjrhoff" target="_blank" rel="noopener noreferrer" class="nav-link nav-link-external">GitHub</a>
      </nav>
    </div>
  </header>
  ```
- **CSS do Header:**
  - `.header-inner`: `display: flex; align-items: center; justify-content: space-between; height: 64px; gap: 1rem;`
  - `.brand-wordmark`: `font-size: var(--text-wordmark); font-weight: 700; letter-spacing: -0.03em; color: var(--text-primary); white-space: nowrap;` e `.brand-accent { color: var(--accent); }`
  - `.nav-links`: `display: flex; align-items: center; gap: 1.5rem;` (todos visíveis no mobile `390px` com `gap: 0.875rem` e `font-size: var(--text-sm)` — **não ocultar** `.nav-link` abaixo de `768px`!).
  - `.nav-link`: `font-size: var(--text-sm); font-weight: 500; color: var(--text-secondary); padding: 0.25rem 0; position: relative; transition: color var(--duration-base) var(--ease-out);`
  - `.nav-link:hover`, `.nav-link.active`: `color: var(--text-primary);` (com sublinhado hairline `2px` em `var(--accent)` apenas no estado `.active`).

### 3.2. Hero (`.hero-section`)
- **Zero 50/50 split, zero `.hero-badge`, zero `.telemetry-grid`, zero segundo botão fantasma.**
- **Fundo que sangra ao topo (`y = 0`):** gradiente atmosférico arquitetônico muito sutil em Marine Ink (sem blob neon difuso):
  ```css
  .hero-section {
    padding-top: calc(64px + clamp(2.5rem, 5vw, 4.5rem));
    padding-bottom: clamp(3rem, 6vw, 5rem);
    background:
      radial-gradient(ellipse 80% 55% at 50% -10%, rgba(56, 189, 248, 0.09), transparent 70%),
      var(--bg-canvas);
    border-bottom: 1px solid var(--border-hairline);
  }
  ```
- **Estrutura de abertura:**
  - Começa diretamente pelo `<h1>` monumental (`max-width: 18ch`):
    `Sistemas interativos direto no navegador`
    - CSS: `font-size: var(--text-hero); font-weight: 700; line-height: 0.96; letter-spacing: -0.035em; color: var(--text-primary);`
    - Sem `<br><em>`, sem spans neon.
  - Copy de apoio (`19 palavras`, `<= 25` palavras):
    `Dezesseis aplicações de física computacional, bancos de dados e criptografia em JavaScript puro, sem servidor nem etapas de build.`
    - CSS: `font-size: var(--text-body); color: var(--text-secondary); max-width: 54ch; margin-top: 1.25rem;`
  - **1 único CTA primário:**
    ```html
    <div class="hero-cta">
      <a href="#laboratorio" class="btn btn-primary">Explorar projetos</a>
    </div>
    ```

### 3.3. Palco Interativo de Sistemas (`.hero-stage`)
Posicionado imediatamente abaixo do CTA dentro do mesmo `.container` do Hero, visível na dobra em desktop (`1440x900`) como uma bancada técnica viva.

- **Controles do Palco (Controle Segmentado Conectado):** 4 sistemas centrais selecionáveis:
  1. `CyberSec Lab` (`data-stage="cybersec"`, `./p_cybersec/index.html`)
  2. `QuantumLab 1D` (`data-stage="quantum"`, `./p_quantum/index.html`)
  3. `SQL-to-ERD` (`data-stage="sqlerd"`, `./p_sqlerd/index.html`)
  4. `Secret Vault` (`data-stage="vault"`, `./p_vault/index.html`)

- **Markup do `.hero-stage`:**
  ```html
  <div class="hero-stage" aria-label="Bancada interativa de sistemas">
    <div class="hero-stage-bar">
      <div class="segmented-control" role="tablist" aria-label="Selecionar sistema no palco">
        <button type="button" class="segment-btn active" role="tab" aria-selected="true" data-stage-target="cybersec" data-app-url="./p_cybersec/index.html" data-app-title="CyberSec Lab: OWASP Top 10 e Criptografia">
          CyberSec Lab
        </button>
        <button type="button" class="segment-btn" role="tab" aria-selected="false" data-stage-target="quantum" data-app-url="./p_quantum/index.html" data-app-title="QuantumLab 1D: TDSE e Tunelamento Quântico">
          QuantumLab 1D
        </button>
        <button type="button" class="segment-btn" role="tab" aria-selected="false" data-stage-target="sqlerd" data-app-url="./p_sqlerd/index.html" data-app-title="SQL-to-ERD Schema Analyzer">
          SQL-to-ERD
        </button>
        <button type="button" class="segment-btn" role="tab" aria-selected="false" data-stage-target="vault" data-app-url="./p_vault/index.html" data-app-title="Zero-Knowledge Secret Vault">
          Secret Vault
        </button>
      </div>

      <div class="hero-stage-actions">
        <button type="button" class="btn btn-primary preview-trigger-btn" id="hero-stage-sandbox-btn" data-app-url="./p_cybersec/index.html" data-app-title="CyberSec Lab: OWASP Top 10 e Criptografia">
          Abrir no Sandbox
        </button>
        <a href="./p_cybersec/index.html" target="_blank" rel="noopener noreferrer" class="text-link" id="hero-stage-external-link">
          Abrir em nova aba
        </a>
      </div>
    </div>

    <div class="hero-stage-viewport">
      <!-- Painel 1: CyberSec Lab (ativo inicial) -->
      <div class="stage-panel is-active" id="stage-panel-cybersec" role="tabpanel">
        <div class="stage-info">
          <h2 class="stage-title">Inspeção AST de SQL Injection e Web Crypto</h2>
          <p class="stage-desc">
            Alterna entre concatenação vulnerável e consulta parametrizada para visualizar a mudança na Árvore Sintática Abstrata.
          </p>
          <div class="stage-inline-toggle" role="group" aria-label="Modo de consulta SQL">
            <button type="button" class="inline-mode-btn is-active" data-sql-mode="vulnerable">Concatenação vulnerável</button>
            <button type="button" class="inline-mode-btn" data-sql-mode="prepared">Prepared statement</button>
          </div>
        </div>
        <div class="stage-visual">
          <pre class="stage-code"><code id="stage-cybersec-code">SELECT id, role FROM users WHERE email = '' OR '1'='1';
// AST: tautologia booleana injetada na cláusula WHERE</code></pre>
        </div>
      </div>

      <!-- Painel 2: QuantumLab 1D -->
      <div class="stage-panel" id="stage-panel-quantum" role="tabpanel" hidden>
        <div class="stage-info">
          <h2 class="stage-title">Equação de Schrödinger Dependente do Tempo</h2>
          <p class="stage-desc">
            Solver Crank-Nicolson O(N) para densidade de probabilidade e tunelamento em barreira de potencial finita.
          </p>
          <div class="stage-meta-line">Norma unitária 1.000000 · Algoritmo de Thomas TDMA · PML</div>
        </div>
        <div class="stage-visual">
          <svg class="stage-svg" viewBox="0 0 420 140" role="img" aria-label="Pacote de onda quântico diante de barreira de potencial">
            <line x1="20" y1="115" x2="400" y2="115" stroke="#1e293b" stroke-width="1"/>
            <rect x="215" y="34" width="28" height="81" fill="rgba(56, 189, 248, 0.14)" stroke="#38bdf8" stroke-width="1.5"/>
            <path d="M 24 115 Q 75 115 105 72 T 155 42 T 215 92 L 243 102 Q 290 108 396 115" fill="rgba(56, 189, 248, 0.18)" stroke="#38bdf8" stroke-width="2"/>
          </svg>
        </div>
      </div>

      <!-- Painel 3: SQL-to-ERD -->
      <div class="stage-panel" id="stage-panel-sqlerd" role="tabpanel" hidden>
        <div class="stage-info">
          <h2 class="stage-title">Parser DDL para grafo relacional em SVG</h2>
          <p class="stage-desc">
            Extrai chaves primárias e estrangeiras no navegador e traça conectores Bézier dinâmicos sem backend.
          </p>
          <div class="stage-meta-line">PostgreSQL · MySQL · SQLite · Exportação SVG e PNG</div>
        </div>
        <div class="stage-visual stage-erd-mini">
          <div class="mini-entity">
            <div class="mini-entity-head">users</div>
            <div class="mini-entity-row">id (PK) · BIGINT</div>
            <div class="mini-entity-row">email · VARCHAR</div>
          </div>
          <svg class="mini-connector" viewBox="0 0 64 48" aria-hidden="true">
            <path d="M 4 16 C 28 16, 36 32, 60 32" fill="none" stroke="#38bdf8" stroke-width="2"/>
            <circle cx="60" cy="32" r="3" fill="#38bdf8"/>
          </svg>
          <div class="mini-entity">
            <div class="mini-entity-head">orders</div>
            <div class="mini-entity-row">id (PK) · BIGINT</div>
            <div class="mini-entity-row">user_id (FK)</div>
          </div>
        </div>
      </div>

      <!-- Painel 4: Secret Vault -->
      <div class="stage-panel" id="stage-panel-vault" role="tabpanel" hidden>
        <div class="stage-info">
          <h2 class="stage-title">Cifragem autenticada AES-GCM na memória RAM</h2>
          <p class="stage-desc">
            Derivação PBKDF2 com 100.000 iterações e chave mestre volátil, sem expor credenciais em texto plano no disco.
          </p>
          <div class="stage-inline-toggle">
            <button type="button" class="inline-mode-btn" id="stage-vault-peek-btn">Simular descriptografia em RAM</button>
          </div>
        </div>
        <div class="stage-visual">
          <pre class="stage-code"><code id="stage-vault-code">cipher: AES-256-GCM | iv: 9f4c...b201 (12 bytes)
payload: ••••••••••••••••••••••••••••••••</code></pre>
        </div>
      </div>
    </div>
  </div>
  ```

- **CSS do `.hero-stage`:**
  - `.hero-stage`: `margin-top: clamp(2rem, 4vw, 3rem); background-color: var(--bg-surface); border: 1px solid var(--border-hairline); border-radius: var(--radius-md); overflow: hidden;`
  - `.hero-stage-bar`: `display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem; padding: 0.875rem 1.25rem; border-bottom: 1px solid var(--border-hairline); background-color: var(--bg-surface-elevated);`
  - `.hero-stage-viewport`: `padding: 1.5rem 1.25rem;`
  - `.stage-panel`: `display: grid; grid-template-columns: 1.05fr 1fr; gap: 1.5rem; align-items: center;` (`1fr` abaixo de `860px`).
  - `.stage-panel[hidden]`: `display: none;`
  - `.stage-title`: `font-size: var(--text-body); font-weight: 600; color: var(--text-primary); margin-bottom: 0.5rem;` (mantém os 3 passos de fonte!)
  - `.stage-desc`: `font-size: var(--text-body); color: var(--text-secondary); max-width: var(--prose-max);`
  - `.stage-meta-line`: `font-size: var(--text-sm); color: var(--text-muted); margin-top: 0.875rem; font-variant-numeric: tabular-nums;`
  - `.stage-code`: `font-family: var(--font-mono); font-size: var(--text-sm); line-height: 1.55; background-color: var(--bg-canvas); border: 1px solid var(--border-hairline); border-radius: var(--radius-sm); padding: 1rem; color: var(--text-primary); overflow-x: auto; margin: 0;`
  - Todos os textos no palco respeitam `>= 14px` (`--text-sm` ou `--text-body`). Zero `< 13px`!

---

## 4. Seção Destaques — 5 Case Studies (`#destaques`)

### 4.1. Cabeçalho da Seção
- Começar diretamente com `<h2>` (zero `.section-tag`):
  - `<h2>Cinco arquiteturas resolvidas no cliente</h2>`
  - `<p class="section-description">Soluções construídas para resolver parsers DDL, criptografia em memória, sincronia temporal, animações 3D e sanitização sem depender de servidor.</p>`

### 4.2. Estrutura Aberta dos 5 Case Studies (Zero Caixas Aninhadas)
Cada `.case-study-item` ocupa a largura do `.container` em grid de 2 colunas (`1.1fr 1fr`, alternando `.reverse` via `order`), separado do próximo item apenas por `border-top: 1px solid var(--border-hairline)` e `padding-block: clamp(2.5rem, 5vw, 4rem)`.

- **Limpeza obrigatória no Markup:**
  - **Remover:** `.project-num` (`01 // ...`), `.window-controls` (bolinhas decorativas vermelha/amarela/verde), `.window-status` (`LIVE PARSER`, `ENCRYPTED RAM`, `RUNNING` + `.status-pulse-dot`), `.tech-pills` / `.tech-pill` e as caixas bordadas `.challenge-block` / `.solution-block`.
  - **Janela Visual (`.case-study-window`):** manter a moldura limpa (`background: var(--bg-surface); border: 1px solid var(--border-hairline); border-radius: var(--radius-md); overflow: hidden;`) e os **5 mockups HTML/SVG originais** (`mockup-sqlerd`, `mockup-vault`, `mockup-pomodoro`, `mockup-memory`, `mockup-markdown`), removendo apenas badges sintéticos decorativos dentro dos mockups:
    - Case 1 (`p_sqlerd`): remover `.mock-code-badge` (`DDL Parser`) e `.mock-canvas-badge` (`AST -> Dynamic SVG`); manter `schema.sql` em texto simples `--text-sm` e todo o diagrama `users` -> SVG Bézier -> `orders`.
    - Case 2 (`p_vault`): remover `.badge-cat` (`API Key`, `Servidor`) em forma de cápsula e trocar por texto simples `--text-sm` à direita; manter barra de algoritmo, auto-lock e barra de entropia.
    - Case 3 (`p_pomodoro`): remover `.mock-badge-mode` (`MODO FOCO`) como cápsula `ALL CAPS` — renderizar `Modo foco` em texto simples `--text-sm`; manter anel `25:00`, botões simulados e dots de ciclo.
    - Case 4 (`p_memory`): remover `.stat-badge` bordados e `.engine-tag` como cápsula; manter grid 3D de cartas e contadores com `tabular-nums`.
    - Case 5 (`p_markdown`): remover `.xss-shield` em cápsula e trocar `.pane-tag` de `INPUT EDITOR` / `OUTPUT RENDERIZADO` (`ALL CAPS`) para `Editor Markdown` e `Saída sanitizada` em sentence case (`--text-sm`, sem background/borda).
- **Coluna Editorial (`.case-study-details`):**
  ```html
  <div class="case-study-details">
    <h3 class="case-study-title">SQL-to-ERD Schema Analyzer</h3>

    <div class="case-editorial-row">
      <h4 class="case-label">Desafio técnico</h4>
      <p>...</p>
    </div>

    <div class="case-editorial-row">
      <h4 class="case-label">Solução implementada</h4>
      <p>...</p>
    </div>

    <p class="case-stack-line">
      Vanilla JS ES6+ · AST Tokenizer · Dynamic SVG Bézier · Matrix Pan &amp; Zoom · Canvas Offscreen 2x
    </p>

    <div class="case-actions">
      <button type="button" class="btn btn-primary preview-trigger-btn" data-app-url="./p_sqlerd/index.html" data-app-title="SQL-to-ERD Schema Analyzer">
        Abrir Preview
      </button>
      <a href="./p_sqlerd/index.html" target="_blank" rel="noopener noreferrer" class="text-link">Abrir aplicação</a>
      <a href="https://github.com/sanjrhoff/portifolio/blob/main/p_sqlerd/index.html" target="_blank" rel="noopener noreferrer" class="text-link">Código no GitHub</a>
    </div>
  </div>
  ```
- **CSS Editorial dos Case Studies:**
  - `.case-study-title`: `font-size: var(--text-heading); font-weight: 700; letter-spacing: -0.025em; line-height: 1.15; color: var(--text-primary); margin-bottom: 1.5rem;`
  - `.case-editorial-row`: `padding-top: 1rem; margin-top: 1rem; border-top: 1px solid var(--border-hairline);` (primeiro `.case-editorial-row` sem `border-top`, criando exatamente **um divisor `1px`** entre Desafio técnico e Solução implementada).
  - `.case-label`: `font-size: var(--text-sm); font-weight: 600; color: var(--accent); margin-bottom: 0.4rem;` (sentence case!).
  - `.case-editorial-row p`: `font-size: var(--text-body); color: var(--text-secondary); max-width: var(--prose-max);`
  - `.case-stack-line`: `font-size: var(--text-sm); color: var(--text-muted); margin-top: 1.25rem;`
  - `.case-actions`: `display: flex; align-items: center; flex-wrap: wrap; gap: 1.25rem; margin-top: 1.5rem;` (**1 botão primário** + 2 links textuais discretos sem borda).
- **Correção de Copy no Case 4 (`p_memory`):**
  Remover os travessões `—` do texto original:
  `Em jogos de memória baseados em eventos no DOM, cliques múltiplos e rápidos do jogador causam race conditions graves, abrindo três ou mais cartas simultaneamente e corrompendo a validação de pares, além do desafio de renderizar rotações 3D fluidas a 60 FPS sem engines externas.`

---

## 5. Laboratório Completo (`#laboratorio` — 16 Projetos)

### 5.1. Cabeçalho & Controle Segmentado Conectado
- Começar diretamente com `<h2>`: `Laboratório completo de aplicações` (zero `.section-tag`).
- Substituir os 6 `.filter-pill` soltos por **1 Controle Segmentado Conectado (`.segmented-control`)**:
  ```html
  <div class="segmented-control lab-filters" role="tablist" aria-label="Filtrar aplicações por categoria">
    <button type="button" class="segment-btn active" data-filter="all" role="tab" aria-selected="true">
      Todos <span class="segmented-count">(16)</span>
    </button>
    <button type="button" class="segment-btn" data-filter="fisica" role="tab" aria-selected="false">
      Física e simulação <span class="segmented-count">(6)</span>
    </button>
    <button type="button" class="segment-btn" data-filter="bancos" role="tab" aria-selected="false">
      Bancos e segurança <span class="segmented-count">(3)</span>
    </button>
    <button type="button" class="segment-btn" data-filter="productivity" role="tab" aria-selected="false">
      Produtividade <span class="segmented-count">(4)</span>
    </button>
    <button type="button" class="segment-btn" data-filter="games" role="tab" aria-selected="false">
      Jogos <span class="segmented-count">(2)</span>
    </button>
    <button type="button" class="segment-btn" data-filter="utils" role="tab" aria-selected="false">
      Utilitários <span class="segmented-count">(1)</span>
    </button>
  </div>
  ```
- **CSS do `.segmented-control`:**
  - `display: inline-flex; flex-wrap: wrap; background-color: var(--bg-surface); border: 1px solid var(--border-hairline); border-radius: var(--radius-sm); overflow: hidden; margin-bottom: 2.25rem;`
  - `.segment-btn`: `font-size: var(--text-sm); font-weight: 500; color: var(--text-secondary); padding: 0.55rem 0.95rem; border-right: 1px solid var(--border-hairline); background: transparent; transition: background-color var(--duration-fast) var(--ease-out), color var(--duration-fast) var(--ease-out);`
  - `.segment-btn:last-child`: `border-right: none;`
  - `.segment-btn:hover`: `color: var(--text-primary); background-color: var(--bg-surface-hover);`
  - `.segment-btn.active`: `background-color: var(--accent); color: var(--text-on-accent); font-weight: 600;`
  - `.segmented-count`: `font-variant-numeric: tabular-nums;`
  - Em mobile (`@media (max-width: 768px)`), `.lab-filters` deve usar `display: flex; overflow-x: auto; flex-wrap: nowrap; max-width: 100%;` com `.segment-btn { flex-shrink: 0; }` para manter o formato conectado sem quebra feia nem overflow da página.

### 5.2. Grade e Estrutura dos 16 Cards (`.lab-card`)
- Grade: `display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 1.25rem;` (e `1fr` abaixo de `640px`).
- **Remoções obrigatórias:** eliminar `.lab-category-badge`, `.lab-status-badge` (`ONLINE` + `.dot-online`), `.lab-specs` (caixa interna aninhada) e `.lab-stack` (cápsulas `.tag`).
- **Estrutura limpa de cada `.lab-card`:**
  ```html
  <article class="lab-card" data-category="fisica" data-project="p_optics">
    <div class="lab-card-body">
      <p class="lab-category-label">Física computacional</p>
      <h3 class="lab-title">RayLens Lab: Ótica Geométrica e Ray Tracing</h3>
      <p class="lab-desc">
        Traçado vetorial 2D com Lei de Snell-Descartes, reflexão interna total e dispersão cromática de Cauchy em bancada com prismas e lentes.
      </p>
      <p class="lab-stack-line">Canvas 2D · Ray Tracing 2D · Snell-Descartes · Dispersão de Cauchy</p>
    </div>
    <footer class="lab-card-footer">
      <button type="button" class="btn btn-primary btn-sm preview-trigger-btn" data-app-url="./p_optics/index.html" data-app-title="RayLens Lab: Ótica Geométrica e Ray Tracing">
        Preview
      </button>
      <div class="lab-links">
        <a href="./p_optics/index.html" target="_blank" rel="noopener noreferrer" class="text-link">Abrir</a>
        <a href="https://github.com/sanjrhoff/portifolio/blob/main/p_optics/index.html" target="_blank" rel="noopener noreferrer" class="text-link">GitHub</a>
      </div>
    </footer>
  </article>
  ```
- **CSS do `.lab-card`:**
  - `display: flex; flex-direction: column; justify-content: space-between; background-color: var(--bg-surface); border: 1px solid var(--border-hairline); border-radius: var(--radius-md); padding: 1.5rem; transition: border-color var(--duration-base) var(--ease-out), transform var(--duration-base) var(--ease-out);`
  - `.lab-card:hover`: `border-color: var(--border-strong); transform: translateY(-2px);`
  - `.lab-card.hidden-card`: `display: none;`
  - `.lab-category-label`: `font-size: var(--text-sm); font-weight: 500; color: var(--accent); margin-bottom: 0.45rem;` (texto simples, sem borda/fundo/ALL CAPS).
  - `.lab-title`: `font-size: var(--text-body); font-weight: 600; color: var(--text-primary); line-height: 1.35; margin-bottom: 0.6rem;`
  - `.lab-desc`: `font-size: var(--text-body); color: var(--text-secondary); max-width: var(--prose-max); margin-bottom: 1rem;`
  - `.lab-stack-line`: `font-size: var(--text-sm); color: var(--text-muted);`
  - `.lab-card-footer`: `display: flex; align-items: center; justify-content: space-between; gap: 1rem; margin-top: 1.25rem; padding-top: 1rem; border-top: 1px solid var(--border-hairline);`
  - `.lab-links`: `display: flex; align-items: center; gap: 1rem;`

### 5.3. Inventário Preservado dos 16 Projetos (Sem Travessões `—`)

| # | `data-project` | `data-category` | Categoria (texto simples) | Título limpo (`<h3>` & `data-app-title`) | `data-app-url` / `href` |
| :-: | :--- | :--- | :--- | :--- | :--- |
| 1 | `p_sqlerd` | `bancos` | Bancos de dados e grafos | `SQL-to-ERD Schema Analyzer` | `./p_sqlerd/index.html` |
| 2 | `p_vault` | `bancos` | Criptografia e segurança | `Zero-Knowledge Secret Vault` | `./p_vault/index.html` |
| 3 | `p_pomodoro` | `productivity` | Produtividade e Web APIs | `Pomodoro Timer Pro` | `./p_pomodoro/index.html` |
| 4 | `p_memory` | `games` | Jogos e estado | `Tavern's Memory RPG` | `./p_memory/index.html` |
| 5 | `p_markdown` | `productivity` | Produtividade e segurança | `Markdown Previewer` | `./p_markdown/index.html` |
| 6 | `p_notes` | `productivity` | Produtividade e storage | `Markdown Notes App` | `./p_notes/index.html` |
| 7 | `p_flashcards` | `productivity` | Produtividade e estudos | `Flashcards 3D Study` | `./p_flashcards/index.html` |
| 8 | `p_quiz` | `games` | Jogos e SPA | `Quiz Master Pro` | `./p_quiz/index.html` |
| 9 | `p_weather` | `utils` | Utilitários e APIs | `Glass Weather App` | `./p_weather/index.html` |
| 10 | `p_optics` | `fisica` | Física computacional | `RayLens Lab: Ótica Geométrica e Ray Tracing` | `./p_optics/index.html` |
| 11 | `p_gravity` | `fisica` | Física computacional | `OrbitN: Gravitação de N-Corpos e Dinâmica Orbital` | `./p_gravity/index.html` |
| 12 | `p_waves` | `fisica` | Física computacional | `WaveLab 2D: Equação de Onda FDTD e Dupla Fenda` | `./p_waves/index.html` |
| 13 | `p_field` | `fisica` | Física computacional | `FieldLorentz: Campos Coulombianos RK4 e Ciclotron` | `./p_field/index.html` |
| 14 | `p_chaos` | `fisica` | Física computacional | `ChaosPendulum: Pêndulo Duplo RK4 e Atrator Caótico` | `./p_chaos/index.html` |
| 15 | `p_quantum` | `fisica` | Física computacional | `QuantumLab 1D: TDSE e Crank-Nicolson O(N)` | `./p_quantum/index.html` |
| 16 | `p_cybersec` | `bancos` | Segurança e criptografia | `CyberSec Lab: OWASP Top 10 e Criptografia Interativa` | `./p_cybersec/index.html` |

Todos os 16 links para o GitHub devem seguir exatamente `https://github.com/sanjrhoff/portifolio/blob/main/<data-project>/index.html`.

---

## 6. Seção Sobre, Footer & Modal de Sandbox

### 6.1. Seção Sobre (`#sobre`)
- Começa direto com `<h2>`: `Fundamentos da Web Platform sem camadas opacas` (zero `.section-tag`).
- **Remover:** `.about-bio-card`, `.bio-badge`, `.bio-metrics` em caixa bordada e os 3 `.skill-group-card` / `.group-icon-wrap`.
- **Layout Editorial de 2 Colunas (`.about-layout`):** `display: grid; grid-template-columns: 1.15fr 1fr; gap: clamp(2rem, 5vw, 4.5rem); align-items: start;` (`1fr` abaixo de `960px`).
  - **Coluna Esquerda (`.about-prose`):**
    - `<h3>` em `--text-body` (`font-weight: 600; color: var(--text-primary)`): `Pragmatismo técnico, código sustentável e domínio do navegador.`
    - 2 parágrafos em `--text-body` (`max-width: 65ch`, **zero travessões `—`** — substituir `funciona — manipulação` por `funciona: manipulação` e `cliente — unindo` por `cliente, unindo`).
    - Métricas em linha tipográfica separada por `border-top` e `border-bottom` de `1px solid var(--border-hairline)` com `font-variant-numeric: tabular-nums`:
      - `16/16` Apps nativas no repositório · `ES6+` Padrão JavaScript · `100%` Execução client-side
    - Ação: **1 CTA primário** (`Explorar perfil no GitHub`) + 1 link textual discreto (`Ver código deste portfólio`).
  - **Coluna Direita (`.skills-columns`):**
    - Os 3 grupos (`Linguagens e Core Web`, `Web APIs e segurança no cliente`, `Engenharia e tooling`) apresentados como blocos abertos separados apenas por `border-top: 1px solid var(--border-hairline)` e `padding-block: 1.25rem` (primeiro bloco sem `border-top`), com `<h4>` em `--text-body` (`font-weight: 600`) e itens em `--text-body` / `--text-sm`. Zero bordas em volta dos grupos.

### 6.2. Footer (`.site-footer`)
- **Remover:** `.uptime-badge` e `.dot-online`.
- Estrutura em duas faixas separadas por `1px solid var(--border-hairline)`:
  - Superior: wordmark `sandro.dev` (`--text-wordmark`), tagline curta (`--text-sm`, `--text-secondary`) e link direto para o repositório (`github.com/sanjrhoff/portifolio`).
  - Inferior: copyright (`© 2026 Sandro.`) e links internos (`Início`, `Destaques`, `Laboratório`, `Sobre`, `GitHub`) em `--text-sm`.

### 6.3. Modal de Sandbox (`#preview-modal`)
- Preservar integralmente todos os IDs e atributos esperados pelo `script.js`:
  - `#preview-modal` (`hidden`, `role="dialog"`, `aria-modal="true"`)
  - `#preview-iframe` (`sandbox="allow-scripts allow-same-origin allow-forms allow-popups"`)
  - `#modal-app-title`, `#modal-external-btn`, `#modal-reload-btn`, `#modal-close-btn`, `#modal-close-dot`, `#modal-loader`
- Remover `.esc-badge` estilizada como pílula; exibir `Fechar (Esc)` em `--text-sm` simples no botão fechar.
- Spinner de carregamento e eventual estado de erro usam `--accent` (`#38bdf8`) e `--status-danger` (`#f87171`) — único uso intencional de cor de estado na página.

---

## 7. Transições, Acessibilidade & Comportamento (`styles.css` + `script.js`)

### 7.1. Higiene de Transições (`styles.css`)
- **Zero `transition: all`** em todo o CSS. Toda regra interativa declara propriedades explícitas:
  ```css
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    font-size: var(--text-sm);
    font-weight: 600;
    padding: 0.625rem 1.25rem;
    border-radius: var(--radius-sm);
    white-space: nowrap;
    transition:
      background-color var(--duration-base) var(--ease-out),
      border-color var(--duration-base) var(--ease-out),
      color var(--duration-base) var(--ease-out),
      transform var(--duration-base) var(--ease-out);
  }
  ```
- **Bloco obrigatório ao final de `styles.css`:**
  ```css
  @media (prefers-reduced-motion: reduce) {
    html {
      scroll-behavior: auto;
    }

    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
  ```

### 7.2. Interatividade em `script.js`
1. **Header Scroll State:**
   - Listener `scroll` com `{ passive: true }` alternando `.is-scrolled` em `#site-header` quando `window.scrollY > 16` (também executado uma vez na inicialização).
2. **Palco Interativo do Hero (`.hero-stage`):**
   - Seletores `[data-stage-target]` alternam `.active` e `aria-selected`, exibem o `#stage-panel-<id>` correspondente (removendo/aplicando `hidden` e `.is-active`), e atualizam `data-app-url` + `data-app-title` em `#hero-stage-sandbox-btn` e `href` em `#hero-stage-external-link`.
   - Sub-interação no painel `CyberSec Lab`: botões `[data-sql-mode]` alternam o trecho em `#stage-cybersec-code` entre concatenação vulnerável e prepared statement parametrizado.
   - Sub-interação no painel `Secret Vault`: botão `#stage-vault-peek-btn` alterna temporariamente `#stage-vault-code` entre payload cifrado AES-256-GCM e chave decifrada em RAM simulada.
3. **Filtro do Laboratório (`.lab-filters .segment-btn`):**
   - Atualiza `.active` e `aria-selected` no controle segmentado.
   - Alterna `.hidden-card` nos `.lab-card` sem injetar `card.style.transition` inline; se `!window.matchMedia('(prefers-reduced-motion: reduce)').matches`, aplica classe CSS `.is-entering` por `200ms` com `@keyframes cardEnter` apenas em `opacity` e `transform`.
4. **Modal Sandbox & IntersectionObserver:**
   - Manter 100% da lógica existente de `openSandbox`, `closeSandbox`, `reloadSandbox`, tecla `Escape`, clique no backdrop e `IntersectionObserver` de links ativos na navegação.
