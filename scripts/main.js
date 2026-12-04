import {
  PORTFOLIO_PROFILE,
  SKILLS_TOOLS,
  FEATURED_PROJECTS,
  CORE_SKILLS,
} from './data.js';
import { loadPortfolioState } from './storage.js';
import {
  showToast,
  escapeHtml,
  normalizeExternalUrl,
  renderSkillToolIcon,
  SOCIAL_PLATFORMS,
  initThemeSwitch,
  hydrateShellChrome,
  initMobileNav,
  initCustomCursor,
  initScrollReveal,
  createBlogModal,
} from './shared.js';

const DEFAULT_STATE = {
  profile: PORTFOLIO_PROFILE,
  skillsTools: SKILLS_TOOLS,
  projects: FEATURED_PROJECTS,
  bento: {
    posterImage: './assets/experiments/exp-poster.svg',
    squareImage: './assets/experiments/exp-square.svg',
    skills: CORE_SKILLS,
  },
};

let appState = structuredClone(DEFAULT_STATE);
let ageTimer = null;

function getHighlightedProjects() {
  const highlighted = appState.projects.filter((p) => p.featured !== false);
  return highlighted.length > 0 ? highlighted : appState.projects;
}

/* ==========================================================================
   LIVE AGE COUNTER (Automatically updates every second & every birthday)
   ========================================================================== */
