import {
  PORTFOLIO_PROFILE,
  FEATURED_PROJECTS,
  CORE_SKILLS,
  SKILLS_TOOLS,
} from './data.js';
import { loadPortfolioState, subscribeToPortfolioState } from './storage.js';
import { showToast, escapeHtml } from './shared.js';

/* ==========================================================================
   DATA
   ========================================================================== */

const DEFAULT_STATE = {
  profile: PORTFOLIO_PROFILE,
  projects: FEATURED_PROJECTS,
  bento: {
    posterImage: './assets/experiments/exp-poster.svg',
    squareImage: './assets/experiments/exp-square.svg',
    skills: CORE_SKILLS,
  },
  skills: SKILLS_TOOLS,
};

let appState = structuredClone(DEFAULT_STATE);

const TASKBAR_HEIGHT = 42;
const CONTACT_TOPICS = [
  'Brand & Visual Identity',
  'Creative Direction & Design',
  'Illustration & Visuals',
  'Motion & Video',
  'General Collaboration',
];

let selectedTopic = CONTACT_TOPICS[0];

/* ==========================================================================
   PIXEL-FRIENDLY SVG ICONS
   ========================================================================== */

const SVG_ICONS = {
  folder: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M4 12h14l4 5h22v24H4z" fill="#b98300" stroke="#5d3d00" stroke-width="1.5"/><path d="M4 15h40v26H4z" fill="#ffd95e" stroke="#5d3d00" stroke-width="1.5"/><path d="M8 19h32v16H8z" fill="#fff0a6" opacity=".7"/><path d="M15 25h18M18 30h12" stroke="#b98300" stroke-width="1.4"/></svg>`,
  computer: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="3" y="6" width="42" height="28" fill="#d9d9d9" stroke="#444" stroke-width="1.5"/><rect x="6" y="9" width="36" height="21" fill="#0078d7" stroke="#004b7d"/><circle cx="35" cy="15" r="4" fill="#ffe14a"/><path d="M6 30l9-8 6 5 8-10 13 13" fill="#57c84d"/><rect x="17" y="35" width="14" height="4" fill="#999" stroke="#444"/><rect x="11" y="39" width="26" height="4" fill="#c0c0c0" stroke="#444"/></svg>`,
  contact: `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="17" cy="15" r="8" fill="#7fe7ff" stroke="#005f8c" stroke-width="1.5"/><path d="M6 42c0-9 5-14 11-14s11 5 11 14" fill="#1fa9e0" stroke="#005f8c" stroke-width="1.5"/><circle cx="34" cy="17" r="7" fill="#c8ff63" stroke="#3f7000" stroke-width="1.5"/><path d="M25 42c0-8 4-12 9-12s9 4 9 12" fill="#74cc22" stroke="#3f7000" stroke-width="1.5"/><path d="M13 14h8M31 16h6" stroke="#fff" stroke-width="1.2"/></svg>`,
  paint: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5C13 5 5 12 5 22c0 9 7 15 15 15 3 0 4-2 4-4 0-3-3-3-3-6 0-2 2-4 5-4h6c6 0 11-4 11-9C43 9 35 5 24 5z" fill="#f0d9a8" stroke="#6b4d1a" stroke-width="1.5"/><circle cx="15" cy="15" r="3" fill="#ff4d4d"/><circle cx="26" cy="11" r="3" fill="#ffd24a"/><circle cx="34" cy="17" r="3" fill="#57c84d"/><circle cx="13" cy="27" r="3" fill="#008cff"/><path d="M35 31l8 10" stroke="#8c5a1a" stroke-width="4" stroke-linecap="round"/></svg>`,
  lock: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M15 22v-7c0-6 4-10 9-10s9 4 9 10v7" fill="none" stroke="#6d4b00" stroke-width="5"/><rect x="8" y="21" width="32" height="23" fill="#ffcf33" stroke="#6d4b00" stroke-width="2"/><rect x="10" y="23" width="28" height="5" fill="#ffe88a" opacity=".7"/><circle cx="24" cy="32" r="4" fill="#6d4b00"/><path d="M24 35v4" stroke="#6d4b00" stroke-width="2.5"/></svg>`,
  bin: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M9 15h30l-3 28H12z" fill="#a9c8d8" stroke="#394f5a" stroke-width="1.6"/><path d="M8 12h32v6H8z" fill="#82adc2" stroke="#394f5a" stroke-width="1.6"/><path d="M20 8h8v4h-8z" fill="#82adc2" stroke="#394f5a" stroke-width="1.5"/><path d="M18 23h12l-1 14H19z" fill="#e2f6ff" opacity=".8"/><path d="M21 26l6 8M27 26l-6 8" stroke="#1c7a35" stroke-width="2"/></svg>`,
  doc: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 4h22l10 10v30H8z" fill="#fff" stroke="#555" stroke-width="1.6"/><path d="M30 4v10h10" fill="#cfefff" stroke="#555" stroke-width="1.6"/><path d="M14 21h20M14 27h20M14 33h14" stroke="#0078d7" stroke-width="2"/></svg>`,
  home: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="3" y="8" width="42" height="30" fill="#e8f8ff" stroke="#345" stroke-width="1.6"/><rect x="6" y="11" width="36" height="22" fill="#00a2e8"/><circle cx="34" cy="17" r="4" fill="#ffe14a"/><path d="M6 33l11-9 7 5 8-8 10 12z" fill="#57c84d"/><rect x="19" y="38" width="10" height="4" fill="#999"/><rect x="14" y="42" width="20" height="2" fill="#c0c0c0"/></svg>`,
  music: `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="19" fill="#cfe6f2" stroke="#3c5b6c" stroke-width="1.6"/><circle cx="24" cy="24" r="6" fill="#0078d7" stroke="#fff"/><path d="M31 12v14a5 5 0 1 1-3-4V16l9-2v9a5 5 0 1 1-3-4" fill="#ff7f27" stroke="#7b3200" stroke-width="1.3"/></svg>`,
  info: `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="19" fill="#0078d7" stroke="#00365e" stroke-width="1.6"/><rect x="21" y="20" width="6" height="16" fill="#fff"/><rect x="21" y="12" width="6" height="5" fill="#fff"/></svg>`,
};

const iconSvg = (name) => SVG_ICONS[name] || SVG_ICONS.doc;

/* ==========================================================================
   DESKTOP + START MENU CONFIG
   ========================================================================== */

const DESKTOP_ITEM_LIST = [
  { label: 'My Portfolio', icon: 'folder', open: 'portfolio' },
  { label: 'My Computer', icon: 'computer', open: 'about' },
  { label: 'MSN Contact', icon: 'contact', open: 'contact' },
  { label: 'Sticker Pad', icon: 'paint', open: 'stickers' },
  { label: 'Studio Admin', icon: 'lock', open: 'admin' },
  { label: 'Media Player', icon: 'music', action: 'toggle-media' },
  { label: 'Recycle Bin', icon: 'bin', open: 'recycle' },
];

const QUICK_LAUNCH_ITEMS = [
  { label: 'Show desktop', icon: 'computer', action: 'show-desktop' },
  { label: 'My Portfolio', icon: 'folder', open: 'portfolio' },
  { label: 'Sticker Pad', icon: 'paint', open: 'stickers' },
  { label: 'Media Player', icon: 'music', action: 'toggle-media' },
  { label: 'Contact Kevin', icon: 'contact', open: 'contact' },
];

const APP_CONFIG = {
  welcome: { title: 'Welcome.exe', icon: 'home', className: 'window--welcome', status: 'Welcome to DKV OS' },
  portfolio: { title: 'My Portfolio', icon: 'folder', className: 'window--portfolio', status: 'Selected works archive' },
  about: { title: 'My Computer — About Me', icon: 'computer', className: 'window--about', status: 'System information' },
  contact: { title: 'MSN Contact — Kevin', icon: 'contact', className: 'window--contact', status: 'Contact ready' },
  stickers: { title: 'Sticker Pad', icon: 'paint', className: 'window--stickers', status: 'Click the canvas to stamp' },
  admin: { title: 'Studio Admin', icon: 'lock', className: 'window--admin', status: 'Private workspace' },
  recycle: { title: 'Recycle Bin', icon: 'bin', className: 'window--recycle', status: '4 objects' },
};

/* ==========================================================================
   WINDOW MANAGER
   ========================================================================== */

const windowLayer = document.getElementById('windowLayer');
const taskList = document.getElementById('taskList');
const windows = new Map();
let highestZ = 20;
let cascadeIndex = 0;

function isMobileLayout() {
  return window.matchMedia('(max-width: 880px)').matches;
}

function buildChrome(id, config) {
  return `
    <div class="titlebar" data-drag>
      <span class="titlebar__icon">${iconSvg(config.icon)}</span>
      <span class="titlebar__title" id="${escapeHtml(id)}-title">${escapeHtml(config.title)}</span>
      <div class="titlebar__controls">
        <button type="button" class="win-btn" data-win-action="minimize" aria-label="Minimize ${escapeHtml(config.title)}">_</button>
        <button type="button" class="win-btn" data-win-action="maximize" aria-label="Maximize ${escapeHtml(config.title)}">□</button>
        <button type="button" class="win-btn" data-win-action="close" aria-label="Close ${escapeHtml(config.title)}">×</button>
      </div>
    </div>
    <nav class="menubar" aria-label="Window menu"></nav>
    <div class="window-body"></div>
    <footer class="statusbar">
      <span class="statusbar__text">${escapeHtml(config.status || 'Ready')}</span>
      <span class="statusbar__grip" aria-hidden="true"></span>
    </footer>
  `;
}

/* Reusable RetroWindow component: chrome, menu bar, status bar, focus and drag. */
function RetroWindow(id, config, bodyHtml, status) {
  if (windows.has(id)) return windows.get(id);

  const el = document.createElement('section');
  el.className = `app-window ${config.className || ''}`;
  el.id = id;
  el.dataset.app = id;
  el.dataset.title = config.title;
  el.dataset.icon = config.icon;
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'false');
  el.setAttribute('aria-labelledby', `${id}-title`);
  el.innerHTML = buildChrome(id, { ...config, status: status || config.status });

  const body = el.querySelector('.window-body');
  body.innerHTML = bodyHtml;

  windowLayer.appendChild(el);

  const record = {
    id,
    el,
    config,
    taskBtn: null,
    state: 'closed',
    placed: false,
  };

  windows.set(id, record);
  setupWindow(record);
  return record;
}

function ensureTaskButton(record) {
  if (record.taskBtn && record.taskBtn.isConnected) return record.taskBtn;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'task-item';
  btn.dataset.winId = record.id;
  btn.title = record.config.title;
  btn.innerHTML = `
    <span class="task-item__icon">${iconSvg(record.config.icon)}</span>
    <span class="task-item__label">${escapeHtml(record.config.title)}</span>
  `;
  btn.addEventListener('click', () => {
    if (record.state === 'open' && record.el.classList.contains('is-active')) {
      minimizeWindow(record.id);
    } else {
      openWindow(record.id);
    }
  });
  taskList.appendChild(btn);
  record.taskBtn = btn;
  return btn;
}

function removeTaskButton(record) {
  if (record.taskBtn) {
    record.taskBtn.remove();
    record.taskBtn = null;
  }
}

function placeWindow(record) {
  const { el } = record;
  if (record.placed || isMobileLayout()) return;

  const width = el.offsetWidth || 620;
  const height = el.offsetHeight || 440;
  const maxLeft = Math.max(8, window.innerWidth - width - 8);
  const maxTop = Math.max(8, window.innerHeight - TASKBAR_HEIGHT - height - 8);

  const offset = cascadeIndex % 6;
  let left = Math.round((window.innerWidth - width) / 2 + offset * 20 - 40);
  let top = Math.round((window.innerHeight - TASKBAR_HEIGHT - height) / 2 + offset * 16 - 34);

  left = Math.max(8, Math.min(left, maxLeft));
  top = Math.max(8, Math.min(top, maxTop));

  el.style.left = `${left}px`;
  el.style.top = `${top}px`;
  record.placed = true;
  cascadeIndex += 1;
}

function focusWindow(id) {
  const record = windows.get(id);
  if (!record) return;

  windows.forEach((other) => {
    other.el.classList.remove('is-active');
    if (other.taskBtn) other.taskBtn.classList.remove('is-active');
  });

  record.el.classList.add('is-active');
  record.el.style.zIndex = String(++highestZ);
  if (record.taskBtn) record.taskBtn.classList.add('is-active');
}

function openWindow(id) {
  const record = windows.get(id);
  if (!record) return;

  if (record.state === 'closed') {
    record.el.classList.add('is-open');
    placeWindow(record);
  } else if (record.state === 'minimized') {
    record.el.classList.add('is-open');
  }

  record.state = 'open';
  record.el.classList.add('is-open');
  ensureTaskButton(record);
  focusWindow(id);
  closeStartMenu();
}

function minimizeWindow(id) {
  const record = windows.get(id);
  if (!record) return;

  record.state = 'minimized';
  record.el.classList.remove('is-open', 'is-active');
  if (record.taskBtn) record.taskBtn.classList.remove('is-active');
}

function closeWindow(id) {
  const record = windows.get(id);
  if (!record) return;

  record.state = 'closed';
  record.el.classList.remove('is-open', 'is-active');
  removeTaskButton(record);
}

function toggleMaximize(id) {
  const record = windows.get(id);
  if (!record) return;

  record.el.classList.toggle('is-maximized');
  const maximized = record.el.classList.contains('is-maximized');
  const btn = record.el.querySelector('[data-win-action="maximize"]');
  if (btn) {
    btn.textContent = maximized ? '❐' : '□';
    btn.setAttribute('aria-label', maximized ? 'Restore window' : 'Maximize window');
  }
  focusWindow(id);
}

function setupWindow(record) {
  const { el } = record;
  const titlebar = el.querySelector('.titlebar');

  el.addEventListener('pointerdown', () => {
    if (record.state === 'open') focusWindow(record.id);
  });

  el.querySelectorAll('[data-win-action]').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.stopPropagation();
      const action = btn.dataset.winAction;
      if (action === 'close') closeWindow(record.id);
      if (action === 'minimize') minimizeWindow(record.id);
      if (action === 'maximize') toggleMaximize(record.id);
    });
  });

  titlebar.addEventListener('dblclick', (event) => {
    if (event.target.closest('.titlebar__controls')) return;
    toggleMaximize(record.id);
  });

  titlebar.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || event.target.closest('.titlebar__controls')) return;
    if (el.classList.contains('is-maximized') || isMobileLayout()) return;

    const rect = el.getBoundingClientRect();
    const offsetX = event.clientX - rect.left;
    const offsetY = event.clientY - rect.top;

    el.style.left = `${rect.left}px`;
    el.style.top = `${rect.top}px`;
    el.classList.add('is-dragging');

    const onMove = (moveEvent) => {
      let left = moveEvent.clientX - offsetX;
      let top = moveEvent.clientY - offsetY;

      left = Math.max(-(el.offsetWidth - 90), Math.min(left, window.innerWidth - 90));
      top = Math.max(0, Math.min(top, window.innerHeight - TASKBAR_HEIGHT - 28));

      el.style.left = `${left}px`;
      el.style.top = `${top}px`;
    };

    const onUp = () => {
      el.classList.remove('is-dragging');
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointercancel', onUp);
    };

    document.addEventListener('pointermove', onMove);
    document.addEventListener('pointerup', onUp);
    document.addEventListener('pointercancel', onUp);
  });

  buildMenuBar(record);
}

function buildMenuBar(record) {
  const menubar = record.el.querySelector('.menubar');
  if (!menubar) return;

  const menus = [
    {
      label: 'File',
      items: [
        { label: 'Open Welcome', cmd: 'open-welcome' },
        { label: 'Open Portfolio', cmd: 'open-portfolio' },
        { sep: true },
        { label: 'Close', cmd: 'close', shortcut: 'Alt+F4' },
      ],
    },
    {
      label: 'Edit',
      items: [
        { label: 'Copy Page Link', cmd: 'copy-link' },
        { label: 'Copy Email', cmd: 'copy-email' },
      ],
    },
    {
      label: 'View',
      items: [
        { label: 'Minimize', cmd: 'minimize' },
        { label: 'Maximize / Restore', cmd: 'maximize' },
        { sep: true },
        { label: 'Toggle Media Player', cmd: 'toggle-media' },
      ],
    },
    {
      label: 'Help',
      items: [{ label: 'About This Desktop', cmd: 'about-os' }],
    },
  ];

  menubar.innerHTML = menus
    .map((menu) => {
      const first = escapeHtml(menu.label[0]);
      const rest = escapeHtml(menu.label.slice(1));
      const items = menu.items
        .map((item) => {
          if (item.sep) return '<div class="menu-sep"></div>';
          return `
            <button type="button" class="menu-item" data-cmd="${escapeHtml(item.cmd)}">
              <span>${escapeHtml(item.label)}</span>
              ${item.shortcut ? `<span class="menu-shortcut">${escapeHtml(item.shortcut)}</span>` : ''}
            </button>
          `;
        })
        .join('');

      return `
        <div class="menu-group">
          <button type="button" class="menu-trigger" aria-haspopup="true" aria-expanded="false"><u>${first}</u>${rest}</button>
          <div class="menu-dropdown" role="menu">${items}</div>
        </div>
      `;
    })
    .join('');

  menubar.querySelectorAll('.menu-trigger').forEach((trigger) => {
    trigger.addEventListener('click', (event) => {
      event.stopPropagation();
      const group = trigger.closest('.menu-group');
      const wasOpen = group.classList.contains('is-open');
      closeAllMenus();
      if (!wasOpen) {
        group.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  menubar.querySelectorAll('.menu-item').forEach((item) => {
    item.addEventListener('click', (event) => {
      event.stopPropagation();
      closeAllMenus();
      runCommand(item.dataset.cmd, record);
    });
  });
}

function closeAllMenus() {
  document.querySelectorAll('.menu-group.is-open').forEach((group) => {
    group.classList.remove('is-open');
    const trigger = group.querySelector('.menu-trigger');
    if (trigger) trigger.setAttribute('aria-expanded', 'false');
  });
}

function runCommand(cmd, record) {
  if (!cmd) return;
  const id = record ? record.id : null;

  if (cmd === 'close' && id) closeWindow(id);
  if (cmd === 'minimize' && id) minimizeWindow(id);
  if (cmd === 'maximize' && id) toggleMaximize(id);
  if (cmd === 'open-welcome') openWindow('welcome');
  if (cmd === 'open-portfolio') openWindow('portfolio');
  if (cmd === 'copy-link') copyText(window.location.href, 'Page link copied.');
  if (cmd === 'copy-email') copyText(appState.profile.email, `Email ${appState.profile.email} copied.`);
  if (cmd === 'toggle-media') toggleMediaPlayer();
  if (cmd === 'about-os') {
    showToast('DKV OS — a Frutiger Aero portfolio desktop. HTML, CSS and vanilla JavaScript.');
  }
}

/* ==========================================================================
   CONTENT RENDERERS
   ========================================================================== */

function renderWelcome() {
  const p = appState.profile;
  const projects = Array.isArray(appState.projects) ? appState.projects : [];
  const portrait = p.portrait && p.portrait.src ? p.portrait.src : './assets/profile/designer-portrait.svg';
  const highlightedProjects = projects.filter((project) => project && project.featured !== false).slice(0, 5);

  return `
    <div class="welcome-screen">
      <div class="welcome-grid">
        <div class="welcome-copy">
          <div class="welcome-kicker">// DKV OS · PORTFOLIO EDITION</div>
          <h1 class="welcome-title">
            ${escapeHtml(p.heroHeadlinePrefix || 'Crafting')}
            <em>${escapeHtml(p.heroHeadlineHighlight || 'expressive')}</em>
            ${escapeHtml(p.heroHeadlineSuffix || 'visuals that connect.')}
          </h1>
          <p class="welcome-role">${escapeHtml(p.role || 'Visual Communication Designer')} · ${escapeHtml(p.location || 'Depok, Indonesia')}</p>
          <p class="welcome-desc">${escapeHtml(p.heroDescription || p.aboutBio || '')}</p>

          <div class="welcome-actions">
            <button type="button" class="btn btn--primary" data-open="portfolio">Open Portfolio</button>
            <button type="button" class="btn btn--accent" data-open="contact">Say Hi</button>
            <button type="button" class="btn" data-open="about">About Me</button>
          </div>

          <div class="availability">
            <span class="status-led" aria-hidden="true"></span>
            <span>${escapeHtml(p.availability || 'Open for collaborations')}</span>
            <span class="availability__sep">|</span>
            <span>${projects.length} projects archived</span>
          </div>
        </div>

        <div class="welcome-portrait">
          <div class="portrait-core">
            <span class="portrait-tape" aria-hidden="true"></span>
            <div class="portrait-mat">
              <img src="${escapeHtml(portrait)}" alt="${escapeHtml(p.portrait?.alt || `Portrait of ${p.name || 'Kevin'}`)}" />
            </div>
            <div class="welcome-caption"><strong>KEVIN.EXE</strong>100% human-made*</div>
            <span class="welcome-bubble" aria-hidden="true"></span>
          </div>

          <div class="portrait-projects" role="group" aria-label="Highlighted projects">
            ${highlightedProjects
              .map(
                (project, index) => `
                  <button
                    type="button"
                    class="portrait-project portrait-project--${index + 1}"
                    data-project-id="${escapeHtml(project.id)}"
                    title="${escapeHtml(project.title)}"
                    aria-label="Open ${escapeHtml(project.title)}"
                  >
                    <img src="${escapeHtml(project.cover)}" alt="" loading="lazy" />
                  </button>
                `,
              )
              .join('')}
          </div>
        </div>
      </div>

      <div class="welcome-ticker" aria-hidden="true">
        <span>★ WELCOME TO MY DESKTOP ★ OPEN A FOLDER, DRAG A WINDOW, PLAY SOME MUSIC ★ THANK YOU FOR VISITING ★</span>
      </div>
    </div>
  `;
}

function renderProjectCard(project) {
  return `
    <button type="button" class="project-card" data-project-id="${escapeHtml(project.id)}">
      <span class="project-card__thumb">
        <img src="${escapeHtml(project.cover)}" alt="Preview of ${escapeHtml(project.title)}" loading="lazy" />
      </span>
      <span class="project-card__meta">${escapeHtml(project.category)}</span>
      <span class="project-card__title">${escapeHtml(project.title)}</span>
      <span class="project-card__year">${escapeHtml(project.year)}</span>
    </button>
  `;
}

function renderPortfolio() {
  const projects = Array.isArray(appState.projects) ? appState.projects : [];
  const total = String(projects.length).padStart(2, '0');

  return `
    <div class="explorer-toolbar">
      <button type="button" class="icon-btn" data-carousel="prev" aria-label="Scroll projects left">◀</button>
      <button type="button" class="icon-btn" data-carousel="next" aria-label="Scroll projects right">▶</button>
      <div class="explorer-address"><b>Address</b> C:/KEVIN/PORTFOLIO — ${projects.length} objects</div>
    </div>

    <div class="portfolio-scroll" id="portfolioScroll">
      ${projects.map(renderProjectCard).join('')}
    </div>

    <div class="portfolio-footer">
      <span class="portfolio-footer__hint">Click a project to open its case study window.</span>
      <span class="portfolio-footer__index" id="portfolioIndex">01 / ${total}</span>
    </div>
  `;
}

function renderSkills() {
  const skills = Array.isArray(appState.skills) ? appState.skills : [];
  return skills
    .map(
      (skill) => `
        <span class="skill-chip">
          <span class="skill-chip__icon">${escapeHtml((skill && (skill.icon || skill.name?.[0])) || '✦')}</span>
          ${escapeHtml(skill?.name || String(skill))}
        </span>
      `,
    )
    .join('');
}

function renderAbout() {
  const p = appState.profile;
  const portrait = p.portrait && p.portrait.src ? p.portrait.src : './assets/profile/designer-portrait.svg';
  const skills = Array.isArray(appState.skills) ? appState.skills : [];

  return `
    <div class="about-grid">
      <aside class="about-side">
        <div class="about-photo">
          <img src="${escapeHtml(portrait)}" alt="${escapeHtml(p.portrait?.alt || `Portrait of ${p.name || 'Kevin'}`)}" />
        </div>
        <div class="age-lcd" aria-live="polite">
          <span>LIVE AGE COUNTER</span>
          <strong data-age-years>-- y.o.</strong>
          <span data-age-ticker>--d --h --m --s</span>
        </div>
      </aside>

      <div class="about-main">
        <h2>Hi, I'm ${escapeHtml((p.name || 'Kevin').split(' ')[0])}.</h2>
        <p class="about-sub">Visual designer / Depok, Indonesia</p>
        <p>${escapeHtml(p.aboutBio || '')}</p>

        <div class="section-mini-title">Skills &amp; Tools</div>
        <div class="skills-grid">${renderSkills()}</div>
        <div class="section-mini-title">System Information</div>
        <dl class="facts">
          <dt>Name</dt><dd>${escapeHtml(p.name || 'Kevin Cahya Aryaputra')}</dd>
          <dt>Base</dt><dd>${escapeHtml(p.location || 'Depok, Indonesia')}</dd>
          <dt>Born</dt><dd>29 July 2005</dd>
          <dt>Focus</dt><dd>Brand identity, editorial, illustration &amp; motion</dd>
          <dt>Status</dt><dd>${escapeHtml(p.availability || 'Open for collaborations')}</dd>
          <dt>Skills loaded</dt><dd>${skills.length} modules</dd>
        </dl>
      </div>
    </div>
  `;
}

function contactMailtoHref(topic) {
  const p = appState.profile;
  const subject = encodeURIComponent(`Project Inquiry — ${topic}`);
  const body = encodeURIComponent(`Hi ${p.name || 'Kevin'},\n\nI'd love to talk with you about ${topic}.`);
  return `mailto:${p.email || ''}?subject=${subject}&body=${body}`;
}

