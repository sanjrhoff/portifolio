# Plano 19 — Redesign Frontend (Conformidade `gemini-frontend-design`)

**Escopo:** Refatoração integral da interface do portfólio principal ([`index.html`](../index.html), [`styles.css`](../styles.css) e [`script.js`](../script.js)) para aderência estrita à skill `gemini-frontend-design`, preservando 100% das 16 aplicações (`./p_*/index.html`), links de repositório no GitHub e o modal de Sandbox interativo (`#preview-modal`).

---

## 1. Auditoria de Violações Atuais

| Área | Violação Identificada no Código Atual | Regra Violada (`gemini-frontend-design`) |
| :--- | :--- | :--- |
| **Header** | `.status-pill` com `.status-dot` pulsante (`Disponível para projetos & estágio`); `.site-header` com fundo glass e `border-bottom` visível já em `y = 0`; `.brand-logo` (`1.05rem`) sem destaque proporcional frente aos links; links `.nav-link` ocultos (`display: none`) abaixo de `768px`. | Navegação compacta em 1 linha, wordmark dominante, header transparente/sem borda em `y = 0` com separação limpa apenas ao rolar; zero status sintéticos pulsantes. |
| **Hero** | `.hero-badge` (`.code-comment` cápsula eyebrow acima do `<h1>`); `<h1>` modesto (`clamp(2.2rem, 5vw, 3.4rem)`); `.hero-subtitle` com 33 palavras; 2 CTAs em `.hero-actions`; `.telemetry-grid` com 4 cards de KPI no rodapé do hero e rótulos de `11px` (`0.6875rem`) em `ALL CAPS`; layout genérico centrado sobre glow sem palco interativo imediato. | Abertura monumental sem eyebrow, `<= 25` palavras de apoio, 1 CTA primário, zero spec strip de 3–4 colunas no rodapé do hero, zero texto `< 13px` acima da dobra e presença de palco interativo vivo. |
| **Tipografia & Cor** | Mais de 10 tamanhos de fonte fragmentados abaixo do hero (`2.25rem` até `0.5625rem`); uso excessivo de `JetBrains Mono` em labels de UI (`.filter-btn`, `.telemetry-value`, `.lab-category-badge`, `.metric-num`); rótulos `ALL CAPS` com tracking largo (`.section-tag`, `.block-title`, `.lab-category-badge`, `.pane-tag`); blocos de texto (`.bio-text`, `.hero-subtitle`) sem limite `<= 65ch`. | Máximo 2 famílias (`Inter` + `JetBrains Mono` restrita a trechos de código, usando `tabular-nums` na sans para contadores/métricas); exatamente 3 tamanhos no corpo (`--text-heading`, `--text-body`, `--text-sm`); sentence case; prosa `<= 65ch`. |
| **Case Studies (5)** | `.section-tag` acima do `<h2>`; prefixos decorativos `01 //` a `05 //`; `.window-status` sintético (`LIVE PARSER`, `ENCRYPTED RAM`, `RUNNING`) com `.status-pulse-dot`; caixas aninhadas (`.case-study-card` > `.case-study-window` + `.case-block` + `.tech-pills` + subcards internos nos mockups); cápsulas `.tech-pill` não-interativas; parede de 3 botões em `.case-actions`; `.block-title` em `ALL CAPS`. | Zero eyebrows e zero numeração decorativa; zero cápsulas/tags não-interativas; zero telemetria `"LIVE"`/`"RUNNING"`; sem card dentro de card (usar divisores `1px` e espaço negativo); no máximo 1 CTA primário + ação secundária discreta em link de texto. |
| **Laboratório (16)** | `.section-tag` acima do `<h2>`; `.filter-bar` com 6 botões cápsula soltos (`.filter-pill`); `.lab-card` com `.lab-card-header` em `ALL CAPS` + `.lab-status-badge` (`ONLINE` + `.dot-online`), `.lab-specs` em caixa aninhada, `.lab-stack` com ~80 `.tag` decorativas e `.lab-card-footer` com parede de 3 botões. | Controle segmentado conectado para filtros (sem botões soltos); zero cápsulas `.tag`, zero badges de categoria/status `ONLINE`; eliminar `.lab-specs` encaixotado em favor de lista limpa separada por divisor `1px`; simplificar ações do card. |
| **Sobre & Footer** | `.section-tag` acima do `<h2>`; `.about-bio-card` contendo `.bio-badge` (eyebrow), `.bio-metrics` (card aninhado) e 2 botões; `.skills-matrix` com 3 `.skill-group-card` + `.group-icon-wrap`; footer com `.uptime-badge` (`100% Static & Hosted on GitHub Pages` + `.dot-online`). | Estrutura limpa com divisores `1px` e ritmo editorial; zero cards-dentro-de-cards; zero badges sintéticos de uptime/disponibilidade. |
| **Copy & CSS** | Travessões `—` em `index.html` (Case 4 e títulos/atributos dos projetos 10–16); títulos com foco em spec (`Engenharia em Prática: 5 Aplicações Centrais`); `transition: all` em `.btn`, `.filter-btn`/`.filter-pill` e `.modal-action-btn`; ausência de `@media (prefers-reduced-motion: reduce)`; animação infinita `pulse-dot`. | Zero travessões `—` em HTML/JS; títulos orientados a benefício/valor; transições com propriedades explícitas (`140ms–240ms`, `cubic-bezier(0.22, 1, 0.36, 1)`); suporte completo a `prefers-reduced-motion: reduce`. |

