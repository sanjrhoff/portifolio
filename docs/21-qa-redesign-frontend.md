# Relatório de QA & Reality Check — Redesign Frontend (`docs/21-qa-redesign-frontend.md`)

**Escopo auditado:** [`index.html`](../index.html), [`styles.css`](../styles.css), [`script.js`](../script.js) e os 16 diretórios `./p_*/index.html` em `c:\Users\Sandro\Desktop\UP_SANDRO\SANDRO\portifolio\`.  
**Referências:** `gemini-frontend-design/SKILL.md` (Seção 5) e [`20-ui-redesign-frontend.md`](./20-ui-redesign-frontend.md).  
**Status final:** **APROVADO** (1 defeito real de layout responsivo encontrado em `styles.css`, corrigido e revalidado em `1440x900`, `880x900` e `390x844`).

---

## 1. Defeito Encontrado e Corrigido Diretamente

### Clipping em Grid/Flex para blocos `<pre>` e mockups em `390px` (`styles.css`)
- **Achado inicial (Playwright + inspeção visual em `390x844`):**
  - Em `390px`, os itens filhos de CSS Grid em `.stage-panel` (`.stage-info` e `.stage-visual`) e em `.case-study-item` / `.mock-erd-layout` não definiam `min-width: 0;`.
  - Por padrão do CSS Grid (`minmax(auto, 1fr)`), blocos `<pre class="stage-code">` (`scrollWidth = 620px`) e `<pre class="mock-sql-pre">` expandiram a trilha `1fr` além da largura do contêiner (`360px`), fazendo `.hero-stage` (`scrollWidth = 642px`) e `.case-study-window` (`sql-to-erd.visualizer.app`) sofrerem clipping na borda direita em `overflow: hidden` — cortando texto, botão secundário e código em vez de ativar `overflow-x: auto`.
- **Correção aplicada em [`styles.css`](../styles.css):**
  - Adicionado `min-width: 0;` aos filhos diretos de `.stage-panel > *`, `.case-study-item > *`, `.mock-erd-layout > *`, `.mock-split-pane > *`, `.lab-grid > *` e `.about-layout > *`.
  - Alterado `.stage-inline-toggle` de `display: inline-flex` para `display: flex`.
  - Adicionado `max-width: 100%; overflow-x: auto;` em `.stage-erd-mini` e `overflow-x: auto;` em `.mock-editor-pane, .mock-preview-pane`.
- **Revalidação pós-correção (Playwright em Chromium headless):**
  - `1440x900`: `docW = 1440`, `overflowX = false`, `clippedStage = false`, `clippedWindows = []`, `navWrap = false`, `errors = []`.
  - `880x900`: `docW = 880`, `overflowX = false`, `clippedStage = false`, `clippedWindows = []`, `navWrap = false`, `errors = []`.
  - `390x844`: `docW = 390`, `overflowX = false`, `clippedStage = false`, `clippedWindows = []`, `navWrap = false`, `errors = []`.

---

## 2. Auditoria do Checklist `gemini-frontend-design`

### 2.1. Abertura e Hero (`.hero-section` + `.hero-stage`)
- [x] **Hero abre direto no `<h1>`:** `<h1 class="hero-title">Sistemas interativos direto no navegador</h1>` sem eyebrow/kicker prévio.
- [x] **Copy `<= 25` palavras:** `.hero-subtitle` possui **19 palavras** (*"Dezesseis aplicações de física computacional, bancos de dados e criptografia em JavaScript puro, sem servidor nem etapas de build."*).
- [x] **1 CTA primário no Hero:** `.hero-cta` contém apenas `<a href="#laboratorio" class="btn btn-primary">Explorar projetos</a>`.
- [x] **Palco interativo acima da dobra:** `.hero-stage` renderiza em `y = 467px..720px` no viewport `1440x900`.
- [x] **Zero KPI/spec strip no fundo do Hero:** `.telemetry-grid` e similares removidos integralmente.
- [x] **Header em 1 linha transparente em `y = 0`:** `<header class="site-header">` sangra sobre o Hero em `y = 0`, permanece em 1 linha (`height: 65px`, `navWrap = false`) tanto em `1440px` quanto em `390px`, e aplica superfície translúcida ao rolar (`.is-scrolled`).

### 2.2. Disciplina Tipográfica
- [x] **Máximo 2 famílias de fonte:** `--font-sans` (`Space Grotesk`) e `--font-mono` (`JetBrains Mono`, restrita a `code`, `pre`, trechos SQL/código e títulos técnicos de janela de mockup). *(Nota: o projeto mantém a folha de ícones `font-awesome/6.5.1` no `<head>` para os ícones `<i class="fas ...">` dos mockups e modal).*
- [x] **3 tamanhos de fonte no corpo abaixo do Hero:** `--text-heading` (`clamp(1.5rem, 2.5vw, 2rem)`), `--text-body` (`1rem`), `--text-sm` (`0.875rem`). Exceções restritas à dobra: `--text-hero` e `--text-wordmark`.
- [x] **Zero `< 13px` (`0.8125rem`) no CSS/acima da dobra:** menor valor declarado é `clamp(0.8125rem, 3.3vw, 0.875rem)` para `.nav-link` abaixo de `480px` (`>= 13px`).
- [x] **Sentence case em labels e botões:** zero ocorrências de `text-transform: uppercase` em `styles.css`; zero micro-labels em `ALL CAPS` em HTML/JS.
- [x] **Largura de leitura `<= 65ch`:** `--prose-max: 65ch` aplicado a `.section-header`, `.section-description`, `.stage-desc`, `.case-editorial-row p`, `.lab-desc`, `.about-prose p`, `.footer-tagline`, e `max-width: 54ch` em `.hero-subtitle`.

### 2.3. Zero Clutter Decorativo
- [x] **Zero `.section-tag`, zero badges/cápsulas decorativas não-interativas:** removidos `.section-tag`, `.hero-badge`, `.status-pill`, `.tech-pill`, `.filter-pill`, `.esc-badge`, `.badge-cat`, `.mock-badge-mode`, `.stat-badge`, `.engine-tag`, `.xss-shield`, `.lab-category-badge`, `.lab-status-badge`, `.uptime-badge`.
- [x] **Zero prefixos `01 //` e zero `"LIVE"`/`"ONLINE"` falsos:** verificado em todo `index.html`.
- [x] **Máximo 1 CTA primário por seção/card + controle segmentado conectado:** `.segmented-control` aplicado na barra do `.hero-stage` e nos filtros `#laboratorio .lab-filters`; cada card e case study tem 1 botão `.btn-primary` acompanhado apenas de `.text-link` sem borda.
- [x] **Zero caixas aninhadas dentro de caixas:** removidos `.challenge-block`, `.solution-block`, `.lab-specs`, `.about-bio-card`, `.bio-metrics`, `.skill-group-card`; conteúdo editorial e habilidades estruturados com espaçamento e divisores `1px` (`--border-hairline`).