function contactWhatsAppHref(topic) {
  const p = appState.profile;
  const text = encodeURIComponent(`Hi ${p.name || 'Kevin'}! I'd love to chat about ${topic}.`);
  return `https://wa.me/${p.whatsappNumber || ''}?text=${text}`;
}

function renderSocials() {
  const socials = Array.isArray(appState.profile.socials)
    ? appState.profile.socials.filter((item) => item && item.url)
    : [];

  if (!socials.length) {
    return '<span class="contact-note">No social links configured yet.</span>';
  }

  return socials
    .map(
      (social) => `
        <a class="social-link" href="${escapeHtml(social.url)}" target="_blank" rel="noopener noreferrer">
          ${escapeHtml(social.label || social.id || 'Social')} ↗
        </a>
      `,
    )
    .join('');
}

function renderContact() {
  const p = appState.profile;
  const hrefEmail = escapeHtml(contactMailtoHref(selectedTopic));
  const hrefWhatsApp = escapeHtml(contactWhatsAppHref(selectedTopic));

  return `
    <div class="contact-head">
      <h2>Let's make something.</h2>
      <p>Pick a topic. The mail buttons update for you.</p>
    </div>

    <span class="contact-label">1. What are you looking to create?</span>
    <div class="topic-chips">
      ${CONTACT_TOPICS.map(
        (topic) => `
          <button type="button" class="topic-chip${topic === selectedTopic ? ' is-selected' : ''}" data-topic="${escapeHtml(topic)}">
            ${escapeHtml(topic)}
          </button>
        `,
      ).join('')}
    </div>

    <span class="contact-label">2. Reach out directly</span>
    <div class="contact-actions">
      <a class="btn btn--primary" data-contact-email href="${hrefEmail}">✉ Send Email</a>
      <a class="btn btn--accent" data-contact-wa href="${hrefWhatsApp}" target="_blank" rel="noopener noreferrer">✆ WhatsApp</a>
      <button type="button" class="btn" data-action="copy-email">⧉ Copy Email</button>
    </div>

    <div class="contact-note">
      Mail: ${escapeHtml(p.email || '—')}<br />
      Based in ${escapeHtml(p.location || 'Depok, Indonesia')}. Usually replies in 1–2 days.
    </div>

    <div class="social-row" aria-label="Social links">${renderSocials()}</div>
  `;
}

