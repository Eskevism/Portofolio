import {
  compressImageFile,
  buildDataJsSource,
  triggerDownload,
} from './storage.js';
import {
  SOCIAL_PLATFORMS,
  normalizeSocials,
  socialsFromLegacyLinks,
  isImageIcon,
  getInitials,
} from './site-content.js';

/**
 * ============================================================================
 * STUDIO MODE CONTROLLER — Drag & Drop Blog & Portfolio Customizer
 * ============================================================================
 */
export function createStudioController({
  getState,
  commitState,
  onResetDefaults,
  onPreviewProject,
  swatches,
  studioConfig,
  showToast,
}) {
  const overlay = document.getElementById('studioOverlay');
  const studioBody = document.getElementById('studioBody');
  const closeBtn = document.getElementById('studioCloseBtn');
  const exportBtn = document.getElementById('studioExportBtn');
  const resetBtn = document.getElementById('studioResetBtn');
  const previewBtn = document.getElementById('studioPreviewBtn');
  const tabBtns = document.querySelectorAll('[data-studio-tab]');

  let activeTab = 'projects';
  let selectedProjectIndex = 0;
  let selectedSkillIndex = 0;

  function escapeHtml(str = '') {
    return String(str)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  }

  function open(projectIndex = null) {
    if (typeof projectIndex === 'number' && projectIndex >= 0) {
      selectedProjectIndex = projectIndex;
      activeTab = 'projects';
      syncTabs();
    }
    if (overlay) {
      overlay.classList.add('is-open');
      overlay.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }
    render();
  }

  function close() {
    if (overlay) {
      overlay.classList.remove('is-open');
      overlay.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }
  }

  function syncTabs() {
    tabBtns.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.studioTab === activeTab);
    });
  }

  function bindDropzone(el, { multiple = false, onFiles }) {
    if (!el) return;
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = multiple;
    input.hidden = true;
    el.appendChild(input);

    el.addEventListener('click', (e) => {
      if (e.target.closest('button, input, textarea')) return;
      input.click();
    });

    input.addEventListener('change', async () => {
      if (input.files && input.files.length > 0) {
        await onFiles(Array.from(input.files));
        input.value = '';
      }
    });

    el.addEventListener('dragover', (e) => {
      e.preventDefault();
      el.classList.add('is-drag-over');
    });

    el.addEventListener('dragleave', () => {
      el.classList.remove('is-drag-over');
    });

    el.addEventListener('drop', async (e) => {
      e.preventDefault();
      el.classList.remove('is-drag-over');
      const files = Array.from(e.dataTransfer?.files || []).filter((f) =>
        f.type.startsWith('image/'),
      );
      if (files.length === 0) {
        showToast('Please drop valid image files (.png, .jpg, .webp, .svg)');
        return;
      }
      await onFiles(multiple ? files : [files[0]]);
    });
  }

  function render() {
    const state = getState();
    if (selectedProjectIndex >= state.projects.length) {
      selectedProjectIndex = Math.max(0, state.projects.length - 1);
    }

    if (activeTab === 'projects') {
      renderProjectsTab(state);
    } else if (activeTab === 'profile') {
      renderProfileTab(state);
    } else if (activeTab === 'bento') {
      renderBentoTab(state);
    } else {
      renderSkillsTab(state);
    }
  }

  /* ------------------------------------------------------------------------
     TAB 1: WORKS & BLOG STORY EDITOR
     ------------------------------------------------------------------------ */
  function renderProjectsTab(state) {
    const project = state.projects[selectedProjectIndex];

    studioBody.innerHTML = `
      <div class="studio-grid">
        <aside class="studio-panel">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:0.5rem;">
            <strong style="font-family:var(--font-display);">Works List (${state.projects.length})</strong>
            <button type="button" class="btn btn--primary btn--sm" id="addProjectBtn">+ New Work</button>
          </div>
          <p style="margin:0.45rem 0 0; font-size:0.78rem; color:var(--ink-secondary);">
            Drag ⋮⋮ to reorder slides &amp; archive position.
          </p>
          <div class="studio-project-list" id="studioProjectList">
            ${state.projects
              .map(
                (p, idx) => `
                  <div
                    class="studio-project-item ${idx === selectedProjectIndex ? 'is-selected' : ''}"
                    data-proj-idx="${idx}"
                    draggable="true"
                  >
                    <span class="drag-handle" title="Drag to reorder">⋮⋮</span>
                    <span class="studio-project-item__star" title="${p.featured !== false ? 'Shown in Homepage Highlights' : 'Archive Only'}">${p.featured !== false ? '★' : '☆'}</span>
                    <span class="studio-project-item__title">${escapeHtml(p.title)}</span>
                    ${
                      state.projects.length > 1
                        ? `<button type="button" class="icon-btn icon-btn--danger" data-delete-proj="${idx}" aria-label="Delete work">✕</button>`
                        : ''
                    }
                  </div>
                `,
              )
              .join('')}
          </div>
        </aside>

        <section class="studio-panel" id="projectEditorPane">
          ${
            project
              ? renderProjectEditorHTML(project)
              : '<p>No works yet. Click "+ New Work" to start.</p>'
          }
        </section>
      </div>
    `;

    studioBody.querySelector('#addProjectBtn')?.addEventListener('click', () => {
      const id = `work-${Date.now()}`;
      state.projects.unshift({
        id,
        featured: true,
        title: 'Untitled New Work',
        category: 'Motion Graphics',
        year: String(new Date().getFullYear()),
        client: 'Personal Exploration',
        role: 'Motion & Graphic Designer',
        tools: ['After Effects', 'Illustrator'],
        cover: './assets/projects/project-01-cover.svg',
        summary: 'Short project summary displayed on the carousel and archive card.',
        blocks: [
          { type: 'heading', content: 'Behind the Project' },
          {
            type: 'text',
            content:
              'Write your creative process, visual challenges, and final outcome here.',
          },
          {
            type: 'image',
            src: './assets/projects/gallery-detail-01.svg',
            caption: 'Drag & drop your artwork photo into this dropzone.',
          },
        ],
      });
      selectedProjectIndex = 0;
      commitState(state, { rerenderPage: true });
      render();
      showToast('New work added! Start writing or drop photos.');
    });

    let draggedProjIdx = null;
    studioBody.querySelectorAll('.studio-project-item').forEach((item) => {
      const idx = Number(item.dataset.projIdx);

      item.addEventListener('click', (e) => {
        if (e.target.closest('[data-delete-proj]')) return;
        selectedProjectIndex = idx;
        render();
      });

      item.addEventListener('dragstart', () => {
        draggedProjIdx = idx;
      });
      item.addEventListener('dragover', (e) => {
        e.preventDefault();
        item.classList.add('is-drag-over');
      });
      item.addEventListener('dragleave', () => {
        item.classList.remove('is-drag-over');
      });
      item.addEventListener('drop', (e) => {
        e.preventDefault();
        item.classList.remove('is-drag-over');
        if (draggedProjIdx === null || draggedProjIdx === idx) return;
        const [moved] = state.projects.splice(draggedProjIdx, 1);
        state.projects.splice(idx, 0, moved);
        selectedProjectIndex = idx;
        draggedProjIdx = null;
        commitState(state, { rerenderPage: true });
        render();
        showToast('Work order updated!');
      });
    });

    studioBody.querySelectorAll('[data-delete-proj]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const delIdx = Number(btn.dataset.deleteProj);
        state.projects.splice(delIdx, 1);
        selectedProjectIndex = Math.max(0, selectedProjectIndex - 1);
        commitState(state, { rerenderPage: true });
        render();
        showToast('Work deleted.');
      });
    });

    if (project) {
      wireProjectEditorEvents(state, project);
    }
  }

  function renderProjectEditorHTML(project) {
    const blocks = project.blocks || [];
    return `
      <div class="studio-form-grid">
        <div class="studio-field">
          <label for="edTitle">Project Title</label>
          <input class="studio-input" id="edTitle" value="${escapeHtml(project.title)}" />
        </div>
        <div class="studio-field">
          <label for="edCategory">Category</label>
          <input class="studio-input" id="edCategory" value="${escapeHtml(project.category)}" />
        </div>
        <div class="studio-field">
          <label for="edClient">Client</label>
          <input class="studio-input" id="edClient" value="${escapeHtml(project.client)}" />
        </div>
        <div class="studio-field">
          <label for="edYear">Year</label>
          <input class="studio-input" id="edYear" value="${escapeHtml(project.year)}" />
        </div>
        <div class="studio-field">
          <label for="edRole">Role</label>
          <input class="studio-input" id="edRole" value="${escapeHtml(project.role)}" />
        </div>
        <div class="studio-field">
          <label for="edTools">Tools (comma separated)</label>
          <input class="studio-input" id="edTools" value="${escapeHtml((project.tools || []).join(', '))}" />
        </div>
        <div class="studio-field studio-field--full">
          <label class="studio-toggle-row" for="edFeatured">
            <span>★ Feature in Homepage Highlight Carousel (in addition to All Works page)</span>
            <input type="checkbox" id="edFeatured" ${project.featured !== false ? 'checked' : ''} />
          </label>
        </div>
        <div class="studio-field studio-field--full">
          <label for="edSummary">Card Summary</label>
          <textarea class="studio-textarea" id="edSummary" style="min-height:66px;">${escapeHtml(project.summary)}</textarea>
        </div>
        <div class="studio-field studio-field--full">
          <label>Cover Image (16:10 Ratio — Drag &amp; Drop Here)</label>
          <div class="studio-dropzone" id="coverDropzone">
            <img class="studio-dropzone__preview" src="${escapeHtml(project.cover)}" alt="Cover preview" />
            <div class="studio-dropzone__hint">Drag &amp; drop an image here, or click to browse</div>
            <div class="studio-dropzone__sub">Automatically compressed for fast Vercel loading</div>
          </div>
        </div>
      </div>

      <hr style="border:none; border-top:1px solid rgba(128,128,140,0.24); margin:1.25rem 0;" />

      <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.6rem; margin-bottom:0.85rem;">
        <div>
          <strong style="font-family:var(--font-display); font-size:1.08rem;">Blog Story Blocks (${blocks.length})</strong>
          <p style="margin:0.15rem 0 0; font-size:0.8rem; color:var(--ink-secondary);">
            Build your case study freely. Drag ⋮⋮ to reorder blocks!
          </p>
        </div>
        <div class="story-builder-toolbar" style="margin:0;">
          <button type="button" class="btn btn--secondary btn--sm" data-add-block="heading">+ Heading</button>
          <button type="button" class="btn btn--secondary btn--sm" data-add-block="text">+ Paragraph</button>
          <button type="button" class="btn btn--secondary btn--sm" data-add-block="image">+ Photo</button>
          <button type="button" class="btn btn--secondary btn--sm" data-add-block="quote">+ Quote</button>
        </div>
      </div>

      <div class="studio-dropzone" id="multiPhotoDropzone" style="margin-bottom:1rem; padding:0.85rem;">
        <div class="studio-dropzone__hint">📸 Drag &amp; Drop one or multiple photos here to append them directly to your story!</div>
      </div>

      <div class="story-blocks-list" id="storyBlocksList">
        ${blocks.map((block, bIdx) => renderBlockEditorHTML(block, bIdx, blocks.length)).join('')}
      </div>
    `;
  }

  function renderBlockEditorHTML(block, idx, total) {
    const labels = {
      heading: 'Heading',
      text: 'Paragraph',
      image: 'Photo & Caption',
      quote: 'Quote / Highlight',
    };

    let bodyHtml = '';
    if (block.type === 'heading') {
      bodyHtml = `
        <input
          class="studio-input"
          data-block-field="content"
          data-block-idx="${idx}"
          value="${escapeHtml(block.content || '')}"
          placeholder="Enter section heading..."
        />
      `;
    } else if (block.type === 'text' || block.type === 'quote') {
      bodyHtml = `
        <textarea
          class="studio-textarea"
          data-block-field="content"
          data-block-idx="${idx}"
          placeholder="Write your story or quote..."
        >${escapeHtml(block.content || '')}</textarea>
      `;
    } else if (block.type === 'image') {
      bodyHtml = `
        <div class="studio-dropzone" data-block-dropzone="${idx}">
          <img class="studio-dropzone__preview" src="${escapeHtml(block.src || './assets/projects/gallery-detail-01.svg')}" alt="Block photo preview" />
          <div class="studio-dropzone__hint">Drag &amp; drop a new photo or click to replace</div>
        </div>
        <input
          class="studio-input"
          data-block-field="caption"
          data-block-idx="${idx}"
          value="${escapeHtml(block.caption || '')}"
          placeholder="Write photo caption..."
        />
      `;
    }

    return `
      <div class="story-block-editor" data-block-row="${idx}">
        <div class="story-block-editor__head">
          <div style="display:flex; align-items:center; gap:0.5rem;">
            <span class="drag-handle" data-block-handle="${idx}" title="Drag to reorder">⋮⋮</span>
            <span class="story-block-editor__kind">${labels[block.type] || block.type}</span>
          </div>
          <div style="display:flex; gap:0.35rem;">
            <button type="button" class="icon-btn" data-move-block="${idx}" data-dir="-1" ${idx === 0 ? 'disabled' : ''} aria-label="Move up">↑</button>
            <button type="button" class="icon-btn" data-move-block="${idx}" data-dir="1" ${idx === total - 1 ? 'disabled' : ''} aria-label="Move down">↓</button>
            <button type="button" class="icon-btn icon-btn--danger" data-del-block="${idx}" aria-label="Delete block">✕</button>
          </div>
        </div>
        ${bodyHtml}
      </div>
    `;
  }

  function wireProjectEditorEvents(state, project) {
    const bindField = (id, applyFn) => {
      const el = studioBody.querySelector(`#${id}`);
      if (!el) return;
      el.addEventListener('input', () => {
        applyFn(el.value);
        commitState(state, { rerenderPage: true });
      });
    };

    bindField('edTitle', (val) => {
      project.title = val;
      const sidebarTitle = studioBody.querySelector(
        `.studio-project-item[data-proj-idx="${selectedProjectIndex}"] .studio-project-item__title`,
      );
      if (sidebarTitle) sidebarTitle.textContent = val || 'Untitled';
    });
    bindField('edCategory', (val) => (project.category = val));
    bindField('edClient', (val) => (project.client = val));
    bindField('edYear', (val) => (project.year = val));
    bindField('edRole', (val) => (project.role = val));
    bindField('edTools', (val) => {
      project.tools = val
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    });
    bindField('edSummary', (val) => (project.summary = val));

    studioBody.querySelector('#edFeatured')?.addEventListener('change', (e) => {
      project.featured = e.target.checked;
      const starEl = studioBody.querySelector(
        `.studio-project-item[data-proj-idx="${selectedProjectIndex}"] .studio-project-item__star`,
      );
      if (starEl) starEl.textContent = project.featured ? '★' : '☆';
      commitState(state, { rerenderPage: true });
      showToast(
        project.featured
          ? 'Shown in Homepage Highlights & All Works!'
          : 'Moved to All Works archive only.',
      );
    });

    bindDropzone(studioBody.querySelector('#coverDropzone'), {
      multiple: false,
      onFiles: async ([file]) => {
        try {
          project.cover = await compressImageFile(file);
          commitState(state, { rerenderPage: true });
          render();
          showToast('Project cover updated!');
        } catch (err) {
          showToast(err.message);
        }
      },
    });

    bindDropzone(studioBody.querySelector('#multiPhotoDropzone'), {
      multiple: true,
      onFiles: async (files) => {
        project.blocks = project.blocks || [];
        for (const file of files) {
          try {
            const dataUrl = await compressImageFile(file);
            const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
            project.blocks.push({
              type: 'image',
              src: dataUrl,
              caption: cleanName || 'Project visual documentation',
            });
          } catch {
            // Skip invalid image
          }
        }
        commitState(state, { rerenderPage: true });
        render();
        showToast(`${files.length} photo(s) added to story!`);
      },
    });

    studioBody.querySelectorAll('[data-add-block]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const type = btn.dataset.addBlock;
        project.blocks = project.blocks || [];
        if (type === 'heading') {
          project.blocks.push({ type: 'heading', content: 'New Section Heading' });
        } else if (type === 'text') {
          project.blocks.push({ type: 'text', content: 'Write your creative process here...' });
        } else if (type === 'quote') {
          project.blocks.push({ type: 'quote', content: 'Key insight or highlight from this project.' });
        } else if (type === 'image') {
          project.blocks.push({
            type: 'image',
            src: './assets/projects/gallery-detail-01.svg',
            caption: 'Image caption',
          });
        }
        commitState(state, { rerenderPage: true });
        render();
      });
    });

    studioBody.querySelectorAll('[data-block-field]').forEach((input) => {
      input.addEventListener('input', () => {
        const bIdx = Number(input.dataset.blockIdx);
        const field = input.dataset.blockField;
        if (project.blocks[bIdx]) {
          project.blocks[bIdx][field] = input.value;
          commitState(state, { rerenderPage: false });
        }
      });
    });

    studioBody.querySelectorAll('[data-block-dropzone]').forEach((zone) => {
      const bIdx = Number(zone.dataset.blockDropzone);
      bindDropzone(zone, {
        multiple: false,
        onFiles: async ([file]) => {
          try {
            project.blocks[bIdx].src = await compressImageFile(file);
            commitState(state, { rerenderPage: false });
            render();
            showToast('Block photo updated!');
          } catch (err) {
            showToast(err.message);
          }
        },
      });
    });

    studioBody.querySelectorAll('[data-move-block]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.moveBlock);
        const dir = Number(btn.dataset.dir);
        const target = idx + dir;
        if (target < 0 || target >= project.blocks.length) return;
        const [moved] = project.blocks.splice(idx, 1);
        project.blocks.splice(target, 0, moved);
        commitState(state, { rerenderPage: false });
        render();
      });
    });

    studioBody.querySelectorAll('[data-del-block]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.delBlock);
        project.blocks.splice(idx, 1);
        commitState(state, { rerenderPage: false });
        render();
      });
    });

    let draggedBlockIdx = null;
    studioBody.querySelectorAll('.story-block-editor').forEach((row) => {
      const idx = Number(row.dataset.blockRow);
      const handle = row.querySelector('[data-block-handle]');
      if (handle) {
        handle.addEventListener('mousedown', () => row.setAttribute('draggable', 'true'));
        handle.addEventListener('mouseup', () => row.removeAttribute('draggable'));
      }

      row.addEventListener('dragstart', () => {
        draggedBlockIdx = idx;
      });
      row.addEventListener('dragend', () => {
        row.removeAttribute('draggable');
      });
      row.addEventListener('dragover', (e) => {
        if (draggedBlockIdx === null) return;
        e.preventDefault();
        row.classList.add('is-drag-over');
      });
      row.addEventListener('dragleave', () => {
        row.classList.remove('is-drag-over');
      });
      row.addEventListener('drop', (e) => {
        if (draggedBlockIdx === null) return;
        e.preventDefault();
        row.classList.remove('is-drag-over');
        if (draggedBlockIdx !== idx) {
          const [moved] = project.blocks.splice(draggedBlockIdx, 1);
          project.blocks.splice(idx, 0, moved);
          draggedBlockIdx = null;
          commitState(state, { rerenderPage: false });
          render();
          showToast('Story block order updated!');
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     TAB 2: PROFILE & HERO EDITOR
     ------------------------------------------------------------------------ */
  function renderProfileTab(state) {
    const p = state.profile;
    studioBody.innerHTML = `
      <div class="studio-panel" style="max-width:860px; margin-inline:auto;">
        <h3 style="margin-top:0; font-family:var(--font-display);">Edit Profile, Hero &amp; Contact</h3>
        <div class="studio-form-grid">
          <div class="studio-field">
            <label for="profName">Full Name</label>
            <input class="studio-input" id="profName" value="${escapeHtml(p.name)}" />
          </div>
          <div class="studio-field">
            <label for="profMark">Badge Initials</label>
            <input class="studio-input" id="profMark" maxlength="4" value="${escapeHtml(p.brandMark)}" />
          </div>
          <div class="studio-field">
            <label for="profRole">Role / Major</label>
            <input class="studio-input" id="profRole" value="${escapeHtml(p.role)}" />
          </div>
          <div class="studio-field">
            <label for="profLocation">Location</label>
            <input class="studio-input" id="profLocation" value="${escapeHtml(p.location)}" />
          </div>
          <div class="studio-field">
            <label for="profBirthDate">Birthdate (Live Age)</label>
            <input class="studio-input" id="profBirthDate" type="date" value="${escapeHtml(p.birthDate || '2005-07-29')}" />
          </div>
          <div class="studio-field">
            <label for="profEmail">Contact Email</label>
            <input class="studio-input" id="profEmail" value="${escapeHtml(p.email)}" />
          </div>
          <div class="studio-field">
            <label for="profWa">WhatsApp Number (628xxx)</label>
            <input class="studio-input" id="profWa" value="${escapeHtml(p.whatsappNumber)}" />
          </div>
          <div class="studio-field">
            <label for="profHighlight">Hero Highlight Word</label>
            <input class="studio-input" id="profHighlight" value="${escapeHtml(p.heroHeadlineHighlight)}" />
          </div>
          <div class="studio-field studio-field--full">
            <label for="profAvail">Availability Status</label>
            <input class="studio-input" id="profAvail" value="${escapeHtml(p.availability)}" />
          </div>
          <div class="studio-field studio-field--full">
            <label for="profHeroDesc">Hero Description</label>
            <textarea class="studio-textarea" id="profHeroDesc">${escapeHtml(p.heroDescription)}</textarea>
          </div>
          <div class="studio-field studio-field--full">
            <label for="profBio">About Bio</label>
            <textarea class="studio-textarea" id="profBio">${escapeHtml(p.aboutBio)}</textarea>
          </div>
          <div class="studio-field studio-field--full">
            <label>Portrait Photo (3:4 Ratio — Drag &amp; Drop)</label>
            <div class="studio-dropzone" id="portraitDropzone">
              <img class="studio-dropzone__preview" style="max-width:220px; margin-inline:auto;" src="${escapeHtml(p.portrait.src)}" alt="Portrait preview" />
              <div class="studio-dropzone__hint">Drag &amp; drop a portrait photo or click here</div>
            </div>
          </div>
        </div>
      </div>
    `;

    const bindProf = (id, key) => {
      studioBody.querySelector(`#${id}`)?.addEventListener('input', (e) => {
        state.profile[key] = e.target.value;
        commitState(state, { rerenderPage: true });
      });
    };

    bindProf('profName', 'name');
    bindProf('profMark', 'brandMark');
    bindProf('profRole', 'role');
    bindProf('profLocation', 'location');
    bindProf('profBirthDate', 'birthDate');
    bindProf('profEmail', 'email');
    bindProf('profWa', 'whatsappNumber');
    bindProf('profHighlight', 'heroHeadlineHighlight');
    bindProf('profAvail', 'availability');
    bindProf('profHeroDesc', 'heroDescription');
    bindProf('profBio', 'aboutBio');

    bindDropzone(studioBody.querySelector('#portraitDropzone'), {
      multiple: false,
      onFiles: async ([file]) => {
        try {
          state.profile.portrait.src = await compressImageFile(file, 1000);
          commitState(state, { rerenderPage: true });
          render();
          showToast('Portrait photo updated!');
        } catch (err) {
          showToast(err.message);
        }
      },
    });
  }

  /* ------------------------------------------------------------------------
     TAB 3: BENTO & MEDIA
     ------------------------------------------------------------------------ */
  function renderBentoTab(state) {
    studioBody.innerHTML = `
      <div class="studio-panel" style="max-width:860px; margin-inline:auto;">
        <h3 style="margin-top:0; font-family:var(--font-display);">Customize Bento Photos &amp; Skills</h3>
        <div class="studio-form-grid">
          <div class="studio-field">
            <label>Bento Poster Lab (4:5 Ratio)</label>
            <div class="studio-dropzone" id="bentoPosterDropzone">
              <img class="studio-dropzone__preview" src="${escapeHtml(state.bento.posterImage)}" alt="Bento poster preview" />
              <div class="studio-dropzone__hint">Drag &amp; drop poster (4:5)</div>
            </div>
          </div>
          <div class="studio-field">
            <label>Bento Square Visual (1:1 Ratio)</label>
            <div class="studio-dropzone" id="bentoSquareDropzone">
              <img class="studio-dropzone__preview" src="${escapeHtml(state.bento.squareImage)}" alt="Bento square preview" />
              <div class="studio-dropzone__hint">Drag &amp; drop square artwork (1:1)</div>
            </div>
          </div>
          <div class="studio-field studio-field--full">
            <label for="bentoSkillsInput">Skills List (comma separated)</label>
            <input class="studio-input" id="bentoSkillsInput" value="${escapeHtml(state.bento.skills.join(', '))}" />
          </div>
        </div>
      </div>
    `;

    bindDropzone(studioBody.querySelector('#bentoPosterDropzone'), {
      multiple: false,
      onFiles: async ([file]) => {
        state.bento.posterImage = await compressImageFile(file, 1000);
        commitState(state, { rerenderPage: true });
        render();
        showToast('Bento poster updated!');
      },
    });

    bindDropzone(studioBody.querySelector('#bentoSquareDropzone'), {
      multiple: false,
      onFiles: async ([file]) => {
        state.bento.squareImage = await compressImageFile(file, 1000);
        commitState(state, { rerenderPage: true });
        render();
        showToast('Bento 1:1 visual updated!');
      },
    });

    studioBody.querySelector('#bentoSkillsInput')?.addEventListener('input', (e) => {
      state.bento.skills = e.target.value
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      commitState(state, { rerenderPage: true });
    });
  }

  /* ------------------------------------------------------------------------
     TAB 4: SKILLS & TOOLS + SOCIAL MEDIA LINKS
     ------------------------------------------------------------------------ */
  function renderSkillsTab(state) {
    if (!Array.isArray(state.skills)) state.skills = [];
    if (!Array.isArray(state.profile.socials)) {
      state.profile.socials = state.profile.socialLinks
        ? socialsFromLegacyLinks(state.profile.socialLinks)
        : [];
    }
    if (selectedSkillIndex >= state.skills.length) {
      selectedSkillIndex = Math.max(0, state.skills.length - 1);
    }

    const skill = state.skills[selectedSkillIndex];
    const socials = normalizeSocials(state.profile.socials);

    const iconPreview = (item) => {
      const icon = String(item.icon || '').trim();
      if (icon && isImageIcon(icon)) {
        return `<img src="${escapeHtml(icon)}" alt="" />`;
      }
      return `<span>${escapeHtml(icon || getInitials(item.name))}</span>`;
    };

    const socialIconPreview = (item) => {
      const icon = String(item.icon || '').trim();
      const preset = SOCIAL_PLATFORMS.find((platform) => platform.key === icon);
      if (preset) return preset.icon;
      if (icon && isImageIcon(icon)) {
        return `<img src="${escapeHtml(icon)}" alt="" />`;
      }
      return `<span>${escapeHtml(icon || getInitials(item.label))}</span>`;
    };

    studioBody.innerHTML = `
      <div class="studio-grid">
        <aside class="studio-panel">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:0.5rem;">
            <strong style="font-family:var(--font-display);">Skills &amp; Tools (${state.skills.length})</strong>
            <button type="button" class="btn btn--primary btn--sm" id="addSkillBtn">+ Add Item</button>
          </div>
          <p style="margin:0.45rem 0 0; font-size:0.78rem; color:var(--ink-secondary);">
            Drag ⋮⋮ to reorder the tags on the public page.
          </p>
          <div class="studio-skill-list" id="studioSkillList">
            ${
              state.skills.length === 0
                ? '<p style="font-size:0.85rem; color:var(--ink-secondary);">No items yet. Click “+ Add Item”.</p>'
                : state.skills
                    .map(
                      (item, idx) => `
                        <div
                          class="studio-skill-item ${idx === selectedSkillIndex ? 'is-selected' : ''}"
                          data-skill-idx="${idx}"
                          draggable="true"
                        >
                          <span class="drag-handle" title="Drag to reorder">⋮⋮</span>
                          <span class="studio-skill-item__icon">${iconPreview(item)}</span>
                          <span class="studio-skill-item__name">${escapeHtml(item.name)}</span>
                          <button type="button" class="icon-btn" data-move-skill="${idx}" data-dir="-1" ${idx === 0 ? 'disabled' : ''} aria-label="Move up">↑</button>
                          <button type="button" class="icon-btn" data-move-skill="${idx}" data-dir="1" ${idx === state.skills.length - 1 ? 'disabled' : ''} aria-label="Move down">↓</button>
                          <button type="button" class="icon-btn icon-btn--danger" data-del-skill="${idx}" aria-label="Delete skill">✕</button>
                        </div>
                      `,
                    )
                    .join('')
            }
          </div>
        </aside>

        <section class="studio-panel">
          <h3 style="margin-top:0; font-family:var(--font-display);">Skill Detail &amp; Social Media</h3>
          ${
            skill
              ? `
                <div class="studio-form-grid">
                  <div class="studio-field">
                    <label for="skillName">Skill / Tool Name</label>
                    <input class="studio-input" id="skillName" value="${escapeHtml(skill.name)}" />
                  </div>
                  <div class="studio-field">
                    <label for="skillIcon">Icon / Emoji / Short Text</label>
                    <input class="studio-input" id="skillIcon" maxlength="6" value="${escapeHtml(skill.icon || '')}" placeholder="✦ or Ai" />
                  </div>
                  <div class="studio-field studio-field--full">
                    <label>Logo / Icon Image (optional — overrides the text above)</label>
                    <div class="studio-dropzone" id="skillIconDropzone">
                      <span class="studio-skill-preview">${iconPreview(skill)}</span>
                      <div class="studio-dropzone__hint">Drag &amp; drop a logo (SVG/PNG) or click to browse</div>
                      <div class="studio-dropzone__sub">Saved with the same state as the rest of the site</div>
                      ${
                        skill.icon && isImageIcon(skill.icon)
                          ? '<button type="button" class="btn btn--secondary btn--sm" id="clearSkillIconBtn" style="margin-top:0.6rem;">Use text icon instead</button>'
                          : ''
                      }
                    </div>
                  </div>
                </div>
              `
              : '<p style="font-size:0.85rem; color:var(--ink-secondary);">Add a skill first to edit its name and icon.</p>'
          }

          <hr class="studio-rule" />

          <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.6rem;">
            <strong style="font-family:var(--font-display); font-size:1.05rem;">Social Media Links</strong>
            <button type="button" class="btn btn--secondary btn--sm" id="addSocialBtn">+ Add Social Link</button>
          </div>
          <p style="margin:0.25rem 0 0.9rem; font-size:0.8rem; color:var(--ink-secondary);">
            Add any platform: write the name, choose the logo (or upload your own), then paste the link.
            Items with an empty link stay hidden on the public page.
          </p>
          <div class="studio-social-list" id="studioSocialList">
            ${
              socials.length === 0
                ? '<p style="font-size:0.85rem; color:var(--ink-secondary);">No social links yet. Click “+ Add Social Link”.</p>'
                : socials
                    .map((item, idx) => {
                      const rawIcon = String(item.icon || '').trim();
                      const preset = SOCIAL_PLATFORMS.find((platform) => platform.key === rawIcon);
                      const isCustom = !preset;
                      const isImage = isImageIcon(rawIcon);
                      return `
                        <div class="studio-social-item" data-social-idx="${idx}">
                          <div class="studio-social-item__top">
                            <span class="studio-skill-item__icon">${socialIconPreview(item)}</span>
                            <input
                              class="studio-input"
                              data-social-field="label"
                              value="${escapeHtml(item.label)}"
                              placeholder="Name (e.g. Instagram)"
                              aria-label="Social media name"
                              autocomplete="off"
                            />
                            <button type="button" class="icon-btn" data-social-move="-1" ${idx === 0 ? 'disabled' : ''} aria-label="Move up">↑</button>
                            <button type="button" class="icon-btn" data-social-move="1" ${idx === socials.length - 1 ? 'disabled' : ''} aria-label="Move down">↓</button>
                            <button type="button" class="icon-btn icon-btn--danger" data-social-del aria-label="Delete social link">✕</button>
                          </div>
                          <input
                            class="studio-input"
                            data-social-field="url"
                            value="${escapeHtml(item.url)}"
                            placeholder="https://instagram.com/username"
                            aria-label="Social media link"
                            inputmode="url"
                            autocomplete="off"
                            autocapitalize="off"
                            spellcheck="false"
                          />
                          <div class="studio-social-item__logo">
                            <select class="studio-input" data-social-field="preset" aria-label="Logo preset">
                              ${SOCIAL_PLATFORMS.map(
                                (platform) =>
                                  `<option value="${platform.key}" ${rawIcon === platform.key ? 'selected' : ''}>${escapeHtml(platform.label)} logo</option>`,
                              ).join('')}
                              <option value="custom" ${isCustom ? 'selected' : ''}>Custom logo</option>
                            </select>
                            ${
                              isCustom
                                ? `
                                  <input
                                    class="studio-input studio-input--icon"
                                    data-social-field="iconText"
                                    maxlength="4"
                                    value="${isImage ? '' : escapeHtml(rawIcon)}"
                                    placeholder="IG / ✦"
                                    aria-label="Logo text or emoji"
                                    autocomplete="off"
                                  />
                                  <label class="btn btn--secondary btn--sm studio-upload">
                                    ${isImage ? 'Replace logo' : 'Upload logo'}
                                    <input type="file" accept="image/*" data-social-upload hidden />
                                  </label>
                                  ${
                                    isImage
                                      ? '<button type="button" class="icon-btn icon-btn--danger" data-social-clear-icon aria-label="Remove logo image">✕</button>'
                                      : ''
                                  }
                                `
                                : ''
                            }
                          </div>
                        </div>
                      `;
                    })
                    .join('')
            }
          </div>
          <span id="socialActiveCount" style="font-family:var(--font-mono); font-size:0.76rem; color:var(--ink-secondary);">
            ${socials.filter((item) => item.url !== '').length} of ${socials.length} shown on the public page
          </span>
        </section>
      </div>
    `;

    /* Create */
    studioBody.querySelector('#addSkillBtn')?.addEventListener('click', () => {
      state.skills.push({
        id: `skill-${Date.now()}`,
        name: 'New Skill',
        icon: '',
      });
      selectedSkillIndex = state.skills.length - 1;
      commitState(state, { rerenderPage: true });
      render();
      showToast('New skill card added!');
    });

    /* Read / select + drag reorder */
    let draggedSkillIdx = null;
    studioBody.querySelectorAll('.studio-skill-item').forEach((item) => {
      const idx = Number(item.dataset.skillIdx);

      item.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        selectedSkillIndex = idx;
        render();
      });

      item.addEventListener('dragstart', () => {
        draggedSkillIdx = idx;
      });
      item.addEventListener('dragover', (e) => {
        e.preventDefault();
        item.classList.add('is-drag-over');
      });
      item.addEventListener('dragleave', () => {
        item.classList.remove('is-drag-over');
      });
      item.addEventListener('drop', (e) => {
        e.preventDefault();
        item.classList.remove('is-drag-over');
        if (draggedSkillIdx === null || draggedSkillIdx === idx) return;
        const [moved] = state.skills.splice(draggedSkillIdx, 1);
        state.skills.splice(idx, 0, moved);
        selectedSkillIndex = idx;
        draggedSkillIdx = null;
        commitState(state, { rerenderPage: true });
        render();
        showToast('Skill order updated!');
      });
    });

    /* Update name / text icon */
    studioBody.querySelector('#skillName')?.addEventListener('input', (e) => {
      state.skills[selectedSkillIndex].name = e.target.value;
      const label = studioBody.querySelector(
        `.studio-skill-item[data-skill-idx="${selectedSkillIndex}"] .studio-skill-item__name`,
      );
      if (label) label.textContent = e.target.value || 'Untitled';
      commitState(state, { rerenderPage: true });
    });

    studioBody.querySelector('#skillIcon')?.addEventListener('input', (e) => {
      state.skills[selectedSkillIndex].icon = e.target.value;
      commitState(state, { rerenderPage: true });
    });

    /* Update / delete icon image */
    bindDropzone(studioBody.querySelector('#skillIconDropzone'), {
      multiple: false,
      onFiles: async ([file]) => {
        try {
          state.skills[selectedSkillIndex].icon = await compressImageFile(file, 320, 0.9);
          commitState(state, { rerenderPage: true });
          render();
          showToast('Skill icon updated!');
        } catch (err) {
          showToast(err.message);
        }
      },
    });

    studioBody.querySelector('#clearSkillIconBtn')?.addEventListener('click', () => {
      state.skills[selectedSkillIndex].icon = '';
      commitState(state, { rerenderPage: true });
      render();
      showToast('Switched to text initials icon.');
    });

    /* Delete + move */
    studioBody.querySelectorAll('[data-del-skill]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const delIdx = Number(btn.dataset.delSkill);
        state.skills.splice(delIdx, 1);
        selectedSkillIndex = Math.max(0, selectedSkillIndex - 1);
        commitState(state, { rerenderPage: true });
        render();
        showToast('Skill removed.');
      });
    });

    studioBody.querySelectorAll('[data-move-skill]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const idx = Number(btn.dataset.moveSkill);
        const target = idx + Number(btn.dataset.dir);
        if (target < 0 || target >= state.skills.length) return;
        const [moved] = state.skills.splice(idx, 1);
        state.skills.splice(target, 0, moved);
        selectedSkillIndex = target;
        commitState(state, { rerenderPage: true });
        render();
      });
    });

    /* Social media links */
    const updateActiveCount = () => {
      const live = normalizeSocials(state.profile.socials);
      const shown = live.filter((item) => item.url !== '').length;
      const countEl = studioBody.querySelector('#socialActiveCount');
      if (countEl) {
        countEl.textContent = `${shown} of ${live.length} shown on the public page`;
      }
    };

    const commitSocials = () => {
      state.profile.socials = normalizeSocials(state.profile.socials);
      commitState(state, { rerenderPage: true });
    };

    studioBody.querySelector('#addSocialBtn')?.addEventListener('click', () => {
      state.profile.socials = normalizeSocials(state.profile.socials);
      state.profile.socials.push({
        id: `social-${Date.now()}`,
        label: 'New Social',
        url: '',
        icon: '',
      });
      commitSocials();
      render();
      showToast('Social link added — set the name, logo and URL.');
    });

    studioBody.querySelectorAll('.studio-social-item').forEach((card) => {
      const idx = Number(card.dataset.socialIdx);
      const item = () => state.profile.socials[idx];

      card.querySelectorAll('[data-social-field]').forEach((field) => {
        const key = field.dataset.socialField;

        if (key === 'preset') {
          field.addEventListener('change', () => {
            if (!item()) return;
            if (field.value === 'custom') {
              item().icon = '';
            } else {
              item().icon = field.value;
              const preset = SOCIAL_PLATFORMS.find((platform) => platform.key === field.value);
              if (preset && (!item().label || item().label === 'New Social')) {
                item().label = preset.label;
              }
            }
            commitSocials();
            render();
          });
          return;
        }

        const stateKey = key === 'iconText' ? 'icon' : key;
        field.addEventListener('input', () => {
          if (!item()) return;
          item()[stateKey] = field.value;
          commitSocials();
          updateActiveCount();
        });

        if (stateKey === 'icon') {
          field.addEventListener('change', () => render());
        }
      });

      card.querySelector('[data-social-upload]')?.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file || !item()) return;
        try {
          item().icon = await compressImageFile(file, 200, 0.9);
          commitSocials();
          render();
          showToast('Social logo updated!');
        } catch (err) {
          showToast(err.message);
        }
      });

      card.querySelector('[data-social-clear-icon]')?.addEventListener('click', () => {
        if (!item()) return;
        item().icon = '';
        commitSocials();
        render();
      });

      card.querySelector('[data-social-del]')?.addEventListener('click', () => {
        state.profile.socials.splice(idx, 1);
        commitSocials();
        render();
        showToast('Social link removed.');
      });

      card.querySelectorAll('[data-social-move]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const list = state.profile.socials;
          const target = idx + Number(btn.dataset.socialMove);
          if (target < 0 || target >= list.length) return;
          const [moved] = list.splice(idx, 1);
          list.splice(target, 0, moved);
          commitSocials();
          render();
        });
      });
    });
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.studioTab;
      syncTabs();
      render();
    });
  });

  closeBtn?.addEventListener('click', close);
  overlay?.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });

  previewBtn?.addEventListener('click', () => {
    const state = getState();
    const proj = state.projects[selectedProjectIndex];
    if (proj) {
      close();
      onPreviewProject(proj);
    }
  });

  exportBtn?.addEventListener('click', () => {
    const code = buildDataJsSource(getState(), swatches, studioConfig);
    triggerDownload('data.js', code);
    showToast('data.js downloaded! Replace scripts/data.js and push to GitHub/Vercel.');
  });

  resetBtn?.addEventListener('click', async () => {
    await onResetDefaults();
    selectedProjectIndex = 0;
    render();
    showToast('Restored to default template.');
  });

  return { open, close };
}
