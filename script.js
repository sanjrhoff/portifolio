/**
 * sandro.dev: Script principal do portfólio
 * 100% Vanilla JS ES6+ | Zero dependências externas
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ==========================================================================
     1. HEADER SCROLL STATE
     ========================================================================== */
  const siteHeader = document.getElementById('site-header');

  function updateHeaderScrollState() {
    if (!siteHeader) return;
    if (window.scrollY > 16) {
      siteHeader.classList.add('is-scrolled');
    } else {
      siteHeader.classList.remove('is-scrolled');
    }
  }

  updateHeaderScrollState();
  window.addEventListener('scroll', updateHeaderScrollState, { passive: true });

  /* ==========================================================================
     2. PALCO INTERATIVO DO HERO (.hero-stage)
     ========================================================================== */
  const stageTabs = document.querySelectorAll('[data-stage-target]');
  const stagePanels = document.querySelectorAll('.stage-panel');
  const stageSandboxBtn = document.getElementById('hero-stage-sandbox-btn');
  const stageExternalLink = document.getElementById('hero-stage-external-link');

  stageTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const targetId = tab.getAttribute('data-stage-target');
      const appUrl = tab.getAttribute('data-app-url');
      const appTitle = tab.getAttribute('data-app-title');

      stageTabs.forEach((item) => {
        const isCurrent = item === tab;
        item.classList.toggle('active', isCurrent);
        item.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
      });

      stagePanels.forEach((panel) => {
        const isMatch = panel.id === `stage-panel-${targetId}`;
        if (isMatch) {
          panel.removeAttribute('hidden');
          panel.classList.add('is-active');
        } else {
          panel.setAttribute('hidden', '');
          panel.classList.remove('is-active');
        }
      });

      if (stageSandboxBtn && appUrl) {
        stageSandboxBtn.setAttribute('data-app-url', appUrl);
        stageSandboxBtn.setAttribute('data-app-title', appTitle || '');
      }

      if (stageExternalLink && appUrl) {
        stageExternalLink.setAttribute('href', appUrl);
      }
    });
  });

  // Sub-interacao: CyberSec Lab (SQL Injection vs Prepared Statement)
  const sqlModeButtons = document.querySelectorAll('[data-sql-mode]');
  const cybersecCodeEl = document.getElementById('stage-cybersec-code');
  const sqlSnippets = {
    vulnerable:
      "SELECT id, role FROM users WHERE email = '' OR '1'='1';\n// AST: tautologia booleana injetada na cláusula WHERE",
    prepared:
      "const stmt = db.prepare('SELECT id, role FROM users WHERE email = ?');\nstmt.execute([userInput]); // AST: literal isolado como parâmetro"
  };

  sqlModeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-sql-mode');
      sqlModeButtons.forEach((item) => {
        item.classList.toggle('is-active', item === btn);
      });
      if (cybersecCodeEl && sqlSnippets[mode]) {
        cybersecCodeEl.textContent = sqlSnippets[mode];
      }
    });
  });

  // Sub-interacao: Secret Vault (Simulacao de descriptografia em RAM)
  const vaultPeekBtn = document.getElementById('stage-vault-peek-btn');
  const vaultCodeEl = document.getElementById('stage-vault-code');
  let isVaultRevealed = false;

  if (vaultPeekBtn && vaultCodeEl) {
    const vaultPreEl = vaultCodeEl.closest('.stage-code');
    vaultPeekBtn.addEventListener('click', () => {
      isVaultRevealed = !isVaultRevealed;
      vaultPeekBtn.classList.toggle('is-active', isVaultRevealed);

      if (isVaultRevealed) {
        vaultCodeEl.textContent =
          'cipher: AES-256-GCM | iv: 9f4c...b201 (12 bytes)\npayload: sk_live_demo_94f2a8c1e7b0 (somente em RAM)';
        vaultPeekBtn.textContent = 'Ocultar e purgar da RAM';
        if (vaultPreEl) vaultPreEl.classList.add('is-decrypted');
      } else {
        vaultCodeEl.textContent =
          'cipher: AES-256-GCM | iv: 9f4c...b201 (12 bytes)\npayload: ••••••••••••••••••••••••••••••••';
        vaultPeekBtn.textContent = 'Simular descriptografia em RAM';
        if (vaultPreEl) vaultPreEl.classList.remove('is-decrypted');
      }
    });
  }

  /* ==========================================================================
     3. MODAL DE SANDBOX / QUICK VIEW INTERATIVO
     ========================================================================== */
  const modal = document.getElementById('preview-modal');
  const iframe = document.getElementById('preview-iframe');
  const modalTitle = document.getElementById('modal-app-title');
  const modalExternalBtn = document.getElementById('modal-external-btn');
  const modalReloadBtn = document.getElementById('modal-reload-btn');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalCloseDot = document.getElementById('modal-close-dot');
  const modalLoader = document.getElementById('modal-loader');
  const previewTriggers = document.querySelectorAll('.preview-trigger-btn');

  let currentAppUrl = '';

  function openSandbox(url, title) {
    if (!url || !modal || !iframe) return;

    currentAppUrl = url;

    if (modalTitle) modalTitle.textContent = title || url;
    if (modalExternalBtn) modalExternalBtn.href = url;
    if (modalLoader) modalLoader.classList.remove('hidden');

    modal.removeAttribute('hidden');
    void modal.offsetWidth;
    modal.classList.add('is-open');
    document.body.classList.add('no-scroll');

    iframe.src = url;
    iframe.onload = () => {
      if (modalLoader) {
        modalLoader.classList.add('hidden');
      }
    };
  }

  function closeSandbox() {
    if (!modal || !iframe) return;

    modal.classList.remove('is-open');
    document.body.classList.remove('no-scroll');
    iframe.onload = null;

    const closeDelay = prefersReducedMotion.matches ? 0 : 180;
    setTimeout(() => {
      modal.setAttribute('hidden', '');
      iframe.src = 'about:blank';
      if (modalLoader) modalLoader.classList.remove('hidden');
    }, closeDelay);
  }

  function reloadSandbox() {
    if (!iframe || !currentAppUrl) return;
    if (modalLoader) modalLoader.classList.remove('hidden');
    iframe.src = currentAppUrl;
  }

  previewTriggers.forEach((button) => {
    button.addEventListener('click', (e) => {
      e.preventDefault();
      const url = button.getAttribute('data-app-url');
      const title = button.getAttribute('data-app-title');
      openSandbox(url, title);
    });
  });

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeSandbox);
  if (modalCloseDot) modalCloseDot.addEventListener('click', closeSandbox);
  if (modalReloadBtn) modalReloadBtn.addEventListener('click', reloadSandbox);

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeSandbox();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && modal.classList.contains('is-open')) {
      closeSandbox();
    }
  });

  /* ==========================================================================
     4. FILTROS DO LABORATORIO (.lab-filters .segment-btn)
     ========================================================================== */
  const filterButtons = document.querySelectorAll('.lab-filters .segment-btn');
  const labCards = document.querySelectorAll('.lab-card');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selectedFilter = btn.getAttribute('data-filter');

      filterButtons.forEach((item) => {
        const isSelected = item === btn;
        item.classList.toggle('active', isSelected);
        item.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      });

      const shouldAnimate = !prefersReducedMotion.matches;

      labCards.forEach((card) => {
        const cardCategory = card.getAttribute('data-category');
        const matches = selectedFilter === 'all' || cardCategory === selectedFilter;

        card.classList.remove('is-entering');

        if (matches) {
          card.classList.remove('hidden-card');
          if (shouldAnimate) {
            void card.offsetWidth;
            card.classList.add('is-entering');
            setTimeout(() => {
              card.classList.remove('is-entering');
            }, 200);
          }
        } else {
          card.classList.add('hidden-card');
        }
      });
    });
  });

  /* ==========================================================================
     5. OBSERVER DE SECOES ATIVAS NA NAVEGACAO
     ========================================================================== */
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links .nav-link');

  if ('IntersectionObserver' in window && sections.length > 0) {
    const observerOptions = {
      root: null,
      rootMargin: '-20% 0px -70% 0px',
      threshold: 0
    };

    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const currentId = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            const href = link.getAttribute('href');
            link.classList.toggle('active', href === `#${currentId}`);
          });
        }
      });
    }, observerOptions);

    sections.forEach((section) => sectionObserver.observe(section));
  }
});