function renderStickers() {
  return `
    <div class="sticker-toolbar">
      <button type="button" class="btn btn--sm" data-action="clear-stickers">Clear ↺</button>
      <span class="sticker-toolbar__hint">Click the blue canvas to drop a sticker.</span>
    </div>
    <div class="sticker-stage" id="stickerStage" aria-label="Sticker canvas">
      <span class="sticker-hint" id="stickerHint">Click or tap anywhere to drop a sticker ✦</span>
    </div>
  `;
}

function renderAdmin() {
  return `
    <div class="admin-app">
      <div class="admin-lock" aria-hidden="true">${iconSvg('lock')}</div>
      <h2>Studio Admin</h2>
      <p>Manage projects, profile copy, skills and social links in the private Studio workspace.</p>
      <a class="btn btn--primary" href="./admin.html" target="_blank" rel="noopener noreferrer">Open Studio Admin ↗</a>
      <span class="admin-note">Protected by the project's admin password.</span>
    </div>
  `;
}

const RECYCLE_ITEMS = [
  { name: 'old_portfolio_v1_(DO NOT USE).zip', size: '12.4 MB' },
  { name: 'final_final_FINAL.ai', size: '48.1 MB' },
  { name: '56k_modem_driver.exe', size: '864 KB' },
  { name: 'bubble_pack_2004.png', size: '2.2 MB' },
];

