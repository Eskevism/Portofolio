import {
  PORTFOLIO_PROFILE,
  SKILLS_TOOLS,
  FEATURED_PROJECTS,
  CORE_SKILLS,
} from './data.js';
import { loadPortfolioState } from './storage.js';
import {
  escapeHtml,
  initThemeSwitch,
  hydrateShellChrome,
  initMobileNav,
  initCustomCursor,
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
let activeCategory = 'All';
let searchQuery = '';

function renderArchivePage(blogModal) {
  hydrateShellChrome(appState.profile);

  const countBadge = document.getElementById('archiveTotalCount');
  if (countBadge) {
    countBadge.textContent = `${appState.projects.length} Works & Stories`;
  }

  const filterRow = document.getElementById('archiveFilterPills');
  const categories = ['All', ...new Set(appState.projects.map((p) => p.category).filter(Boolean))];
  if (!categories.includes(activeCategory)) activeCategory = 'All';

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
    const matchCategory = activeCategory === 'All' || p.category === activeCategory;
    if (!matchCategory) return false;
    if (!q) return true;
    const haystack = `${p.title} ${p.category} ${p.client} ${p.summary}`.toLowerCase();
    return haystack.includes(q);
  });

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="archive-empty">
        <p style="margin:0; font-weight:700;">No works matched your search.</p>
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
          aria-label="Read case study for ${escapeHtml(project.title)}"
        >
          <div class="project-card__media">
            <img src="${escapeHtml(project.cover)}" alt="Preview of ${escapeHtml(project.title)}" loading="lazy" />
            ${project.featured !== false ? '<span class="project-card__featured-tag">★ Highlight</span>' : ''}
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
  initThemeSwitch();
  appState = await loadPortfolioState(DEFAULT_STATE);

  initMobileNav();
  initCustomCursor();

  const blogModal = createBlogModal();

  const searchInput = document.getElementById('archiveSearchInput');
  searchInput?.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderArchivePage(blogModal);
  });

  renderArchivePage(blogModal);
});