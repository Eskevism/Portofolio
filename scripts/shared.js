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

export function normalizeExternalUrl(rawUrl = '') {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return '';
}

/* ==========================================================================
   SKILLS & TOOLS ICON REGISTRY (Shared by Public Page & Studio Admin)
   ========================================================================== */
export const SKILL_ICON_PRESETS = [
  {
    key: 'palette',
    label: 'Branding & Design',
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>`,
  },
  {
    key: 'pen-tool',
    label: 'Illustration & Vector',
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 19 7-7 3 3-7 7-3-3z"/><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="m2 2 7.586 7.586"/><circle cx="11" cy="11" r="2"/></svg>`,
  },
  {
    key: 'illustrator',
    label: 'Adobe Illustrator (Ai)',
    svg: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="4.5" stroke="currentColor" stroke-width="2"/><text x="12" y="15.2" text-anchor="middle" fill="currentColor" font-family="Poppins, sans-serif" font-weight="800" font-size="9.5">Ai</text></svg>`,
  },
  {
    key: 'photoshop',
    label: 'Adobe Photoshop (Ps)',
    svg: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="4.5" stroke="currentColor" stroke-width="2"/><text x="12" y="15.2" text-anchor="middle" fill="currentColor" font-family="Poppins, sans-serif" font-weight="800" font-size="9.5">Ps</text></svg>`,
  },
  {
    key: 'after-effects',
    label: 'After Effects (Ae)',
    svg: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="4.5" stroke="currentColor" stroke-width="2"/><text x="12" y="15.2" text-anchor="middle" fill="currentColor" font-family="Poppins, sans-serif" font-weight="800" font-size="9.5">Ae</text></svg>`,
  },
  {
    key: 'premiere-pro',
    label: 'Premiere Pro (Pr)',
    svg: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="4.5" stroke="currentColor" stroke-width="2"/><text x="12" y="15.2" text-anchor="middle" fill="currentColor" font-family="Poppins, sans-serif" font-weight="800" font-size="9.5">Pr</text></svg>`,
  },
  {
    key: 'indesign',
    label: 'Adobe InDesign (Id)',
    svg: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="4.5" stroke="currentColor" stroke-width="2"/><text x="12" y="15.2" text-anchor="middle" fill="currentColor" font-family="Poppins, sans-serif" font-weight="800" font-size="9.5">Id</text></svg>`,
  },
  {
    key: 'figma',
    label: 'Figma',
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5.5A3.5 3.5 0 0 1 8.5 2H12v7H8.5A3.5 3.5 0 0 1 5 5.5z"/><path d="M12 2h3.5a3.5 3.5 0 1 1 0 7H12V2z"/><path d="M12 12.5a3.5 3.5 0 1 1 7 0 3.5 3.5 0 1 1-7 0z"/><path d="M5 19.5A3.5 3.5 0 0 1 8.5 16H12v3.5a3.5 3.5 0 1 1-7 0z"/><path d="M5 12.5A3.5 3.5 0 0 1 8.5 9H12v7H8.5A3.5 3.5 0 0 1 5 12.5z"/></svg>`,
  },
  {
    key: 'camera',
    label: 'Photography',
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>`,
  },
  {
    key: 'film',
    label: 'Video Editing',
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 3v18"/><path d="M3 7.5h4"/><path d="M3 12h18"/><path d="M3 16.5h4"/><path d="M17 3v18"/><path d="M17 7.5h4"/><path d="M17 16.5h4"/></svg>`,
  },
  {
    key: 'layers',
    label: 'Editorial & Layout',
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/></svg>`,
  },
  {
    key: 'sparkles',
    label: 'Motion & Direction',
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/></svg>`,
  },
];

export function renderSkillToolIcon(item = {}) {
  if (item.iconType === 'image' && item.customIcon) {
    return `<img src="${escapeHtml(item.customIcon)}" alt="${escapeHtml(item.name || 'Skill icon')}" class="skill-tool-card__img" loading="lazy" />`;
  }
  const preset =
    SKILL_ICON_PRESETS.find((p) => p.key === item.iconKey) || SKILL_ICON_PRESETS[0];
  return preset.svg;
}

/* ==========================================================================
   SOCIAL MEDIA PLATFORMS (4 Fixed Platforms for About Me & Studio Admin)
   ========================================================================== */
export const SOCIAL_PLATFORMS = [
  {
    key: 'instagram',
    label: 'Instagram',
    placeholder: 'https://instagram.com/username',
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>`,
  },
  {
    key: 'tiktok',
    label: 'TikTok',
    placeholder: 'https://tiktok.com/@username',
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/></svg>`,
  },
  {
    key: 'linkedin',
    label: 'LinkedIn',
    placeholder: 'https://linkedin.com/in/username',
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>`,
  },
  {
    key: 'behance',
    label: 'Behance',
    placeholder: 'https://behance.net/username',
    svg: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="4" stroke="currentColor" stroke-width="2"/><text x="12" y="15.2" text-anchor="middle" fill="currentColor" font-family="Poppins, sans-serif" font-weight="800" font-size="9">Bē</text></svg>`,
  },
];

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