function computeLiveAge(birthDateStr = '2005-07-29') {
  const [y, m, d] = birthDateStr.split('-').map(Number);
  const now = new Date();
  let years = now.getFullYear() - y;

  let lastBirthday = new Date(now.getFullYear(), m - 1, d, 0, 0, 0);
  if (now < lastBirthday) {
    years -= 1;
    lastBirthday = new Date(now.getFullYear() - 1, m - 1, d, 0, 0, 0);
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

function startLiveAgeTicker(birthDateStr) {
  clearInterval(ageTimer);
  const update = () => {
    const numEl = document.getElementById('liveAgeYears');
    const subEl = document.getElementById('liveAgeTicker');
    if (!numEl || !subEl) return;
    const { years, detail } = computeLiveAge(birthDateStr);
    numEl.textContent = `${years} y.o.`;
    subEl.textContent = detail;
  };
  update();
  ageTimer = setInterval(update, 1000);
}

/* ==========================================================================
   0. HYDRATE PROFILE, SKILLS & TOOLS, SOCIALS & BENTO
   ========================================================================== */
function renderSkillsAndTools() {
  const grid = document.getElementById('skillsToolsGrid');
  const countEl = document.getElementById('skillsToolsCount');
  const items = Array.isArray(appState.skillsTools) ? appState.skillsTools : [];

  if (countEl) {
    countEl.textContent = `${items.length} ${items.length === 1 ? 'Item' : 'Items'}`;
  }

  if (!grid) return;

  if (items.length === 0) {
    grid.innerHTML = `
      <div class="skills-tools-empty">
        No skills or tools added yet.
      </div>
    `;
    return;
  }

  grid.innerHTML = items
    .map(
      (item) => `
        <article class="skill-tool-card">
          <div class="skill-tool-card__icon">${renderSkillToolIcon(item)}</div>
          <span class="skill-tool-card__name">${escapeHtml(item.name || 'Untitled Skill')}</span>
        </article>
      `,
    )
    .join('');
}

function renderAboutSocialLinks(profile) {
  const wrapper = document.getElementById('aboutSocials');
  const socialRow = document.getElementById('socialRow');
  if (!socialRow) return;

  const linkMap = profile.socialLinks || {};
  const activePlatforms = SOCIAL_PLATFORMS.map((platform) => ({
    ...platform,
    url: normalizeExternalUrl(linkMap[platform.key] || ''),
  })).filter((platform) => Boolean(platform.url));

  if (activePlatforms.length === 0) {
    socialRow.innerHTML = '';
    if (wrapper) wrapper.hidden = true;
    return;
  }

  if (wrapper) wrapper.hidden = false;
  socialRow.innerHTML = activePlatforms
    .map(
      (platform) => `
        <a
          href="${escapeHtml(platform.url)}"
          target="_blank"
          rel="noopener noreferrer"
          class="social-link"
          aria-label="${escapeHtml(platform.label)}"
          data-cursor="${escapeHtml(platform.label)}"
        >
          ${platform.svg}
          <span>${escapeHtml(platform.label)}</span>
        </a>
      `,
    )
    .join('');
}

function hydrateProfileAndBento() {
  const p = appState.profile;
  hydrateShellChrome(p);

  document.getElementById('heroRolePill').textContent = p.role;
  document.getElementById('heroLocation').textContent = `📍 ${p.location}`;
  document.getElementById('heroPrefix').textContent = p.heroHeadlinePrefix;
  document.getElementById('heroHighlight').textContent = p.heroHeadlineHighlight;
  document.getElementById('heroSuffix').textContent = p.heroHeadlineSuffix;
  document.getElementById('heroDesc').textContent = p.heroDescription;
  document.getElementById('aboutBioText').textContent = p.aboutBio;
  document.getElementById('portraitLocationBadge').textContent = `✦ Based in ${p.location.split(',')[0]}`;

  const allWorksCountBtn = document.getElementById('allWorksCountBtn');
  if (allWorksCountBtn) {
    allWorksCountBtn.textContent = `All Works (${appState.projects.length}) →`;
  }

  const portraitImg = document.getElementById('portraitImg');
  if (portraitImg) {
    portraitImg.src = p.portrait.src;
    portraitImg.alt = p.portrait.alt || `Portrait of ${p.name}`;
  }

  const bentoPosterImg = document.getElementById('bentoPosterImg');
  if (bentoPosterImg) bentoPosterImg.src = appState.bento.posterImage;

  const bentoSquareImg = document.getElementById('bentoSquareImg');
  if (bentoSquareImg) bentoSquareImg.src = appState.bento.squareImage;

  const skillCloud = document.getElementById('skillCloud');
  if (skillCloud) {
    skillCloud.innerHTML = appState.bento.skills
      .map((skill) => `<span class="skill-pill">${escapeHtml(skill)}</span>`)
      .join('');
  }

  startLiveAgeTicker(p.birthDate || '2005-07-29');
  renderSkillsAndTools();
  renderAboutSocialLinks(p);
}

/* ==========================================================================
   1. HERO CURSOR-REACTIVE STAGE
   ========================================================================== */
function initHeroStage() {
  const stage = document.getElementById('heroStage');
  const card = document.getElementById('heroCard3d');
  const coords = document.getElementById('heroCoords');
  const pupils = document.querySelectorAll('.mascot-pupil');
  const stickers = document.querySelectorAll('.sticker');
  const shuffleBtn = document.getElementById('shuffleStageBtn');
  if (!stage || !card) return;

  stage.addEventListener('mousemove', (e) => {
    const rect = stage.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    if (coords) {
      const px = Math.round((nx + 0.5) * 100);
      const py = Math.round((ny + 0.5) * 100);
      coords.textContent = `X: ${String(px).padStart(2, '0')} · Y: ${String(py).padStart(2, '0')}`;
    }

    card.style.transform = `rotateY(${nx * 18}deg) rotateX(${-ny * 16}deg) translateZ(8px)`;
    pupils.forEach((pupil) => {
      pupil.style.transform = `translate(${nx * 16}px, ${ny * 16}px)`;
    });
    stickers.forEach((sticker) => {
      const depth = Number(sticker.dataset.depth || 10);
      const rot = sticker.dataset.rot || '0';
      sticker.style.transform = `translate(${nx * depth}px, ${ny * depth}px) rotate(${rot}deg)`;
    });
  });

  stage.addEventListener('mouseleave', () => {
    card.style.transform = 'rotateY(0deg) rotateX(0deg)';
    pupils.forEach((p) => {
      p.style.transform = 'translate(0, 0)';
    });
    stickers.forEach((s) => {
      s.style.transform = '';
    });
  });

  if (shuffleBtn) {
    const vibes = [
      { accent: '#ff5a36', title: 'Vermilion Pop' },
      { accent: '#2a4dff', title: 'Electric Cobalt' },
      { accent: '#ff6b9d', title: 'Bubblegum Ink' },
      { accent: '#0f9d58', title: 'Botanical Mint' },
    ];
    let vibeIndex = 0;

    shuffleBtn.addEventListener('click', () => {
      vibeIndex = (vibeIndex + 1) % vibes.length;
      const next = vibes[vibeIndex];
      document.documentElement.style.setProperty('--active-accent', next.accent);
      try {
        localStorage.setItem('dkv_active_accent', next.accent);
      } catch {
        // Ignore storage errors
      }
      showToast(`Vibe switched to ${next.title}`);
    });
  }
}

/* ==========================================================================
   2. FEATURED WORKS HIGHLIGHT CAROUSEL
   ========================================================================== */
function createCarousel(blogModal) {
  const viewport = document.getElementById('carouselViewport');
  const track = document.getElementById('carouselTrack');
  const dotsContainer = document.getElementById('carouselDots');
  const counterEl = document.getElementById('carouselCounter');
  const prevBtn = document.getElementById('prevSlideBtn');
  const nextBtn = document.getElementById('nextSlideBtn');

  let currentIndex = 0;
  let isDragging = false;
  let startX = 0;
  let currentDragOffset = 0;
  let didDragMove = false;

  function getVisibleCount() {
    return window.innerWidth <= 820 ? 1 : 2;
  }

  function getMaxIndex() {
    return Math.max(0, getHighlightedProjects().length - getVisibleCount());
  }

  function getStepWidth() {
    const firstCard = track.querySelector('.project-card');
    if (!firstCard) return 0;
    const gap = parseFloat(getComputedStyle(track).gap || '24');
    return firstCard.getBoundingClientRect().width + gap;
  }

  function buildDots() {
    const totalPositions = getMaxIndex() + 1;
    dotsContainer.innerHTML = Array.from({ length: totalPositions })
      .map(
        (_, i) => `
          <button
            type="button"
            class="carousel-dot ${i === currentIndex ? 'is-active' : ''}"
            data-slide-to="${i}"
            aria-label="Go to slide ${i + 1}"
          ></button>
        `,
      )
      .join('');

    dotsContainer.querySelectorAll('.carousel-dot').forEach((dot) => {
      dot.addEventListener('click', () => {
        goToSlide(Number(dot.dataset.slideTo));
      });
    });
  }

  function updateCarouselUI() {
    const maxIndex = getMaxIndex();
    currentIndex = Math.max(0, Math.min(currentIndex, maxIndex));

    const offset = -currentIndex * getStepWidth();
    track.style.transform = `translate3d(${offset}px, 0, 0)`;

    counterEl.textContent = `${String(currentIndex + 1).padStart(2, '0')} / ${String(
      maxIndex + 1,
    ).padStart(2, '0')}`;

    prevBtn.disabled = currentIndex === 0;
    nextBtn.disabled = currentIndex >= maxIndex;

    dotsContainer.querySelectorAll('.carousel-dot').forEach((dot, i) => {
      dot.classList.toggle('is-active', i === currentIndex);
    });
  }

  function goToSlide(index) {
    currentIndex = index;
    updateCarouselUI();
  }

  function renderCarouselCards() {
    const highlighted = getHighlightedProjects();
    track.innerHTML = highlighted
      .map(
        (project, idx) => `
          <article
            class="project-card"
            data-highlight-index="${idx}"
            tabindex="0"
            role="button"
            aria-label="Read case study for ${escapeHtml(project.title)}"
          >
            <div class="project-card__media">
              <img src="${escapeHtml(project.cover)}" alt="Preview of ${escapeHtml(project.title)}" loading="lazy" />
              <span class="project-card__year">${escapeHtml(project.year)}</span>
            </div>
            <div class="project-card__body">
              <div class="project-card__meta">
                <span class="project-card__category">${escapeHtml(project.category)}</span>
              </div>
              <h3 class="project-card__title">${escapeHtml(project.title)}</h3>
              <p class="project-card__summary">${escapeHtml(project.summary)}</p>
              <span class="project-card__cta">Read Story &amp; Gallery →</span>
            </div>
          </article>
        `,
      )
      .join('');

    track.querySelectorAll('.project-card').forEach((card) => {
      const idx = Number(card.dataset.highlightIndex);
      const openHandler = () => {
        if (didDragMove) return;
        const project = highlighted[idx];
        if (project) blogModal.openProject(project, card);
      };

      card.addEventListener('click', openHandler);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openHandler();
        }
      });
    });

    buildDots();
    updateCarouselUI();
  }

  prevBtn.addEventListener('click', () => goToSlide(currentIndex - 1));
  nextBtn.addEventListener('click', () => goToSlide(currentIndex + 1));

  viewport.addEventListener('pointerdown', (e) => {
    isDragging = true;
    didDragMove = false;
    startX = e.clientX;
    currentDragOffset = 0;
    viewport.classList.add('is-dragging');
    track.classList.add('is-dragging');
  });

  window.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const deltaX = e.clientX - startX;
    if (Math.abs(deltaX) > 6) didDragMove = true;
    currentDragOffset = deltaX;
    const baseOffset = -currentIndex * getStepWidth();
    track.style.transform = `translate3d(${baseOffset + deltaX}px, 0, 0)`;
  });

  function finishDrag() {
    if (!isDragging) return;
    isDragging = false;
    viewport.classList.remove('is-dragging');
    track.classList.remove('is-dragging');

    const threshold = 65;
    if (currentDragOffset < -threshold) {
      goToSlide(currentIndex + 1);
    } else if (currentDragOffset > threshold) {
      goToSlide(currentIndex - 1);
    } else {
      updateCarouselUI();
    }
  }

  window.addEventListener('pointerup', finishDrag);
  window.addEventListener('pointercancel', finishDrag);
  window.addEventListener('resize', () => {
    buildDots();
    updateCarouselUI();
  });

  renderCarouselCards();
  return { refresh: renderCarouselCards };
}