function renderRecycle() {
  return `
    <div class="bin-toolbar">
      <span>Recycle Bin</span>
      <span class="bin-toolbar__spacer"></span>
      <button type="button" class="btn btn--sm" data-action="empty-bin">Empty Recycle Bin</button>
    </div>
    <ul class="bin-list" id="recycleList">
      ${RECYCLE_ITEMS.map(
        (item) => `
          <li class="bin-item">
            <span class="bin-item__icon">${iconSvg('doc')}</span>
            <span>${escapeHtml(item.name)}</span>
            <span class="bin-item__meta">${escapeHtml(item.size)}</span>
          </li>
        `,
      ).join('')}
    </ul>
  `;
}

function renderProjectBlock(block) {
  if (!block || !block.type) return '';
  if (block.type === 'heading') {
    return `<h3 class="case-heading">${escapeHtml(block.content)}</h3>`;
  }
  if (block.type === 'text') {
    return `<p class="case-text">${escapeHtml(block.content)}</p>`;
  }
  if (block.type === 'quote') {
    return `<blockquote class="case-quote">“${escapeHtml(block.content)}”</blockquote>`;
  }
  if (block.type === 'image') {
    return `
      <figure class="case-figure">
        <img src="${escapeHtml(block.src)}" alt="${escapeHtml(block.caption || 'Project detail')}" loading="lazy" />
        ${block.caption ? `<figcaption>${escapeHtml(block.caption)}</figcaption>` : ''}
      </figure>
    `;
  }
  return '';
}

