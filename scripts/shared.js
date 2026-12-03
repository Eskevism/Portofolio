/* ==========================================================================
   TOAST & ESCAPING
   ========================================================================== */
let toastTimer = null;

export function showToast(message) {
  const toastEl = document.getElementById('toast');
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove('is-visible');
  }, 2600);
}

export function escapeHtml(str = '') {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/* ==========================================================================
   DARK / LIGHT MODE THEME SWITCH
   ========================================================================== */
export function initThemeSwitch() {
  const btn = document.getElementById('themeSwitchBtn');
  const iconEl = document.getElementById('themeSwitchIcon');
  const labelEl = document.getElementById('themeSwitchLabel');

  function applyTheme(theme) {
    const isDark = theme === 'dark';
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    if (btn) btn.setAttribute('aria-checked', String(isDark));
    if (iconEl) iconEl.textContent = isDark ? '☾' : '☀';
    if (labelEl) labelEl.textContent = isDark ? 'Dark' : 'Light';
  }

  let initial = 'light';
  try {
    const saved = localStorage.getItem('dkv_theme_mode');
    if (saved === 'dark' || saved === 'light') {
      initial = saved;
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      initial = 'dark';
    }
  } catch {
    // Ignore storage errors
  }

  applyTheme(initial);

  btn?.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try {
      localStorage.setItem('dkv_theme_mode', next);
    } catch {
      // Ignore storage errors
    }
    showToast(next === 'dark' ? 'Dark mode enabled' : 'Light mode enabled');
  });
}

/* ==========================================================================
   SHARED HEADER, FOOTER, MOBILE NAV, CURSOR & SCROLL REVEAL
   ========================================================================== */
export function hydrateShellChrome(profile) {
  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };
  setText('brandBadge', profile.brandMark);
  setText('brandName', profile.name);
  setText('availabilityText', profile.availability);
  setText('footerName', profile.name);
  setText('footerYear', String(new Date().getFullYear()));
}

export function initMobileNav() {
  const toggleBtn = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  if (!toggleBtn || !navLinks) return;

  toggleBtn.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('is-open');
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('is-open');
      toggleBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

export function initCustomCursor() {
  const cursor = document.getElementById('customCursor');
  const labelEl = document.getElementById('customCursorLabel');
  if (!cursor || window.matchMedia('(pointer: coarse)').matches) return;

  let mouseX = -100;
  let mouseY = -100;
  let currentX = -100;
  let currentY = -100;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursor.classList.add('is-active');

    const targetWithLabel = e.target.closest('[data-cursor]');
    const interactiveEl = e.target.closest('a, button, input, .project-card');

    if (targetWithLabel) {
      labelEl.textContent = targetWithLabel.dataset.cursor;
      cursor.classList.add('has-label');
      cursor.classList.remove('is-hovering');
    } else if (interactiveEl) {
      cursor.classList.remove('has-label');
      cursor.classList.add('is-hovering');
    } else {
      cursor.classList.remove('has-label', 'is-hovering');
    }
  });

  document.addEventListener('mouseleave', () => {
    cursor.classList.remove('is-active');
  });

  function renderCursor() {
    currentX += (mouseX - currentX) * 0.22;
    currentY += (mouseY - currentY) * 0.22;
    cursor.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
    requestAnimationFrame(renderCursor);
  }
  requestAnimationFrame(renderCursor);
}

export function initScrollReveal() {
  const revealEls = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 },
  );

  revealEls.forEach((el) => observer.observe(el));
}

/* ==========================================================================
   SHARED BLOG-STYLE PROJECT READER MODAL
   ========================================================================== */
export function createBlogModal() {
  const modal = document.getElementById('projectModal');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const modalTitle = document.getElementById('modalTitle');
  const modalCategory = document.getElementById('modalCategory');
  const modalCoverImg = document.getElementById('modalCoverImg');
  const modalRole = document.getElementById('modalRole');
  const modalClientYear = document.getElementById('modalClientYear');
  const modalTools = document.getElementById('modalTools');
  const modalStoryContainer = document.getElementById('modalStoryContainer');

  let lastFocusedTrigger = null;

  function renderBlogBlocks(project) {
    const blocks = project.blocks || [];
    const leadHtml = project.summary
      ? `<p class="blog-story__lead">${escapeHtml(project.summary)}</p>`
      : '';

    const blocksHtml = blocks
      .map((block) => {
        if (block.type === 'heading') {
          return `<h3 class="story-heading">${escapeHtml(block.content)}</h3>`;
        }
        if (block.type === 'text') {
          return `<p class="story-text">${escapeHtml(block.content)}</p>`;
        }
        if (block.type === 'quote') {
          return `<blockquote class="story-quote">“${escapeHtml(block.content)}”</blockquote>`;
        }
        if (block.type === 'image') {
          return `
            <figure class="story-figure">
              <img src="${escapeHtml(block.src)}" alt="${escapeHtml(block.caption || project.title)}" loading="lazy" />
              ${block.caption ? `<figcaption>${escapeHtml(block.caption)}</figcaption>` : ''}
            </figure>
          `;
        }
        return '';
      })
      .join('');

    modalStoryContainer.innerHTML = leadHtml + blocksHtml;
  }

  function openProject(project, triggerEl = null) {
    lastFocusedTrigger = triggerEl || document.activeElement;

    modalCategory.textContent = project.category;
    modalTitle.textContent = project.title;
    modalCoverImg.src = project.cover;
    modalCoverImg.alt = project.title;
    modalRole.textContent = project.role;
    modalClientYear.textContent = `${project.client} · ${project.year}`;
    modalTools.textContent = (project.tools || []).join(', ');

    renderBlogBlocks(project);

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    modalCloseBtn.focus();
  }

  function close() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
      lastFocusedTrigger.focus();
    }
  }

  modalCloseBtn?.addEventListener('click', close);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal?.classList.contains('is-open')) {
      close();
    }
  });

  return { openProject, close };
}