---

## 2. Escopo das Transformações por Área

### 2.1. Tokens, Tipografia e Higiene de CSS (`styles.css`)
- **Famílias tipográficas (máx. 2):**
  - `--font-sans`: `'Inter', -apple-system, BlinkMacSystemFont, sans-serif` para toda a interface, headings e métricas (com `font-variant-numeric: tabular-nums` nos contadores e valores numéricos).
  - `--font-mono`: `'JetBrains Mono', monospace` aplicada **exclusivamente** a elementos `<code>`, `<pre>` e trechos reais de código/SQL nos previews.
- **Escala tipográfica travada em 3 passos abaixo do hero:**
  - `--text-heading: clamp(1.375rem, 2.2vw, 1.75rem)` (22px–28px) para `<h2>` e títulos de destaque.
  - `--text-body: 1rem` (16px) para parágrafos, listas, descrições de projetos e títulos de cards `<h3>` (diferenciados por peso `600`/`700` e cor `--text-primary`, sem criar passos intermediários de `20px–24px`).
  - `--text-sm: 0.875rem` (14px) para labels de UI, navegação, metadados inline, botões e rodapé.
  - **Regra acima da dobra:** nenhum texto no header ou hero pode ter menos que `13px` (`0.8125rem`).
- **Paleta e Superfícies:** manter a identidade dark técnica em Zinc + Cyan deliberado (`--bg-canvas: #09090b`, `--bg-surface: #111114`, `--text-primary: #f4f4f5`, `--text-secondary: #a1a1aa`, `--accent-cyan: #06b6d4`, `--accent-cyan-hover: #22d3ee`), garantindo contraste mínimo WCAG AA `4.5:1` em textos secundários/muted (`--text-muted: #8b8b96` sobre `#09090b`).
- **Transições e Acessibilidade de Movimento:**
  - Substituir toda ocorrência de `transition: all` por propriedades explícitas (`color`, `background-color`, `border-color`, `transform`, `opacity`).
  - Padronizar duração em `180ms` (`cubic-bezier(0.22, 1, 0.36, 1)`).
  - Remover `@keyframes pulse-dot` e `.status-pill` / `.status-pulse-dot` / `.dot-online`.
  - Adicionar bloco `@media (prefers-reduced-motion: reduce)` no final de `styles.css` desabilitando `scroll-behavior: auto`, animações e transições de movimento.