/* ==========================================================================
   3. PLAYGROUND STICKER CANVAS INTERACTION
   ========================================================================== */
function initBentoGrid() {
  const stampPad = document.getElementById('stampPad');
  const stampHint = document.getElementById('stampPadHint');
  const clearStampsBtn = document.getElementById('clearStampsBtn');
  const stamps = ['✦', '★', '☺', '✿', '⚡', '◈', '✸'];
  const stampColors = ['#ff5a36', '#2a4dff', '#ff6b9d', '#0f9d58', '#7c3aed'];

  if (stampPad) {
    stampPad.addEventListener('click', (e) => {
      const rect = stampPad.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (stampHint) stampHint.hidden = true;

      const stamp = document.createElement('span');
      stamp.className = 'stamp-item';
      stamp.textContent = stamps[Math.floor(Math.random() * stamps.length)];
      stamp.style.left = `${x}px`;
      stamp.style.top = `${y}px`;
      stamp.style.color = stampColors[Math.floor(Math.random() * stampColors.length)];
      stamp.style.setProperty('--rot', `${Math.round(Math.random() * 44 - 22)}deg`);

      const existingStamps = stampPad.querySelectorAll('.stamp-item');
      if (existingStamps.length >= 40) existingStamps[0].remove();
      stampPad.appendChild(stamp);
    });
  }

  if (clearStampsBtn && stampPad) {
    clearStampsBtn.addEventListener('click', () => {
      stampPad.querySelectorAll('.stamp-item').forEach((el) => el.remove());
      if (stampHint) stampHint.hidden = false;
      showToast('Sticker canvas cleared!');
    });
  }
}