function renderProject(project) {
  return `
    <div class="case-scroll">
      <div class="case-cover">
        <img src="${escapeHtml(project.cover)}" alt="Cover of ${escapeHtml(project.title)}" />
        <span class="case-cover__year">${escapeHtml(project.year)}</span>
      </div>
      <div class="case-body">
        <div class="case-category">${escapeHtml(project.category)}</div>
        <h2 class="case-title">${escapeHtml(project.title)}</h2>
        <p class="case-summary">${escapeHtml(project.summary)}</p>

        <div class="case-meta">
          <div><strong>Role</strong><span>${escapeHtml(project.role || '—')}</span></div>
          <div><strong>Client &amp; Year</strong><span>${escapeHtml(project.client || '—')} · ${escapeHtml(project.year || '—')}</span></div>
          <div><strong>Tools</strong><span>${escapeHtml((project.tools || []).join(', ') || '—')}</span></div>
        </div>

        ${(project.blocks || []).map(renderProjectBlock).join('')}
      </div>
    </div>
  `;
}

function openProject(projectId) {
  const project = (appState.projects || []).find((item) => item.id === projectId);
  if (!project) return;

  const id = `case-${project.id}`;
  if (!windows.has(id)) {
    RetroWindow(
      id,
      {
        title: project.title,
        icon: 'doc',
        className: 'window--project',
        status: `${project.category} · ${project.year}`,
      },
      renderProject(project),
    );
  }
  openWindow(id);
}

/* ==========================================================================
   CONTACT + LIVE AGE + STATUS
   ========================================================================== */

function syncContactLinks() {
  const emailLink = document.querySelector('[data-contact-email]');
  const waLink = document.querySelector('[data-contact-wa]');
  if (emailLink) emailLink.href = contactMailtoHref(selectedTopic);
  if (waLink) waLink.href = contactWhatsAppHref(selectedTopic);

  document.querySelectorAll('.topic-chip').forEach((chip) => {
    chip.classList.toggle('is-selected', chip.dataset.topic === selectedTopic);
  });
}

