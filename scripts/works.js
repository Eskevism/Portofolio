import {
  PORTFOLIO_PROFILE,
  FEATURED_PROJECTS,
  CORE_SKILLS,
} from './data.js';
import { loadPortfolioState } from './storage.js';
import {
  escapeHtml,
  hydrateShellChrome,
  initMobileNav,
  initCustomCursor,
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
let activeCategory = 'Semua';
let searchQuery = '';

function renderArchivePage(blogModal) {
  hydrateShellChrome(appState.profile);

  const countBadge = document.getElementById('archiveTotalCount');
  if (countBadge) {
    countBadge.textContent = `${appState.projects.length} Karya & Cerita`;
  }

  const filterRow = document.getElementById('archiveFilterPills');
  const categories = ['Semua', ...new Set(appState.projects.map((p) => p.category).filter(Boolean))];
  if (!categories.includes(activeCategory)) activeCategory = 'Semua';

  if (filterRow) {
    filterRow.innerHTML = categories
      .map(
        (cat) => `
          <button
            type="button"
            class="filter-pill ${cat === activeCategory ? 'is-active' : ''}"
            data-filter-cat="${escapeHtml(cat)}"
          >
            ${escapeHtml(cat)}
          </button>
        `,
      )
      .join('');

    filterRow.querySelectorAll('.filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.dataset.filterCat;
        renderArchivePage(blogModal);
      });
    });
  }

  const grid = document.getElementById('worksArchiveGrid');
  if (!grid) return;

  const q = searchQuery.trim().toLowerCase();
  const filtered = appState.projects.filter((p) => {
    const matchCategory = activeCategory === 'Semua' || p.category === activeCategory;
    if (!matchCategory) return false;
    if (!q) return true;
    const haystack = `${p.title} ${p.category} ${p.client} ${p.summary}`.toLowerCase();
    return haystack.includes(q);
  });

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="archive-empty">
        <p style="margin:0; font-weight:700;">Belum ada karya yang cocok dengan pencarian Anda.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered
    .map((project) => {
      const idx = appState.projects.indexOf(project);
      return `
        <article
          class="project-card"
          data-archive-index="${idx}"
          tabindex="0"
          role="button"
          aria-label="Baca cerita karya ${escapeHtml(project.title)}"
        >
          <div class="project-card__media">
            <img src="${escapeHtml(project.cover)}" alt="Pratinjau karya ${escapeHtml(project.title)}" loading="lazy" />
            ${project.featured !== false ? '<span class="project-card__featured-tag">★ Highlight</span>' : ''}
            <span class="project-card__year">${escapeHtml(project.year)}</span>
          </div>
          <div class="project-card__body">
            <div class="project-card__meta">
              <span class="project-card__category">${escapeHtml(project.category)}</span>
            </div>
            <h3 class="project-card__title">${escapeHtml(project.title)}</h3>
            <p class="project-card__summary">${escapeHtml(project.summary)}</p>
            <span class="project-card__cta">Baca Cerita &amp; Lihat Foto →</span>
          </div>
        </article>
      `;
    })
    .join('');

  grid.querySelectorAll('.project-card').forEach((card) => {
    const idx = Number(card.dataset.archiveIndex);
    const openHandler = () => {
      const project = appState.projects[idx];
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
}

document.addEventListener('DOMContentLoaded', async () => {
  appState = await loadPortfolioState(DEFAULT_STATE);

  initMobileNav();
  initCustomCursor();

  const blogModal = createBlogModal({
    getAllProjects: () => appState.projects,
  });

  const searchInput = document.getElementById('archiveSearchInput');
  searchInput?.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderArchivePage(blogModal);
  });

  renderArchivePage(blogModal);
});