### 2.2. Header (`index.html`, `styles.css`, `script.js`)
- Estrutura enxuta em **1 linha compacta**:
  - **Wordmark dominante:** `sandro.dev` em `Inter` `700`, `1.25rem` (`20px`), tracking `-0.03em` (com `.dev` em `--accent-cyan-hover`), substituindo os colchetes `</>` mono de `1.05rem`.
  - **Navegação (`<nav class="nav-links">`):** links curtos em sentence case (`Destaques`, `Laboratório`, `Sobre`, `GitHub`) em `0.875rem` (`14px`) com bom espaçamento, visíveis em desktop e responsivos em `390px` (compactando padding/gap sem ocultar as seções principais).
  - Remover completamente `.status-pill` do header.
- **Comportamento de Scroll:**
  - `.site-header` fixo no topo (`position: fixed; top: 0; inset-inline: 0`) com `background: transparent` e `border-bottom: 1px solid transparent` em `y = 0`, permitindo que a superfície do hero sangre até `y = 0`.
  - Em `script.js`, adicionar listener de `scroll` (`passive: true`) que alterna a classe `.is-scrolled` quando `window.scrollY > 16`, aplicando fundo translúcido (`rgba(9, 9, 11, 0.86)` + `backdrop-filter: blur(12px)`) e borda `1px solid var(--border-subtle)`.

### 2.3. Hero com Palco Interativo Direto (`index.html`, `styles.css`, `script.js`)
- **Abandono do layout genérico:** remover `.hero-badge`, `.hero-actions` secundário e toda a `.telemetry-grid` (4 cards de métricas).
- **Abertura Monumental:**
  - `<h1>` arquitetural (`clamp(3rem, 6.8vw, 5.5rem)`, `line-height: 0.96`, `letter-spacing: -0.04em`), sem `<br><em>` e sem eyebrow acima:
    - Copy proposta (orientada a valor): `Sistemas interativos direto no navegador`
  - Subtítulo de apoio em 1–2 linhas curtas (`<= 25` palavras, `max-width: 58ch`):
    - Copy proposta (18 palavras): `Dezesseis aplicações de engenharia, física computacional e criptografia executadas em JavaScript puro, sem servidor nem build pesado.`
  - **1 CTA primário claro:** `<a href="#laboratorio" class="btn btn-primary">Explorar as 16 aplicações</a>`.
- **Palco Interativo Acima da Dobra (`.hero-stage`):**
  - Logo abaixo do CTA, ocupando `85%–100%` da largura útil do container, um **bancada interativa clicável** que permite inspecionar e testar na hora os 3 eixos centrais do portfólio (ex.: `SQL para ERD`, `Cofre AES-GCM`, `Física Quântica TDSE`) via controle segmentado conectado:
    - Ao clicar em um dos 3 sistemas no palco do hero, o viewport vivo atualiza o preview interativo (mini esquema SVG/AST, estado de criptografia ou pacote de onda CSS/SVG) com botão único para abrir a aplicação diretamente na Sandbox (`preview-trigger-btn`) ou em nova aba.
    - Todos os textos dentro do palco respeitam o piso mínimo de `13px` (`0.8125rem`) acima da dobra.

### 2.4. Seção Destaques — Case Studies (`index.html`, `styles.css`)
- **Cabeçalho da Seção:** iniciar diretamente com `<h2>` (sem `.section-tag`), com título orientado a resultado: `Cinco arquiteturas resolvidas no cliente` e descrição curta (`<= 65ch`).
- **Remoção de Ruído e Caixas Aninhadas:**
  - Remover `.project-num` (`01 // ...`), `.window-controls` decorativos (se mantiver moldura de sistema, remover `.window-status` + `.status-pulse-dot` sintéticos como `LIVE PARSER`, `ENCRYPTED RAM`, `RUNNING`).
  - Remover todas as `.tech-pills` / `.tech-pill` e badges internos dos mockups (`.mock-code-badge`, `.mock-canvas-badge`, `.badge-cat`, `.xss-shield`, `.mock-badge-mode`, `.stat-badge`, `.pane-tag` em `ALL CAPS`).
  - Substituir o encaixotamento duplo de `.case-study-card` + `.case-block` por uma grade aberta de 2 colunas separada por divisores horizontais `1px solid var(--border-subtle)` entre cada case study, usando espaço negativo e texto corrido (`<= 65ch`) para Desafio e Solução (labels em sentence case, sem `ALL CAPS` nem bordas laterais de caixa).
  - Stack técnica apresentada em linha tipográfica discreta (`--text-sm`, cor `--text-secondary`, separada por ponto `·`) em vez de cápsulas.