function computeLiveAge(birthDateStr = '2005-07-29') {
  const [year, month, day] = String(birthDateStr).split('-').map(Number);
  if (!year || !month || !day) return { years: 0, detail: '—' };

  const now = new Date();
  let years = now.getFullYear() - year;
  let lastBirthday = new Date(now.getFullYear(), month - 1, day, 0, 0, 0);

  if (now < lastBirthday) {
    years -= 1;
    lastBirthday = new Date(now.getFullYear() - 1, month - 1, day, 0, 0, 0);
  }

  const diffSec = Math.max(0, Math.floor((now.getTime() - lastBirthday.getTime()) / 1000));
  const days = Math.floor(diffSec / 86400);
  const hours = Math.floor((diffSec % 86400) / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);
  const secs = diffSec % 60;

  return {
    years,
    detail: `${days}d ${String(hours).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`,
  };
}

function tickLiveAge() {
  const yearsEl = document.querySelector('[data-age-years]');
  const tickerEl = document.querySelector('[data-age-ticker]');
  if (!yearsEl || !tickerEl) return;

  const age = computeLiveAge(appState.profile.birthDate);
  yearsEl.textContent = `${age.years} y.o.`;
  tickerEl.textContent = age.detail;
}

function setWindowStatus(id, text) {
  const record = windows.get(id);
  if (!record) return;
  const status = record.el.querySelector('.statusbar__text');
  if (status) status.textContent = text;
}

/* ==========================================================================
   PORTFOLIO CAROUSEL
   ========================================================================== */

function scrollPortfolio(direction) {
  const scroller = document.getElementById('portfolioScroll');
  if (!scroller) return;
  const firstCard = scroller.querySelector('.project-card');
  const step = (firstCard ? firstCard.offsetWidth : 206) + 10;
  scroller.scrollBy({ left: step * direction * 2, behavior: 'smooth' });
}

function updatePortfolioIndex(scroller) {
  const indexEl = document.getElementById('portfolioIndex');
  const cards = scroller.querySelectorAll('.project-card');
  if (!indexEl || !cards.length) return;

  const firstCard = cards[0];
  const step = firstCard.offsetWidth + 10;
  const current = Math.min(cards.length, Math.round(scroller.scrollLeft / step) + 1);
  indexEl.textContent = `${String(current).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')}`;
}

/* ==========================================================================
   STICKER PAD
   ========================================================================== */

function addSticker(stage, event) {
  const rect = stage.getBoundingClientRect();
  const x = Math.min(rect.width, Math.max(0, event.clientX - rect.left));
  const y = Math.min(rect.height, Math.max(0, event.clientY - rect.top));
  const glyphs = ['✦', '★', '☺', '✿', '⚡', '◈', '✸', '♫', '☀'];
  const colors = ['#ffffff', '#ffe14a', '#b8ff4d', '#8ff7ff', '#ffb04a', '#ff7f27'];
  const stamp = document.createElement('span');

  stamp.className = 'stamp-item';
  stamp.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
  stamp.style.left = `${x}px`;
  stamp.style.top = `${y}px`;
  stamp.style.color = colors[Math.floor(Math.random() * colors.length)];
  stamp.style.setProperty('--rot', `${Math.round(Math.random() * 50 - 25)}deg`);

  const hint = stage.querySelector('#stickerHint');
  if (hint) hint.hidden = true;

  const existing = stage.querySelectorAll('.stamp-item');
  if (existing.length >= 55) existing[0].remove();
  stage.appendChild(stamp);
  setWindowStatus('stickers', `${stage.querySelectorAll('.stamp-item').length} stickers on pad`);
}

function clearStickers() {
  const stage = document.getElementById('stickerStage');
  if (!stage) return;
  stage.querySelectorAll('.stamp-item').forEach((stamp) => stamp.remove());
  const hint = stage.querySelector('#stickerHint');
  if (hint) hint.hidden = false;
  setWindowStatus('stickers', 'Click the canvas to stamp');
  showToast('Sticker canvas cleared.');
}

/* ==========================================================================
   UTILITIES + ACTIONS
   ========================================================================== */

async function copyText(text, message) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(message);
  } catch {
    const field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.appendChild(field);
    field.select();
    try {
      document.execCommand('copy');
      showToast(message);
    } catch {
      showToast(`Copy manually: ${text}`);
    }
    field.remove();
  }
}

function toggleMediaPlayer() {
  const player = document.getElementById('mediaPlayer');
  if (!player) return;
  const hidden = player.classList.toggle('is-hidden');
  showToast(hidden ? 'Media player hidden.' : 'Media player restored.');
}

function minimizeAllWindows() {
  windows.forEach((record) => {
    if (record.state === 'open') minimizeWindow(record.id);
  });
  showToast('All windows minimized. Click the taskbar to restore.');
}

function emptyRecycleBin() {
  const list = document.getElementById('recycleList');
  if (!list) return;
  list.innerHTML = '<div class="bin-empty">The Recycle Bin is empty.<br />A clean desktop is a happy desktop.</div>';
  const btn = document.querySelector('[data-action="empty-bin"]');
  if (btn) btn.disabled = true;
  setWindowStatus('recycle', '0 objects');
  showToast('Recycle Bin emptied.');
}

function runAction(action) {
  if (action === 'show-desktop') minimizeAllWindows();
  if (action === 'toggle-media') toggleMediaPlayer();
  if (action === 'copy-email') copyText(appState.profile.email, `Email ${appState.profile.email} copied.`);
  if (action === 'clear-stickers') clearStickers();
  if (action === 'empty-bin') emptyRecycleBin();
  if (action === 'about-os') {
    showToast('DKV OS — a Frutiger Aero portfolio desktop. HTML, CSS and vanilla JavaScript.');
  }
}

/* ==========================================================================
   MEDIA PLAYER
   ========================================================================== */

const playerTracks = [
  {
    title: 'Lama Lama — Bernadya.mp3',
    src: './assets/music/lama-lama - bernadya (sujaatse miami bass edit).mp3',
    mode: 'AERO · MP3',
  },
];

let trackIndex = 0;
let isPlaying = false;

