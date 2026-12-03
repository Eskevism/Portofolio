import {
  PORTFOLIO_PROFILE,
  FEATURED_PROJECTS,
  BENTO_SWATCHES,
  CORE_SKILLS,
} from './data.js';
import { loadPortfolioState } from './storage.js';
import {
  showToast,
  escapeHtml,
  initThemeSwitch,
  hydrateShellChrome,
  initMobileNav,
  initCustomCursor,
  initScrollReveal,
  createBlogModal,
} from './shared.js';

const DEFAULT_STATE = {
  profile: PORTFOLIO_PROFILE,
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
   0. HYDRATE PROFILE & BENTO
   ========================================================================== */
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

  const statsContainer = document.getElementById('aboutStats');
  if (statsContainer) {
    const birthDate = p.birthDate || '2005-07-29';
    const liveAgeBox = `
      <div class="stat-box">
        <span class="stat-box__num" id="liveAgeYears">-- y.o.</span>
        <span class="stat-box__label">Born Jul 29, 2005</span>
        <span class="stat-box__sub" id="liveAgeTicker">--d --h --m --s</span>
      </div>
    `;

    const extraStatsHtml = p.stats
      .slice(0, 2)
      .map(
        (stat) => `
          <div class="stat-box">
            <span class="stat-box__num">${escapeHtml(stat.number)}</span>
            <span class="stat-box__label">${escapeHtml(stat.label)}</span>
          </div>
        `,
      )
      .join('');

    statsContainer.innerHTML = liveAgeBox + extraStatsHtml;
    startLiveAgeTicker(birthDate);
  }

  const socialRow = document.getElementById('socialRow');
  if (socialRow) {
    socialRow.innerHTML = p.socials
      .map(
        (social) => `
          <a
            href="${escapeHtml(social.url)}"
            target="_blank"
            rel="noopener noreferrer"
            class="social-link"
          >
            ${escapeHtml(social.label)} ↗
          </a>
        `,
      )
      .join('');
  }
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
      const depth = Number(sticker.dataset.depth || 16);
      sticker.style.transform = `translate(${nx * depth}px, ${ny * depth}px)`;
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
      { accent: '#ff5a36', title: 'DKV Studio Play', sub: 'Design · Photo · Video · Motion' },
      { accent: '#2a4dff', title: 'Grid & Rhythm', sub: 'Graphic Design & Editorial Craft' },
      { accent: '#ff6b9d', title: 'Frame by Frame', sub: 'Motion Graphics & Video Cuts' },
      { accent: '#0f9d58', title: 'Light & Lens', sub: 'Photography & Visual Storytelling' },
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
      card.querySelector('.hero-card-3d__title').textContent = next.title;
      card.querySelector('.hero-card-3d__sub').textContent = next.sub;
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
   3. CUSTOM BENTO GRID MICRO-INTERACTIONS
   ========================================================================== */
function initBentoGrid() {
  const typoWord = document.getElementById('typoWord');
  const typoSlider = document.getElementById('typoSpacingSlider');
  const cycleWordBtn = document.getElementById('cycleWordBtn');
  const words = ['MOTION!', 'DESIGN', 'PHOTO', 'FRAME', 'RHYTHM'];
  let wordIdx = 0;

  if (typoWord && typoSlider) {
    typoSlider.addEventListener('input', (e) => {
      const val = Number(e.target.value);
      typoWord.style.letterSpacing = `${val}px`;
      typoWord.style.transform = `skewX(${-val * 0.65}deg)`;
    });
  }

  if (typoWord && cycleWordBtn) {
    cycleWordBtn.addEventListener('click', () => {
      wordIdx = (wordIdx + 1) % words.length;
      typoWord.textContent = words[wordIdx];
    });
  }

  const swatchRow = document.getElementById('swatchRow');
  const swatchActiveText = document.getElementById('swatchActiveText');
  if (swatchRow) {
    let savedAccent = null;
    try {
      savedAccent = localStorage.getItem('dkv_active_accent');
    } catch {
      // Ignore
    }

    const activeIdx = Math.max(
      0,
      BENTO_SWATCHES.findIndex((s) => s.color.toLowerCase() === (savedAccent || '').toLowerCase()),
    );

    if (swatchActiveText && BENTO_SWATCHES[activeIdx]) {
      const s = BENTO_SWATCHES[activeIdx];
      swatchActiveText.textContent = `${s.name} · ${s.color.toUpperCase()}`;
    }

    swatchRow.innerHTML = BENTO_SWATCHES.map(
      (swatch, idx) => `
        <button
          type="button"
          class="swatch-btn ${idx === activeIdx ? 'is-active' : ''}"
          style="background-color: ${swatch.color};"
          data-color="${swatch.color}"
          data-name="${swatch.name}"
          aria-label="Select mood color ${swatch.name} (${swatch.color})"
          title="${swatch.name} (${swatch.color})"
        ></button>
      `,
    ).join('');

    swatchRow.querySelectorAll('.swatch-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        swatchRow.querySelectorAll('.swatch-btn').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        const hex = btn.dataset.color;
        document.documentElement.style.setProperty('--active-accent', hex);
        try {
          localStorage.setItem('dkv_active_accent', hex);
        } catch {
          // Ignore
        }
        if (swatchActiveText) {
          swatchActiveText.textContent = `${btn.dataset.name} · ${hex.toUpperCase()}`;
        }
        if (navigator.clipboard) {
          navigator.clipboard.writeText(hex).catch(() => {});
        }
        showToast(`${btn.dataset.name} applied · ${hex.toUpperCase()} copied!`);
      });
    });
  }

  const stampPad = document.getElementById('stampPad');
  const stamps = ['✦', '★', '☺', '✿', '⚡', '◈', '✸'];
  const stampColors = ['#ff5a36', '#2a4dff', '#ff6b9d', '#0f9d58', '#7c3aed'];

  if (stampPad) {
    stampPad.addEventListener('click', (e) => {
      const rect = stampPad.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const stamp = document.createElement('span');
      stamp.className = 'stamp-item';
      stamp.textContent = stamps[Math.floor(Math.random() * stamps.length)];
      stamp.style.left = `${x}px`;
      stamp.style.top = `${y}px`;
      stamp.style.color = stampColors[Math.floor(Math.random() * stampColors.length)];
      stamp.style.setProperty('--rot', `${Math.round(Math.random() * 44 - 22)}deg`);

      const existingStamps = stampPad.querySelectorAll('.stamp-item');
      if (existingStamps.length >= 18) existingStamps[0].remove();
      stampPad.appendChild(stamp);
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
  let selectedTopic = 'Motion Graphics';

  function updateContactLinks() {
    const p = appState.profile;
    const subject = encodeURIComponent(`DKV Project Inquiry — ${selectedTopic}`);
    const body = encodeURIComponent(
      `Hi ${p.name},\n\nI'd love to collaborate with you on a ${selectedTopic} project.`,
    );
    if (emailBtn) {
      emailBtn.href = `mailto:${p.email}?subject=${subject}&body=${body}`;
    }

    const waText = encodeURIComponent(
      `Hi ${p.name}! I'd love to discuss a ${selectedTopic} project with you.`,
    );
    if (whatsappBtn) {
      whatsappBtn.href = `https://wa.me/${p.whatsappNumber}?text=${waText}`;
    }
  }

  topicChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      topicChips.forEach((c) => c.classList.remove('is-selected'));
      chip.classList.add('is-selected');
      selectedTopic = chip.dataset.topic || 'DKV Project';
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