- **Simplificação das Ações (fim da parede de 3 botões):**
  - Por case study: **1 botão primário** (`Testar no Sandbox` via `.preview-trigger-btn` ou `Abrir aplicação` `./p_*/index.html`) + **links de texto discretos** sem borda de botão para `Abrir em nova aba` (`./p_*/index.html`) e `Código no GitHub`. Preservar todos os atributos `data-app-url`, `data-app-title` e URLs exatas dos 5 projetos (`p_sqlerd`, `p_vault`, `p_pomodoro`, `p_memory`, `p_markdown`).

### 2.5. Seção Laboratório — Catálogo dos 16 Projetos (`index.html`, `styles.css`, `script.js`)
- **Cabeçalho:** iniciar diretamente com `<h2>` (`Todas as aplicações do laboratório`), sem `.section-tag`.
- **Filtro em Controle Segmentado Conectado:**
  - Substituir os 6 `.filter-pill` soltos por um único container `.segmented-control` (`role="tablist"`) com borda `1px`, fundo contínuo `--bg-surface`, segmentos conectados sem gap entre si e indicador ativo limpo, preservando os atributos `data-filter` (`all`, `fisica`, `bancos`, `productivity`, `games`, `utils`) e contagens em `tabular-nums`:
    - `Todos (16)`, `Física e simulação (6)`, `Bancos e segurança (3)`, `Produtividade (4)`, `Jogos (2)`, `Utilitários (1)`.
- **Cards do Laboratório (`.lab-card`) Sem Caixas Aninhadas nem Cápsulas:**
  - Remover `.lab-card-header` inteiro (`.lab-category-badge` + `.lab-status-badge` + `.dot-online`). A categoria passa a ser um texto simples `--text-sm` em sentence case acima ou abaixo do título, sem borda nem fundo.
  - Remover o box `.lab-specs` (caixa dentro do card); transformar os pontos-chave em lista simples `<ul>` no mesmo tamanho `--text-sm` ou `--text-body` sem fundo/borda, ou manter descrição objetiva `<= 65ch`.
  - Remover `.lab-stack` (todas as cápsulas `.tag`) e substituir por linha tipográfica limpa em `--text-sm` (`--text-muted`), ex: `Vanilla JS · AST Parser · SVG dinâmico`.
  - **Ações do Card (`.lab-card-footer`):** remover a parede de 3 botões. Manter **1 botão primário compacto** (`Abrir aplicação` -> `./p_*/index.html`) + ação secundária em link discreto (`Sandbox` `.preview-trigger-btn` e `Código` GitHub), com separação por divisor `1px` no rodapé do card.
  - **Preservação integral dos 16 projetos:** validar que todos os 16 `data-project` (`p_sqlerd`, `p_vault`, `p_pomodoro`, `p_memory`, `p_markdown`, `p_notes`, `p_flashcards`, `p_quiz`, `p_weather`, `p_optics`, `p_gravity`, `p_waves`, `p_field`, `p_chaos`, `p_quantum`, `p_cybersec`) mantêm seus links `./p_*/index.html`, links do GitHub e `data-app-url` do Sandbox intactos.

### 2.6. Seção Sobre, Footer & Higiene de Copy (`index.html`, `styles.css`)
- **Sobre:**
  - Iniciar com `<h2>` direto (sem `.section-tag`).
  - Eliminar `.about-bio-card`, `.bio-badge`, `.bio-metrics` (caixa aninhada) e os 3 `.skill-group-card` / `.group-icon-wrap`.
  - Estruturar em 2 colunas limpas com espaço negativo e divisores `1px`: à esquerda, texto editorial `<= 65ch`, métricas inline com `tabular-nums` e 1 CTA primário (`Perfil no GitHub`) + link discreto para o repositório; à direita, os 3 grupos de competências separados apenas por linhas `1px solid var(--border-subtle)` horizontais.