function initMediaPlayer() {
  const player = document.getElementById('mediaPlayer');
  const audio = document.getElementById('mpAudio');
  const playBtn = document.getElementById('mpPlay');
  const prevBtn = document.getElementById('mpPrev');
  const nextBtn = document.getElementById('mpNext');
  const collapseBtn = document.getElementById('mpCollapse');
  const closeBtn = document.getElementById('mpClose');
  const volume = document.getElementById('mpVolume');
  if (!player || !playBtn || !audio) return;

  if (isMobileLayout()) {
    player.classList.add('is-collapsed');
    if (collapseBtn) {
      collapseBtn.textContent = '+';
      collapseBtn.setAttribute('aria-expanded', 'false');
    }
  }

  const formatTime = (seconds) => {
    if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const updatePlayerTime = () => {
    const timeEl = document.getElementById('mpTime');
    const progress = document.getElementById('mpProgress');
    if (timeEl) timeEl.textContent = formatTime(audio.currentTime);
    if (progress) {
      const duration = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
      progress.style.width = duration ? `${Math.min(100, (audio.currentTime / duration) * 100)}%` : '0%';
    }
  };

  const syncPlayButton = () => {
    player.classList.toggle('is-playing', isPlaying);
    playBtn.textContent = isPlaying ? '❚❚' : '▶';
    playBtn.setAttribute('aria-label', isPlaying ? 'Pause' : 'Play');
  };

  const setLoading = (loading) => {
    player.classList.toggle('is-loading', loading);
    const mode = document.getElementById('mpMode');
    if (mode) mode.textContent = loading ? 'LOADING…' : playerTracks[trackIndex].mode;
  };

  const renderTrack = () => {
    const track = playerTracks[trackIndex];
    const titleEl = document.getElementById('mpTrack');
    if (titleEl) titleEl.textContent = track.title;
    const mode = document.getElementById('mpMode');
    if (mode) mode.textContent = track.mode;
    updatePlayerTime();
  };

  const resetAudio = () => {
    audio.pause();
    audio.removeAttribute('src');
    audio.dataset.track = '';
    audio.load();
    updatePlayerTime();
  };

  const playCurrent = async () => {
    const track = playerTracks[trackIndex];
    if (audio.dataset.track !== String(trackIndex) || !audio.getAttribute('src')) {
      audio.src = track.src;
      audio.dataset.track = String(trackIndex);
      audio.load();
    }

    if (audio.readyState < 3) {
      setLoading(true);
      showToast('Loading music. Press play once and wait a moment.');
    }

    try {
      await audio.play();
    } catch {
      isPlaying = false;
      setLoading(false);
      syncPlayButton();
      showToast(`Music is not in the repo yet. Add ${track.src.replace('./', '')}.`);
    }
  };

  const changeTrack = (direction) => {
    const keepPlaying = isPlaying;
    trackIndex = (trackIndex + direction + playerTracks.length) % playerTracks.length;
    resetAudio();
    renderTrack();
    if (keepPlaying) playCurrent();
  };

  playBtn.addEventListener('click', () => {
    if (isPlaying) audio.pause();
    else playCurrent();
  });

  prevBtn?.addEventListener('click', () => changeTrack(-1));
  nextBtn?.addEventListener('click', () => changeTrack(1));

  audio.addEventListener('play', () => {
    isPlaying = true;
    syncPlayButton();
  });

  audio.addEventListener('playing', () => setLoading(false));
  audio.addEventListener('canplay', () => setLoading(false));
  audio.addEventListener('waiting', () => setLoading(true));

  audio.addEventListener('pause', () => {
    isPlaying = false;
    setLoading(false);
    syncPlayButton();
  });

  audio.addEventListener('timeupdate', updatePlayerTime);
  audio.addEventListener('loadedmetadata', updatePlayerTime);
  audio.addEventListener('ended', () => changeTrack(1));
  audio.addEventListener('error', () => {
    if (!audio.getAttribute('src')) return;
    isPlaying = false;
    setLoading(false);
    syncPlayButton();
    showToast(`Cannot play ${playerTracks[trackIndex].title}. Check the file in assets/music/.`);
  });

  collapseBtn?.addEventListener('click', () => {
    const collapsed = player.classList.toggle('is-collapsed');
    collapseBtn.textContent = collapsed ? '+' : '–';
    collapseBtn.setAttribute('aria-expanded', String(!collapsed));
  });

  closeBtn?.addEventListener('click', () => {
    audio.pause();
    player.classList.add('is-hidden');
    showToast('Media player hidden. Open it from the desktop or taskbar.');
  });

  volume?.addEventListener('input', () => {
    audio.volume = Number(volume.value) / 100;
  });

  audio.volume = Number(volume?.value || 70) / 100;
  audio.src = playerTracks[0].src;
  audio.dataset.track = '0';
  audio.load();
  renderTrack();
  syncPlayButton();
}

/* ==========================================================================
   DESKTOP CHROME
   ========================================================================== */

function buildDesktopIcons() {
  const container = document.getElementById('desktopIcons');
  if (!container) return;

  container.innerHTML = DESKTOP_ITEM_LIST.map((item) => {
    const actionAttr = item.open ? `data-open="${escapeHtml(item.open)}"` : `data-action="${escapeHtml(item.action)}"`;
    return `
      <button type="button" class="desktop-icon" ${actionAttr} title="${escapeHtml(item.label)}">
        <span class="desktop-icon__graphic">${iconSvg(item.icon)}</span>
        <span class="desktop-icon__label">${escapeHtml(item.label)}</span>
      </button>
    `;
  }).join('');
}

function buildQuickLaunch() {
  const container = document.getElementById('quickLaunch');
  if (!container) return;

  container.innerHTML = QUICK_LAUNCH_ITEMS.map((item) => {
    const actionAttr = item.open ? `data-open="${escapeHtml(item.open)}"` : `data-action="${escapeHtml(item.action)}"`;
    return `
      <button type="button" class="quick-btn" ${actionAttr} title="${escapeHtml(item.label)}" aria-label="${escapeHtml(item.label)}">
        ${iconSvg(item.icon)}
      </button>
    `;
  }).join('');
}

function startItem(item) {
  const attr = item.open ? `data-open="${escapeHtml(item.open)}"` : `data-action="${escapeHtml(item.action)}"`;
  return `
    <button type="button" class="start-menu__item" ${attr}>
      ${iconSvg(item.icon)}
      <span>${escapeHtml(item.label)}</span>
      ${item.note ? `<small>${escapeHtml(item.note)}</small>` : ''}
    </button>
  `;
}

function buildStartMenu() {
  const menu = document.getElementById('startMenu');
  if (!menu) return;
  const p = appState.profile;

  const programs = [
    { label: 'Welcome', icon: 'home', open: 'welcome', note: '.exe' },
    { label: 'My Portfolio', icon: 'folder', open: 'portfolio', note: `${appState.projects.length} works` },
    { label: 'My Computer', icon: 'computer', open: 'about', note: 'about me' },
    { label: 'MSN Contact', icon: 'contact', open: 'contact', note: 'chat' },
    { label: 'Sticker Pad', icon: 'paint', open: 'stickers', note: 'fun' },
    { label: 'Studio Admin', icon: 'lock', open: 'admin', note: 'private' },
    { label: 'Recycle Bin', icon: 'bin', open: 'recycle', note: '4 items' },
  ];

  const utilities = [
    { label: 'Media Player', icon: 'music', action: 'toggle-media', note: 'Y2K' },
    { label: 'About This Desktop', icon: 'info', action: 'about-os', note: 'v1.0' },
  ];

  menu.innerHTML = `
    <div class="start-menu__banner">
      <div class="start-menu__avatar">${escapeHtml(p.brandMark || 'K')}</div>
      <div class="start-menu__banner-text">
        <strong>DKV OS</strong>
        <small>PORTFOLIO EDITION · FRUTIGER AERO</small>
      </div>
    </div>
    <div class="start-menu__body">
      ${programs.map(startItem).join('')}
      <div class="start-menu__sep"></div>
      ${utilities.map(startItem).join('')}
    </div>
    <div class="start-menu__footer">
      <span>${escapeHtml(p.name || 'Kevin Cahya Aryaputra')}</span>
      <span>DKV OS v1.0</span>
    </div>
  `;
}

function toggleStartMenu() {
  const menu = document.getElementById('startMenu');
  const startButton = document.getElementById('startButton');
  if (!menu || !startButton) return;

  const willOpen = menu.hidden;
  menu.hidden = !willOpen;
  startButton.setAttribute('aria-expanded', String(willOpen));
  startButton.classList.toggle('is-open', willOpen);
  if (willOpen) closeAllMenus();
}

function closeStartMenu() {
  const menu = document.getElementById('startMenu');
  const startButton = document.getElementById('startButton');
  if (menu) menu.hidden = true;
  if (startButton) {
    startButton.setAttribute('aria-expanded', 'false');
    startButton.classList.remove('is-open');
  }
}

function updateClock() {
  const timeEl = document.getElementById('clockTime');
  const dateEl = document.getElementById('clockDate');
  if (!timeEl || !dateEl) return;

  const now = new Date();
  timeEl.textContent = now.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  dateEl.textContent = now.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: '2-digit',
  });
}