/* ==========================================================================
   4. INTERACTIVE CONTACT
   ========================================================================== */
function initContactSection() {
  const topicChips = document.querySelectorAll('.topic-chip');
  const emailBtn = document.getElementById('emailBtn');
  const whatsappBtn = document.getElementById('whatsappBtn');
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  let selectedTopic = 'Brand & Visual Identity';

  function updateContactLinks() {
    const p = appState.profile;
    const subject = encodeURIComponent(`Project Inquiry — ${selectedTopic}`);
    const body = encodeURIComponent(
      `Hi ${p.name},\n\nI'd love to chat with you about ${selectedTopic}.`,
    );
    if (emailBtn) {
      emailBtn.href = `mailto:${p.email}?subject=${subject}&body=${body}`;
    }

    const waText = encodeURIComponent(
      `Hi ${p.name}! I'd love to chat about ${selectedTopic}.`,
    );
    if (whatsappBtn) {
      whatsappBtn.href = `https://wa.me/${p.whatsappNumber}?text=${waText}`;
    }
  }

  topicChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      topicChips.forEach((c) => c.classList.remove('is-selected'));
      chip.classList.add('is-selected');
      selectedTopic = chip.dataset.topic || 'General Collaboration';
      updateContactLinks();
    });
  });

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(appState.profile.email);
        showToast(`Email ${appState.profile.email} copied!`);
      } catch {
        showToast(`Email: ${appState.profile.email}`);
      }
    });
  }

  updateContactLinks();
}

/* ==========================================================================
   BOOT APPLICATION
   ========================================================================== */
document.addEventListener('DOMContentLoaded', async () => {
  initThemeSwitch();
  appState = await loadPortfolioState(DEFAULT_STATE);

  hydrateProfileAndBento();
  initMobileNav();
  initCustomCursor();
  initHeroStage();
  initBentoGrid();
  initContactSection();
  initScrollReveal();

  const blogModal = createBlogModal();
  createCarousel(blogModal);
});