- **Footer:**
  - Remover `.uptime-badge` e `.dot-online`.
  - Manter layout limpo com wordmark `sandro.dev`, descrição curta, link oficial do repositório GitHub, copyright e navegação interna separada por divisor `1px`.
- **Higiene de Copy (Zero Em-Dashes `—`):**
  - Remover **todos** os travessões `—` presentes no HTML:
    - Case 4 (`p_memory`): reescrever `graves — abrindo 3 ou mais cartas simultaneamente e corrompendo a máquina de validação de pares —, além` sem travessões.
    - Seção Sobre: reescrever `funciona — manipulação` e `cliente — unindo` usando vírgulas ou dois pontos.
    - Títulos e `data-app-title` dos projetos 10 a 16 (`RayLens Lab`, `OrbitN`, `WaveLab 2D`, `FieldLorentz`, `ChaosPendulum`, `QuantumLab 1D`, `CyberSec Lab`): substituir ` — ` por `: ` ou subtítulo direto sem travessão.
  - Garantir que todas as labels de UI usem **sentence case** (ex: `Desafio técnico`, `Solução implementada`, `Input editor`, `Output renderizado`).

### 2.7. Scripts e Modal de Sandbox (`script.js`)
- **Preservar integralmente:** lógica de `openSandbox`, `closeSandbox`, `reloadSandbox`, listeners de `.preview-trigger-btn`, fechamento por backdrop e `Escape`, e `IntersectionObserver` de links ativos na navegação.
- **Adicionar / Refatorar:**
  - Listener de scroll otimizado (`requestAnimationFrame` / `passive: true`) para aplicar `.is-scrolled` no `.site-header` quando `window.scrollY > 16`.
  - Controle do palco interativo no Hero (`.hero-stage-tab` alternando os 3 painéis de preview sem criar animações pesadas e atualizando os botões de lançamento do Sandbox/nova aba).
  - Filtro de categorias atualizado para o `.segmented-control`: remover animação via `card.style.transition = 'opacity 250ms ease, transform 250ms ease'` inline em favor de classe CSS controlada e respeitando `window.matchMedia('(prefers-reduced-motion: reduce)').matches`.

---

## 3. Plano de Execução (Ordem de Trabalho)

1. **Etapa 1 — UI/UX & Arquitetura Visual (`styles.css` + tokens):**
   - Definir os novos tokens (`--text-heading`, `--text-body`, `--text-sm`, `--font-sans`, `--font-mono`, `--ease-out`), reescrever estilos de Header (`is-scrolled`), Hero + Palco Interativo, Case Studies abertos, Controle Segmentado, Cards limpos do Laboratório, Sobre com divisores `1px`, Footer e `@media (prefers-reduced-motion: reduce)`, mantendo estilos do `#preview-modal` compatíveis e sem `transition: all`.
2. **Etapa 2 — Estrutura HTML & Copy (`index.html`):**
   - Refatorar Header, Hero, Case Studies (5), Laboratório (16 projetos com links e `data-app-url` intactos), Sobre e Footer conforme auditoria, removendo 100% dos eyebrows, cápsulas decorativas, numeração `01 //`, `ALL CAPS` decorativo, caixas aninhadas e travessões `—`.
3. **Etapa 3 — Interatividade (`script.js`):**
   - Implementar `.is-scrolled` no header, interatividade do palco do Hero e transição limpa dos filtros no controle segmentado, mantendo o Modal de Sandbox e os 16 projetos 100% operacionais.
4. **Etapa 4 — QA & Verificação Visual (`docs/20-qa-redesign-frontend.md`):**
   - Subir servidor HTTP local, auditar desktop (`1440x900` topo e seções abaixo da dobra) e mobile (`390x844`), testar todos os 6 filtros do Laboratório, abrir o Modal de Sandbox em Case Studies e cards do Laboratório, validar ausência de erros de console, zero overflow horizontal e checklist completo da skill `gemini-frontend-design`.
