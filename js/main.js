/**
 * Main Portfolio Controller.
 *
 * Manages theme switching, skills filtering, verified project case studies,
 * accessible modal focus management, navigation, and contact interactions.
 */

(function (global) {
  'use strict';

  const THEMES = ['dark', 'light', 'dracula', 'monokai', 'matrix'];
  const prefersReducedMotion = () =>
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let currentSkillCategory = 'all';
  let skillSearchQuery = '';
  let currentProjectFilter = 'all';
  let lastFocusedBeforeModal = null;
  let typingTimer = null;

  document.addEventListener('DOMContentLoaded', () => {
    loadFontsNonBlocking();
    initCustomCursor();
    initTheme();
    initTypingEffect();
    initStats();
    initSkills();
    initProjects();
    initEducationAndExperience();
    initNavigation();
    initTerminalQuickChips();
    initModalEvents();
    initContactForm();
    initScrollAnimations();
    init3DCardTilt();
    initSecureContactBindings();
  });

  function loadFontsNonBlocking() {
    if (typeof document === 'undefined' || !document.head) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@600;700&display=optional';
    document.head.appendChild(link);
  }

  function escapeHtml(str) {
    if (typeof global.SecurityUtils !== 'undefined' && global.SecurityUtils.escapeHtml) {
      return global.SecurityUtils.escapeHtml(str);
    }
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;');
  }

  function safeUrl(url) {
    if (typeof global.SecurityUtils !== 'undefined' && global.SecurityUtils.sanitizeUrl) {
      return global.SecurityUtils.sanitizeUrl(url);
    }
    return '#';
  }

  /* --------------------------------------------------
     Custom Cursor (Desktop fine pointer, non-reduced-motion)
  -------------------------------------------------- */
  function initCustomCursor() {
    const isCoarse =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(pointer: coarse)').matches;
    if (isCoarse || prefersReducedMotion()) return;

    const dot = document.createElement('div');
    dot.className = 'custom-cursor-dot';
    dot.setAttribute('aria-hidden', 'true');
    const outline = document.createElement('div');
    outline.className = 'custom-cursor-outline';
    outline.setAttribute('aria-hidden', 'true');
    document.body.appendChild(dot);
    document.body.appendChild(outline);

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let outlineX = mouseX;
    let outlineY = mouseY;
    let rafId = null;

    window.addEventListener(
      'mousemove',
      (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        dot.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
      },
      { passive: true }
    );

    function renderCursor() {
      if (document.hidden || prefersReducedMotion()) {
        rafId = null;
        return;
      }
      outlineX += (mouseX - outlineX) * 0.18;
      outlineY += (mouseY - outlineY) * 0.18;
      outline.style.transform = `translate(${outlineX}px, ${outlineY}px)`;
      rafId = requestAnimationFrame(renderCursor);
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && !rafId && !prefersReducedMotion()) {
        rafId = requestAnimationFrame(renderCursor);
      }
    });

    rafId = requestAnimationFrame(renderCursor);

    const hoverables =
      'a, button, input, textarea, select, .skill-card, .project-card, .term-chip, .hud-panel, .ai-companion-trigger';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(hoverables)) {
        document.body.classList.add('hovering');
      }
    });

    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(hoverables)) {
        document.body.classList.remove('hovering');
      }
    });
  }

  /* --------------------------------------------------
     Theme Management
  -------------------------------------------------- */
  function initTheme() {
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    let savedTheme = 'dark';
    try {
      const stored = localStorage.getItem('aryan_portfolio_theme');
      if (stored && THEMES.includes(stored)) savedTheme = stored;
    } catch (_err) {
      savedTheme = 'dark';
    }

    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);

    if (themeToggleBtn) {
      themeToggleBtn.addEventListener('click', () => {
        global.toggleTheme();
      });
    }
  }

  global.toggleTheme = function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    let currentIndex = THEMES.indexOf(currentTheme);
    if (currentIndex === -1) currentIndex = 0;

    const newTheme = THEMES[(currentIndex + 1) % THEMES.length];
    document.documentElement.setAttribute('data-theme', newTheme);
    try {
      localStorage.setItem('aryan_portfolio_theme', newTheme);
    } catch (_err) {
      // Ignore storage errors in restricted browsing modes
    }
    updateThemeIcon(newTheme);

    if (global.particleEngine) global.particleEngine.setTheme(newTheme);
    if (global.soundFX) global.soundFX.playChime(600, 900);
    showToast(`Theme: ${newTheme.toUpperCase()}`);
    return newTheme;
  };

  function updateThemeIcon(theme) {
    const icon = document.getElementById('theme-icon');
    const btn = document.getElementById('theme-toggle-btn');
    if (btn) btn.setAttribute('aria-label', `Switch theme (current: ${theme})`);
    if (!icon) return;

    if (theme === 'light') {
      icon.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`;
    } else if (theme === 'matrix') {
      icon.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11a9 9 0 0 1 9 9"/><path d="M4 4a16 16 0 0 1 16 16"/><circle cx="5" cy="19" r="1"/></svg>`;
    } else if (theme === 'dracula') {
      icon.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12h4l3-9 5 18 3-9h5"/></svg>`;
    } else if (theme === 'monokai') {
      icon.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>`;
    } else {
      icon.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`;
    }
  }

  /* --------------------------------------------------
     Hero Subtitle Typing Effect (Respects Reduced Motion)
  -------------------------------------------------- */
  function initTypingEffect() {
    const target = document.getElementById('typing-text');
    if (!target) return;

    const words = [
      'AI/ML | Data Science | Computer Vision',
      'Autonomous Systems & Reinforcement Learning',
      'Scientific Computing & Open Source',
      'B.Tech CSE Undergraduate @ UTU'
    ];

    if (prefersReducedMotion()) {
      target.textContent = words[0];
      return;
    }

    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    function type() {
      const currentWord = words[wordIndex];
      if (isDeleting) {
        charIndex -= 1;
        target.textContent = currentWord.substring(0, charIndex);
      } else {
        charIndex += 1;
        target.textContent = currentWord.substring(0, charIndex);
      }

      let delay = isDeleting ? 35 : 70;
      if (!isDeleting && charIndex === currentWord.length) {
        delay = 1800;
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        delay = 350;
      }

      typingTimer = setTimeout(type, delay);
    }

    type();
  }

  /* --------------------------------------------------
     Summary Stats Grid
  -------------------------------------------------- */
  function initStats() {
    const statsContainer = document.getElementById('stats-grid');
    if (!statsContainer || typeof portfolioData === 'undefined') return;

    statsContainer.innerHTML = portfolioData.personal.stats
      .map(
        (stat) => `
      <div class="stat-card hud-panel reveal-on-scroll">
        <div class="stat-value gradient-text">${escapeHtml(stat.value)}</div>
        <div class="stat-label">${escapeHtml(stat.label)}</div>
        <div class="stat-detail">${escapeHtml(stat.detail)}</div>
      </div>
    `
      )
      .join('');
  }

  /* --------------------------------------------------
     Skills Matrix
  -------------------------------------------------- */
  function initSkills() {
    renderSkillCategoryTabs();
    renderSkills();

    const searchInput = document.getElementById('skill-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        skillSearchQuery = e.target.value.toLowerCase().trim();
        renderSkills();
      });
    }

    const grid = document.getElementById('skills-grid');
    if (grid) {
      grid.addEventListener('click', (e) => {
        if (e.target.closest('#reset-skill-search-btn')) {
          if (searchInput) searchInput.value = '';
          skillSearchQuery = '';
          currentSkillCategory = 'all';
          renderSkillCategoryTabs();
          renderSkills();
        }
      });
    }
  }

  function renderSkillCategoryTabs() {
    const container = document.getElementById('skill-category-tabs');
    if (!container || typeof portfolioData === 'undefined') return;

    container.innerHTML = portfolioData.skillCategories
      .map(
        (cat) => `
      <button type="button" class="skill-tab-btn ${cat.id === currentSkillCategory ? 'active' : ''}" data-cat="${escapeHtml(cat.id)}" aria-pressed="${cat.id === currentSkillCategory}">
        <span>${escapeHtml(cat.name)}</span>
      </button>
    `
      )
      .join('');

    container.querySelectorAll('.skill-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        container.querySelectorAll('.skill-tab-btn').forEach((b) => {
          b.classList.remove('active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
        currentSkillCategory = btn.getAttribute('data-cat') || 'all';
        renderSkills();
      });
    });
  }

  function renderSkills() {
    const grid = document.getElementById('skills-grid');
    if (!grid || typeof portfolioData === 'undefined') return;

    let filtered = portfolioData.skills;
    if (currentSkillCategory !== 'all') {
      filtered = filtered.filter((s) => s.category === currentSkillCategory);
    }

    if (skillSearchQuery) {
      filtered = filtered.filter(
        (s) =>
          s.name.toLowerCase().includes(skillSearchQuery) ||
          s.description.toLowerCase().includes(skillSearchQuery) ||
          s.tags.some((t) => t.toLowerCase().includes(skillSearchQuery))
      );
    }

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="no-results-box hud-panel p-5 text-center" style="grid-column: 1 / -1;">
          <p class="mono-tag">NO MATRIX ENTRY FOUND FOR "${escapeHtml(skillSearchQuery)}"</p>
          <button type="button" id="reset-skill-search-btn" class="btn btn-sm btn-outline mt-3">Reset Skill Filter</button>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered
      .map(
        (skill) => `
      <article class="skill-card hud-panel ${skill.highlight ? 'highlight-border' : ''}">
        <div class="skill-top">
          <div class="skill-icon-badge" aria-hidden="true">${escapeHtml(skill.icon)}</div>
          <div class="skill-info">
            <h3 class="skill-name">${escapeHtml(skill.name)}</h3>
            <span class="skill-exp">${escapeHtml(skill.proficiency)}</span>
          </div>
          <span class="skill-tier-pill">${escapeHtml(skill.proficiency)}</span>
        </div>

        <p class="skill-desc">${escapeHtml(skill.description)}</p>

        <div class="skill-tags">
          ${skill.tags.map((tag) => `<span class="tag-pill">${escapeHtml(tag)}</span>`).join('')}
        </div>
      </article>
    `
      )
      .join('');
  }

  /* --------------------------------------------------
     Featured Projects & Case Studies
  -------------------------------------------------- */
  function initProjects() {
    const filterContainer = document.getElementById('project-filter-tabs');
    if (filterContainer) {
      filterContainer.querySelectorAll('.filter-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          filterContainer.querySelectorAll('.filter-btn').forEach((b) => {
            b.classList.remove('active');
            b.setAttribute('aria-pressed', 'false');
          });
          btn.classList.add('active');
          btn.setAttribute('aria-pressed', 'true');
          currentProjectFilter = btn.getAttribute('data-filter') || 'all';
          renderProjects();
        });
      });
    }

    const grid = document.getElementById('projects-grid');
    if (grid) {
      grid.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-open-project]');
        if (btn) {
          const projectId = btn.getAttribute('data-open-project');
          if (projectId) global.openProjectModal(projectId, btn);
        }
      });
    }

    renderProjects();
  }

  function renderProjects() {
    const container = document.getElementById('projects-grid');
    if (!container || typeof portfolioData === 'undefined') return;

    let filtered = portfolioData.projects;
    if (currentProjectFilter !== 'all') {
      filtered = filtered.filter(
        (p) =>
          p.category === currentProjectFilter ||
          (currentProjectFilter === 'featured' && p.featured)
      );
    }

    container.innerHTML = filtered
      .map(
        (p) => `
      <article class="project-card hud-panel ${p.featured ? 'featured-project' : ''}" data-tilt>
        <div class="project-meta-top">
          <span class="project-num">${escapeHtml(p.num)} // ${escapeHtml(p.role)}</span>
          <span class="badge ${p.featured ? 'badge-cyan' : 'badge-violet'}">${escapeHtml(p.badge)}</span>
        </div>

        <div class="project-header">
          <div>
            <h3 class="project-title">${escapeHtml(p.title)}</h3>
            <p class="project-tagline">${escapeHtml(p.tagline)}</p>
          </div>
        </div>

        <p class="project-desc">${escapeHtml(p.problem)}</p>

        <div class="project-highlights">
          <h4>Verified Highlights</h4>
          <ul>
            ${p.highlights.slice(0, 3).map((h) => `<li><span class="check-icon" aria-hidden="true">✓</span> ${escapeHtml(h)}</li>`).join('')}
          </ul>
        </div>

        <div class="project-tech-stack">
          ${p.tech.map((t) => `<span class="tech-pill">${escapeHtml(t)}</span>`).join('')}
        </div>

        <div class="project-actions">
          <button type="button" class="btn btn-sm btn-primary" data-open-project="${escapeHtml(p.id)}">
            Case Study [${escapeHtml(p.num)}]
          </button>
          <a href="${escapeHtml(safeUrl(p.github))}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-outline">
            GitHub Repo
          </a>
        </div>
      </article>
    `
      )
      .join('');

    init3DCardTilt();
  }

  /* --------------------------------------------------
     Accessible Project Modal (Focus Trap + Esc + Restore)
  -------------------------------------------------- */
  function initModalEvents() {
    const modal = document.getElementById('project-modal');
    const closeBtn = document.getElementById('modal-close-btn');
    const modalBody = document.getElementById('modal-content-area');

    if (closeBtn) {
      closeBtn.addEventListener('click', () => global.closeProjectModal());
    }

    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          global.closeProjectModal();
        }
      });
    }

    if (modalBody) {
      modalBody.addEventListener('click', (e) => {
        const tabBtn = e.target.closest('.modal-tab-btn');
        if (tabBtn) {
          const targetId = tabBtn.getAttribute('data-tab-target');
          if (targetId) global.switchModalTab(tabBtn, targetId);
          return;
        }
        if (e.target.closest('[data-close-modal]')) {
          global.closeProjectModal();
        }
      });
    }

    document.addEventListener('keydown', (e) => {
      if (!modal || !modal.classList.contains('active')) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        global.closeProjectModal();
        return;
      }

      if (e.key === 'Tab') {
        const focusable = Array.from(
          modal.querySelectorAll(
            'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);

        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  global.openProjectModal = function openProjectModal(id, triggerEl) {
    const p = portfolioData.projects.find((x) => x.id === id);
    if (!p) return;

    const modal = document.getElementById('project-modal');
    const modalBody = document.getElementById('modal-content-area');
    if (!modal || !modalBody) return;

    lastFocusedBeforeModal = triggerEl || document.activeElement;
    if (global.soundFX) global.soundFX.playModalOpen();

    modalBody.innerHTML = `
      <div class="modal-project-content">
        <div class="modal-header-section">
          <span class="mono-tag text-cyan">[ CASE STUDY ${escapeHtml(p.num)} // ${escapeHtml(p.year)} // ${escapeHtml(p.role)} ]</span>
          <h2 id="modal-project-title" class="modal-project-heading">${escapeHtml(p.title)}</h2>
          <p class="modal-tagline mono-tag text-muted">${escapeHtml(p.tagline)}</p>
        </div>

        <div class="modal-tabs-nav mt-4" role="tablist" aria-label="Case study sections">
          <button type="button" role="tab" aria-selected="true" class="modal-tab-btn active" data-tab-target="tab-overview">01 // Case Study</button>
          <button type="button" role="tab" aria-selected="false" class="modal-tab-btn" data-tab-target="tab-arch">02 // Architecture</button>
          <button type="button" role="tab" aria-selected="false" class="modal-tab-btn" data-tab-target="tab-verify">03 // Testing &amp; Limits</button>
        </div>

        <div id="tab-overview" role="tabpanel" class="modal-tab-pane active">
          <div class="modal-section mt-3">
            <h3 class="mono-tag text-cyan">PROBLEM STATEMENT</h3>
            <p class="text-sub">${escapeHtml(p.problem)}</p>
          </div>
          <div class="modal-section mt-3">
            <h3 class="mono-tag text-cyan">TECHNICAL APPROACH</h3>
            <p class="text-sub">${escapeHtml(p.approach)}</p>
          </div>
          <div class="modal-section mt-3">
            <h3 class="mono-tag text-cyan">KEY ENGINEERING DECISIONS</h3>
            <ul class="modal-list mt-2">
              ${p.decisions.map((d) => `<li><span class="text-cyan" aria-hidden="true">✓</span> ${escapeHtml(d)}</li>`).join('')}
            </ul>
          </div>
          <div class="modal-section mt-3">
            <h3 class="mono-tag text-cyan">MY CONTRIBUTION</h3>
            <p class="text-sub">${escapeHtml(p.contribution)}</p>
          </div>
        </div>

        <div id="tab-arch" role="tabpanel" class="modal-tab-pane">
          <div class="modal-section mt-3">
            <h3 class="mono-tag text-cyan">SYSTEM ARCHITECTURE &amp; DATAFLOW</h3>
            <pre class="code-preview-block"><code>${escapeHtml(p.architecture)}</code></pre>
          </div>
          <div class="modal-section mt-3">
            <h3 class="mono-tag text-cyan">TECHNOLOGY STACK</h3>
            <div class="project-tech-stack mt-2">
              ${p.tech.map((t) => `<span class="tech-pill">${escapeHtml(t)}</span>`).join('')}
            </div>
          </div>
          <div class="modal-section mt-3">
            <h3 class="mono-tag text-cyan">KEY CHALLENGES</h3>
            <p class="text-sub">${escapeHtml(p.challenges)}</p>
          </div>
        </div>

        <div id="tab-verify" role="tabpanel" class="modal-tab-pane">
          <div class="modal-section mt-3">
            <h3 class="mono-tag text-cyan">TESTING &amp; VERIFICATION</h3>
            <p class="text-sub">${escapeHtml(p.testing)}</p>
          </div>
          <div class="modal-section mt-3">
            <h3 class="mono-tag text-cyan">MEASURED RESULTS</h3>
            <p class="text-sub">${escapeHtml(p.measuredResults)}</p>
          </div>
          <div class="modal-section mt-3">
            <h3 class="mono-tag text-cyan">KNOWN LIMITATIONS</h3>
            <p class="text-sub">${escapeHtml(p.limitations)}</p>
          </div>
          <div class="modal-section mt-3">
            <h3 class="mono-tag text-cyan">REFERENCE COMMAND / SNIPPET</h3>
            <pre class="code-preview-block"><code>${escapeHtml(p.codeSnippet)}</code></pre>
          </div>
        </div>

        <div class="modal-actions mt-4 d-flex gap-3">
          <a href="${escapeHtml(safeUrl(p.github))}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">
            View Repository on GitHub
          </a>
          <button type="button" class="btn btn-outline" data-close-modal="true">Close</button>
        </div>
      </div>
    `;

    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    const closeBtn = document.getElementById('modal-close-btn');
    if (closeBtn) closeBtn.focus();
  };

  global.switchModalTab = function switchModalTab(btn, targetPaneId) {
    const container = btn.closest('.modal-project-content');
    if (!container) return;

    container.querySelectorAll('.modal-tab-btn').forEach((b) => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');

    container.querySelectorAll('.modal-tab-pane').forEach((pane) => pane.classList.remove('active'));
    const target = container.querySelector(`#${targetPaneId}`);
    if (target) target.classList.add('active');

    if (global.soundFX) global.soundFX.playClick();
  };

  global.closeProjectModal = function closeProjectModal() {
    const modal = document.getElementById('project-modal');
    if (modal) {
      modal.classList.remove('active');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }
    if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
      lastFocusedBeforeModal.focus();
      lastFocusedBeforeModal = null;
    }
  };

  /* --------------------------------------------------
     Education & Experience Timeline
  -------------------------------------------------- */
  function initEducationAndExperience() {
    const eduContainer = document.getElementById('education-timeline');
    if (eduContainer && portfolioData.education) {
      eduContainer.innerHTML = portfolioData.education
        .map(
          (ed) => `
        <article class="timeline-item reveal-on-scroll">
          <div class="timeline-dot" aria-hidden="true"></div>
          <div class="timeline-content hud-panel">
            <div class="timeline-header">
              <div>
                <h4 class="timeline-role">${escapeHtml(ed.degree)}</h4>
                <h5 class="timeline-org">${escapeHtml(ed.institution)}</h5>
                <div class="mono-tag text-dim">${escapeHtml(ed.university)}</div>
              </div>
              <span class="timeline-period">${escapeHtml(ed.period)}</span>
            </div>
            <p class="timeline-desc">${escapeHtml(ed.details)}</p>
            <span class="badge badge-lime">${escapeHtml(ed.status)}</span>
          </div>
        </article>
      `
        )
        .join('');
    }

    const expContainer = document.getElementById('experience-timeline');
    if (expContainer && portfolioData.experience) {
      expContainer.innerHTML = portfolioData.experience
        .map(
          (exp) => `
        <article class="timeline-item reveal-on-scroll">
          <div class="timeline-dot" aria-hidden="true"></div>
          <div class="timeline-content hud-panel">
            <div class="timeline-header">
              <div>
                <h4 class="timeline-role">${escapeHtml(exp.role)}</h4>
                <h5 class="timeline-org">${escapeHtml(exp.organization)}</h5>
              </div>
              <span class="timeline-period">${escapeHtml(exp.period)}</span>
            </div>
            <p class="timeline-desc">${escapeHtml(exp.description)}</p>
            <ul class="timeline-points">
              ${exp.points.map((pt) => `<li>${escapeHtml(pt)}</li>`).join('')}
            </ul>
          </div>
        </article>
      `
        )
        .join('');
    }
  }

  /* --------------------------------------------------
     3D Card Tilt (Disabled under reduced-motion & coarse touch)
  -------------------------------------------------- */
  function init3DCardTilt() {
    const isCoarse =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(pointer: coarse)').matches;
    if (isCoarse || prefersReducedMotion()) return;

    document.querySelectorAll('[data-tilt]').forEach((card) => {
      if (card.dataset.tiltBound === 'true') return;
      card.dataset.tiltBound = 'true';

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((y - centerY) / centerY) * -4;
        const rotateY = ((x - centerX) / centerX) * 4;
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-3px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* --------------------------------------------------
     Navigation, Mobile Drawer & Scroll Spy
  -------------------------------------------------- */
  function initNavigation() {
    const mobileToggle = document.getElementById('mobile-menu-btn');
    const navLinks = document.getElementById('nav-links');

    if (mobileToggle && navLinks) {
      mobileToggle.addEventListener('click', () => {
        const isOpen = navLinks.classList.toggle('mobile-open');
        mobileToggle.setAttribute('aria-expanded', String(isOpen));
      });

      navLinks.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          navLinks.classList.remove('mobile-open');
          mobileToggle.setAttribute('aria-expanded', 'false');
        });
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navLinks.classList.contains('mobile-open')) {
          navLinks.classList.remove('mobile-open');
          mobileToggle.setAttribute('aria-expanded', 'false');
          mobileToggle.focus();
        }
      });
    }

    const progressBar = document.getElementById('scroll-progress-bar');
    const sections = document.querySelectorAll('section[id]');
    let scrollTicking = false;

    const updateScroll = () => {
      scrollTicking = false;
      const scrollY = window.pageYOffset;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (progressBar && docHeight > 0) {
        progressBar.style.width = `${(scrollY / docHeight) * 100}%`;
      }

      sections.forEach((current) => {
        const sectionHeight = current.offsetHeight;
        const sectionTop = current.offsetTop - 140;
        const sectionId = current.getAttribute('id');
        const navLink = document.querySelector(`.nav-links a[href*="${sectionId}"]`);
        if (!navLink) return;

        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
          navLink.classList.add('active');
        } else {
          navLink.classList.remove('active');
        }
      });
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!scrollTicking) {
          scrollTicking = true;
          requestAnimationFrame(updateScroll);
        }
      },
      { passive: true }
    );
  }

  function initTerminalQuickChips() {
    document.querySelectorAll('.term-chip[data-cmd]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const cmd = chip.getAttribute('data-cmd');
        if (cmd && global.terminalInstance) {
          global.terminalInstance.runCommand(cmd);
        }
      });
    });
  }

  /* --------------------------------------------------
     Contact Bindings, Clipboard & Form
  -------------------------------------------------- */
  function initSecureContactBindings() {
    if (typeof portfolioData === 'undefined') return;
    const emailVal = portfolioData.personal.email;
    const phoneVal = portfolioData.personal.phone;

    document.querySelectorAll('.secure-email-target').forEach((el) => {
      const span = el.querySelector('.contact-text') || el;
      span.textContent = emailVal;
      if (el.tagName === 'A') {
        el.setAttribute('href', `mailto:${emailVal}`);
      }
    });

    document.querySelectorAll('.secure-phone-target').forEach((el) => {
      el.textContent = phoneVal;
    });
  }

  function copyTextToClipboard(text, successMsg) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard
        .writeText(text)
        .then(() => showToast(successMsg, 'success'))
        .catch(() => fallbackCopy(text, successMsg));
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'absolute';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast(successMsg, 'success');
    } catch (_err) {
      showToast('Unable to copy automatically. Please copy manually.', 'error');
    }
  }

  function initContactForm() {
    const throttle =
      typeof global.SecurityUtils !== 'undefined' && global.SecurityUtils.createRateLimiter
        ? global.SecurityUtils.createRateLimiter(3, 15000)
        : () => true;

    const form = document.getElementById('contact-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();

        const honeypot = document.getElementById('form-honeypot');
        if (honeypot && honeypot.value.trim() !== '') {
          form.reset();
          return;
        }

        if (!throttle()) {
          showToast('Please wait a moment before submitting again.', 'error');
          return;
        }

        const name = document.getElementById('contact-name').value.trim();
        const email = document.getElementById('contact-email').value.trim();
        const message = document.getElementById('contact-message').value.trim();

        if (!name || !email || !message) {
          showToast('Please fill out all contact fields.', 'error');
          return;
        }

        const emailAddress = portfolioData.personal.email;
        const subject = encodeURIComponent(`Portfolio Inquiry: ${name}`);
        const body = encodeURIComponent(`Hi Aryan,\n\n${message}\n\nFrom: ${name} (${email})`);
        window.open(`mailto:${emailAddress}?subject=${subject}&body=${body}`, '_blank', 'noopener,noreferrer');

        showToast('Opening your email client...', 'success');
        form.reset();
      });
    }

    const copyEmailBtn = document.getElementById('copy-email-btn');
    if (copyEmailBtn) {
      copyEmailBtn.addEventListener('click', () => {
        copyTextToClipboard(portfolioData.personal.email, 'Email address copied.');
      });
    }

    const copyPhoneBtn = document.getElementById('copy-phone-btn');
    if (copyPhoneBtn) {
      copyPhoneBtn.addEventListener('click', () => {
        copyTextToClipboard(portfolioData.personal.phone, 'Phone number copied.');
      });
    }
  }

  /* --------------------------------------------------
     Scroll Reveal Animations
  -------------------------------------------------- */
  function initScrollAnimations() {
    const els = document.querySelectorAll('.reveal-on-scroll');
    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      els.forEach((el) => el.classList.add('visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );

    els.forEach((el) => observer.observe(el));
  }

  /* --------------------------------------------------
     Toast Notification System (XSS-Safe, Accessible)
  -------------------------------------------------- */
  function showToast(message, type = 'info') {
    let toastContainer = document.getElementById('toast-container');
    if (!toastContainer) {
      toastContainer = document.createElement('div');
      toastContainer.id = 'toast-container';
      toastContainer.className = 'toast-container';
      toastContainer.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastContainer);
    }

    const toast = document.createElement('div');
    toast.className = `toast-message toast-${type}`;

    const dot = document.createElement('span');
    dot.className = 'toast-dot';
    dot.setAttribute('aria-hidden', 'true');

    const textNode = document.createElement('span');
    textNode.textContent = String(message);

    toast.appendChild(dot);
    toast.appendChild(textNode);
    toastContainer.appendChild(toast);

    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  }

  global.showToast = showToast;
  global.addEventListener('beforeunload', () => {
    if (typingTimer) clearTimeout(typingTimer);
  });
})(typeof window !== 'undefined' ? window : globalThis);