### 2.4. Higiene de Copy & CSS
- [x] **Zero travessões (`—`, `&mdash;`) ou en-dashes espaçados (` – `, `&ndash;`):** `0` ocorrências em `index.html`, `styles.css` e `script.js`.
- [x] **Zero `<br><em>`:** `0` ocorrências em `index.html`.
- [x] **Zero `transition: all`:** `0` ocorrências em `styles.css`; todas as transições declaram propriedades explícitas.
- [x] **`@media (prefers-reduced-motion: reduce)` completo:** presente em `styles.css` (linhas 1908–1921) e respeitado em `script.js` (`prefersReducedMotion`).

---

## 3. Integridade Funcional e Caminhos para GitHub Pages

- **Existência dos 16 projetos no sistema de arquivos (`./p_*/index.html`):** todos os 16 diretórios e arquivos `index.html` confirmados como existentes (`True`):
  `p_sqlerd`, `p_vault`, `p_pomodoro`, `p_memory`, `p_markdown`, `p_notes`, `p_flashcards`, `p_quiz`, `p_weather`, `p_optics`, `p_gravity`, `p_waves`, `p_field`, `p_chaos`, `p_quantum`, `p_cybersec`.
- **Integridade de links relativos e `data-app-url`:** todos os 50 caminhos `./...` presentes em `index.html` apontam para arquivos existentes; todos os 16 cards de `#laboratorio` têm `data-app-url`, `href` de abertura e link do GitHub consistentes com `data-project`.
- **Sintaxe JavaScript:** `node -c script.js` finalizou com código `0` após a última edição.
- **Referências DOM em `script.js`:** todos os 14 IDs consultados via `getElementById` existem em `index.html`.
- **Testes interativos em navegador (Playwright):**
  - Alternância das 4 abas do `.hero-stage` (`cybersec`, `quantum`, `sqlerd`, `vault`) e sub-controles (`[data-sql-mode]`) sem erros de runtime (`errors=[]`).
  - Filtros do Laboratório validados com contagem exata: `all` (16), `fisica` (6), `bancos` (3), `productivity` (4), `games` (2), `utils` (1).
  - Modal Sandbox (`#preview-modal`): abertura via botão de preview, carregamento de `iframe.src` (`./p_cybersec/index.html`) e fechamento via `Escape` validados.