/* ==========================================================================
   EVENT DELEGATION
   ========================================================================== */

function initEvents() {
  document.addEventListener('click', (event) => {
    const startButton = event.target.closest('#startButton');
    if (startButton) {
      event.stopPropagation();
      toggleStartMenu();
      return;
    }

    const openTrigger = event.target.closest('[data-open]');
    if (openTrigger) {
      openWindow(openTrigger.dataset.open);
      closeStartMenu();
      return;
    }

    const actionTrigger = event.target.closest('[data-action]');
    if (actionTrigger) {
      runAction(actionTrigger.dataset.action);
      closeStartMenu();
      return;
    }

    const carouselBtn = event.target.closest('[data-carousel]');
    if (carouselBtn) {
      scrollPortfolio(carouselBtn.dataset.carousel === 'next' ? 1 : -1);
      return;
    }

    const projectCard = event.target.closest('[data-project-id]');
    if (projectCard) {
      openProject(projectCard.dataset.projectId);
      return;
    }

    const topicChip = event.target.closest('.topic-chip');
    if (topicChip) {
      selectedTopic = topicChip.dataset.topic || CONTACT_TOPICS[0];
      syncContactLinks();
      return;
    }

    const stickerStage = event.target.closest('#stickerStage');
    if (stickerStage) {
      addSticker(stickerStage, event);
      return;
    }

    if (!event.target.closest('.start-menu')) closeStartMenu();
    closeAllMenus();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeStartMenu();
      closeAllMenus();
    }
  });

  windowLayer.addEventListener(
    'scroll',
    (event) => {
      if (event.target instanceof HTMLElement && event.target.id === 'portfolioScroll') {
        updatePortfolioIndex(event.target);
      }
    },
    true,
  );

  window.addEventListener('resize', () => {
    windows.forEach((record) => {
      if (record.state !== 'open' || isMobileLayout() || record.el.classList.contains('is-maximized')) return;
      const width = record.el.offsetWidth;
      const height = record.el.offsetHeight;
      const left = Number.parseFloat(record.el.style.left) || 0;
      const top = Number.parseFloat(record.el.style.top) || 0;
      const clampedLeft = Math.max(8, Math.min(left, window.innerWidth - width - 8));
      const clampedTop = Math.max(8, Math.min(top, window.innerHeight - TASKBAR_HEIGHT - height - 8));
      record.el.style.left = `${clampedLeft}px`;
      record.el.style.top = `${clampedTop}px`;
    });
  });
}

/* ==========================================================================
   BOOT
   ========================================================================== */

function refreshContentWindows() {
  const welcome = windows.get('welcome');
  if (welcome) welcome.el.querySelector('.window-body').innerHTML = renderWelcome();

  const portfolio = windows.get('portfolio');
  if (portfolio) portfolio.el.querySelector('.window-body').innerHTML = renderPortfolio();

  const about = windows.get('about');
  if (about) {
    about.el.querySelector('.window-body').innerHTML = renderAbout();
    tickLiveAge();
  }

  const contact = windows.get('contact');
  if (contact) {
    contact.el.querySelector('.window-body').innerHTML = renderContact();
    syncContactLinks();
  }

  buildStartMenu();
}

async function boot() {
  const fallback = new Promise((resolve) => {
    setTimeout(() => resolve(structuredClone(DEFAULT_STATE)), 1500);
  });

  const savedState = loadPortfolioState(DEFAULT_STATE);
  try {
    appState = await Promise.race([savedState, fallback]);
  } catch {
    appState = structuredClone(DEFAULT_STATE);
  }

  savedState
    .then((state) => {
      if (state && state !== appState) {
        appState = state;
        refreshContentWindows();
      }
    })
    .catch(() => {});

  buildDesktopIcons();
  buildQuickLaunch();
  buildStartMenu();
  initEvents();
  initMediaPlayer();

  RetroWindow('welcome', APP_CONFIG.welcome, renderWelcome());
  RetroWindow('portfolio', APP_CONFIG.portfolio, renderPortfolio());
  RetroWindow('about', APP_CONFIG.about, renderAbout());
  RetroWindow('contact', APP_CONFIG.contact, renderContact());
  RetroWindow('stickers', APP_CONFIG.stickers, renderStickers());
  RetroWindow('admin', APP_CONFIG.admin, renderAdmin());
  RetroWindow('recycle', APP_CONFIG.recycle, renderRecycle());

  openWindow('welcome');

  tickLiveAge();
  setInterval(tickLiveAge, 1000);
  updateClock();
  setInterval(updateClock, 1000);

  subscribeToPortfolioState(async () => {
    appState = await loadPortfolioState(DEFAULT_STATE);
    refreshContentWindows();
  });
}

document.addEventListener('DOMContentLoaded', boot);
