import {
  compressImageFile,
  buildDataJsSource,
  triggerDownload,
} from './storage.js';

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
      if (e.target.closest('button, input, textarea, select')) return;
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
    } else {
      renderBentoTab(state);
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
     TAB 2: PROFILE, HERO, SKILLS & TOOLS, SOCIALS
     ------------------------------------------------------------------------ */
  function renderProfileTab(state) {
    const p = state.profile;
    p.skillsTools = Array.isArray(p.skillsTools) ? p.skillsTools : [];
    p.socials = Array.isArray(p.socials) ? p.socials : [];

    const emojiOptions = ['✦', '🎨', '✏️', '⚡', '🎬', '◈', '✒️', '🖼️', '🎞️', '📷', '🧊', '🎯'];
    const colorOptions = [
      { label: 'Lime', value: '#b8f35b' },
      { label: 'Sun', value: '#ffd23f' },
      { label: 'Mint', value: '#3dd6a3' },
      { label: 'Coral', value: '#ff5a36' },
      { label: 'Pink', value: '#ff6b9d' },
      { label: 'Cobalt', value: '#2a4dff' },
      { label: 'Violet', value: '#7c3aed' },
    ];
    const quickPresets = [
      { name: 'Figma', kind: 'tool', icon: '◈', color: '#ff5a36' },
      { name: 'Illustrator', kind: 'tool', icon: '✒️', color: '#ffd23f' },
      { name: 'Photoshop', kind: 'tool', icon: '🖼️', color: '#2a4dff' },
      { name: 'After Effects', kind: 'tool', icon: '🎬', color: '#7c3aed' },
      { name: 'Premiere Pro', kind: 'tool', icon: '🎞️', color: '#ff6b9d' },
      { name: 'Blender', kind: 'tool', icon: '🧊', color: '#3dd6a3' },
      { name: 'InDesign', kind: 'tool', icon: '📰', color: '#ff6b9d' },
      { name: 'Brand Identity', kind: 'skill', icon: '✦', color: '#b8f35b' },
      { name: 'Art Direction', kind: 'skill', icon: '🎯', color: '#ffd23f' },
      { name: 'Illustration', kind: 'skill', icon: '✏️', color: '#ff5a36' },
      { name: 'Motion Design', kind: 'skill', icon: '⚡', color: '#2a4dff' },
    ];
    const socialPresets = [
      { label: 'Instagram', url: 'https://instagram.com/' },
      { label: 'Behance', url: 'https://behance.net/' },
      { label: 'TikTok', url: 'https://tiktok.com/@' },
      { label: 'Dribbble', url: 'https://dribbble.com/' },
      { label: 'YouTube', url: 'https://youtube.com/' },
      { label: 'LinkedIn', url: 'https://linkedin.com/in/' },
    ];

    studioBody.innerHTML = `
      <div style="display:grid; gap:1.25rem; max-width:920px; margin-inline:auto;">
        <div class="studio-panel">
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

        <div class="studio-panel">
          <div style="margin-bottom:0.85rem;">
            <h3 style="margin:0; font-family:var(--font-display);">⚡ Skills &amp; Tools Deck (${p.skillsTools.length})</h3>
            <p style="margin:0.2rem 0 0; font-size:0.82rem; color:var(--ink-secondary);">
              Customize the interactive badges shown in your About section.
            </p>
          </div>

          <div class="studio-st-deck" id="studioStDeck">
            ${
              p.skillsTools.length > 0
                ? p.skillsTools
                    .map((item, idx) => {
                      const lightBgs = ['#b8f35b', '#ffd23f', '#3dd6a3'];
                      const fg = lightBgs.includes(String(item.color).toLowerCase()) ? '#141418' : '#ffffff';
                      return `
                        <div class="studio-st-card" style="--chip-bg:${escapeHtml(item.color || '#b8f35b')}; --chip-fg:${fg};">
                          <span class="studio-st-card__badge">
                            <span>${escapeHtml(item.icon || '✦')}</span>
                            <strong>${escapeHtml(item.name)}</strong>
                            <small>${item.kind === 'tool' ? 'Tool' : 'Skill'}</small>
                          </span>
                          <div class="studio-st-card__actions">
                            <button type="button" class="icon-btn" data-st-move="${idx}" data-dir="-1" ${idx === 0 ? 'disabled' : ''} title="Move left">←</button>
                            <button type="button" class="icon-btn" data-st-move="${idx}" data-dir="1" ${idx === p.skillsTools.length - 1 ? 'disabled' : ''} title="Move right">→</button>
                            <button type="button" class="icon-btn" data-st-toggle="${idx}" title="Switch Skill / Tool">⇄</button>
                            <button type="button" class="icon-btn icon-btn--danger" data-st-del="${idx}" title="Remove">✕</button>
                          </div>
                        </div>
                      `;
                    })
                    .join('')
                : '<p style="margin:0; font-size:0.85rem; color:var(--ink-secondary);">No skills or tools yet. Add one below!</p>'
            }
          </div>

          <div style="margin-block:1rem;">
            <span class="studio-mini-label">Quick-Add Popular DKV Presets (1-Click):</span>
            <div class="studio-preset-row">
              ${quickPresets
                .map((preset, i) => {
                  const exists = p.skillsTools.some(
                    (it) => it.name.toLowerCase() === preset.name.toLowerCase(),
                  );
                  return `
                    <button
                      type="button"
                      class="studio-preset-btn ${exists ? 'is-added' : ''}"
                      data-st-preset="${i}"
                    >
                      ${exists ? '✓' : '+'} ${escapeHtml(preset.icon)} ${escapeHtml(preset.name)}
                    </button>
                  `;
                })
                .join('')}
            </div>
          </div>

          <div class="studio-st-composer">
            <div class="studio-form-grid" style="margin-bottom:0.75rem;">
              <div class="studio-field">
                <label for="stNewName">Custom Name</label>
                <input class="studio-input" id="stNewName" placeholder="e.g. 3D Typography or Blender" />
              </div>
              <div class="studio-field">
                <label for="stNewKind">Category</label>
                <select class="studio-input" id="stNewKind">
                  <option value="skill">Skill (Discipline)</option>
                  <option value="tool">Tool (Software / Gear)</option>
                </select>
              </div>
            </div>

            <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.85rem;">
              <div style="display:flex; flex-wrap:wrap; align-items:center; gap:0.4rem;">
                <span class="studio-mini-label" style="margin:0 0.25rem 0 0;">Icon:</span>
                <input class="studio-input" id="stNewIcon" value="✦" maxlength="4" style="width:54px; text-align:center; padding:0.35rem;" />
                ${emojiOptions
                  .map(
                    (em) => `<button type="button" class="studio-emoji-btn" data-st-emoji="${em}">${em}</button>`,
                  )
                  .join('')}
              </div>

              <div style="display:flex; flex-wrap:wrap; align-items:center; gap:0.4rem;">
                <span class="studio-mini-label" style="margin:0 0.25rem 0 0;">Color:</span>
                <input type="hidden" id="stNewColor" value="#b8f35b" />
                ${colorOptions
                  .map(
                    (c, i) => `
                      <button
                        type="button"
                        class="studio-color-dot ${i === 0 ? 'is-selected' : ''}"
                        data-st-color="${c.value}"
                        style="background:${c.value};"
                        title="${c.label}"
                        aria-label="${c.label}"
                      ></button>
                    `,
                  )
                  .join('')}
              </div>

              <button type="button" class="btn btn--primary btn--sm" id="stAddCustomBtn">
                + Add Badge
              </button>
            </div>
          </div>
        </div>

        <div class="studio-panel">
          <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.6rem; margin-bottom:0.85rem;">
            <div>
              <h3 style="margin:0; font-family:var(--font-display);">🔗 Social &amp; Contact Links (${p.socials.length})</h3>
              <p style="margin:0.2rem 0 0; font-size:0.82rem; color:var(--ink-secondary);">
                Displayed at the bottom of your Contact Me panel (Instagram, Behance, YouTube, LinkedIn, etc.).
              </p>
            </div>
            <button type="button" class="btn btn--primary btn--sm" id="addSocialBtn">+ Add Link</button>
          </div>

          <div class="studio-preset-row" style="margin-bottom:0.9rem;">
            ${socialPresets
              .map(
                (sp, i) => `
                  <button type="button" class="studio-preset-btn" data-social-preset="${i}">
                    + ${escapeHtml(sp.label)}
                  </button>
                `,
              )
              .join('')}
          </div>

          <div class="studio-social-list" id="studioSocialList">
            ${
              p.socials.length > 0
                ? p.socials
                    .map(
                      (soc, idx) => `
                        <div class="studio-social-row">
                          <input
                            class="studio-input"
                            data-soc-field="label"
                            data-soc-idx="${idx}"
                            value="${escapeHtml(soc.label)}"
                            placeholder="Platform (e.g. Instagram)"
                          />
                          <input
                            class="studio-input"
                            data-soc-field="url"
                            data-soc-idx="${idx}"
                            value="${escapeHtml(soc.url)}"
                            placeholder="https://..."
                          />
                          <div style="display:flex; gap:0.35rem;">
                            <button type="button" class="icon-btn" data-soc-move="${idx}" data-dir="-1" ${idx === 0 ? 'disabled' : ''} aria-label="Move up">↑</button>
                            <button type="button" class="icon-btn" data-soc-move="${idx}" data-dir="1" ${idx === p.socials.length - 1 ? 'disabled' : ''} aria-label="Move down">↓</button>
                            <button type="button" class="icon-btn icon-btn--danger" data-soc-del="${idx}" aria-label="Delete link">✕</button>
                          </div>
                        </div>
                      `,
                    )
                    .join('')
                : '<p style="margin:0; font-size:0.85rem; color:var(--ink-secondary);">No social links yet.</p>'
            }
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

    studioBody.querySelectorAll('[data-st-move]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.stMove);
        const dir = Number(btn.dataset.dir);
        const target = idx + dir;
        if (target < 0 || target >= p.skillsTools.length) return;
        const [moved] = p.skillsTools.splice(idx, 1);
        p.skillsTools.splice(target, 0, moved);
        commitState(state, { rerenderPage: true });
        render();
      });
    });

    studioBody.querySelectorAll('[data-st-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.stToggle);
        const item = p.skillsTools[idx];
        if (!item) return;
        item.kind = item.kind === 'tool' ? 'skill' : 'tool';
        commitState(state, { rerenderPage: true });
        render();
        showToast(`${item.name} switched to ${item.kind === 'tool' ? 'Tool' : 'Skill'}!`);
      });
    });

    studioBody.querySelectorAll('[data-st-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.stDel);
        p.skillsTools.splice(idx, 1);
        commitState(state, { rerenderPage: true });
        render();
        showToast('Badge removed.');
      });
    });

    studioBody.querySelectorAll('[data-st-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = quickPresets[Number(btn.dataset.stPreset)];
        if (!preset) return;
        const existsIdx = p.skillsTools.findIndex(
          (it) => it.name.toLowerCase() === preset.name.toLowerCase(),
        );
        if (existsIdx >= 0) {
          p.skillsTools.splice(existsIdx, 1);
          showToast(`Removed ${preset.name}`);
        } else {
          p.skillsTools.push({ ...preset });
          showToast(`Added ${preset.icon} ${preset.name}!`);
        }
        commitState(state, { rerenderPage: true });
        render();
      });
    });

    studioBody.querySelectorAll('[data-st-emoji]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const iconInput = studioBody.querySelector('#stNewIcon');
        if (iconInput) iconInput.value = btn.dataset.stEmoji;
      });
    });

    studioBody.querySelectorAll('[data-st-color]').forEach((dot) => {
      dot.addEventListener('click', () => {
        studioBody.querySelectorAll('[data-st-color]').forEach((d) => d.classList.remove('is-selected'));
        dot.classList.add('is-selected');
        const colorInput = studioBody.querySelector('#stNewColor');
        if (colorInput) colorInput.value = dot.dataset.stColor;
      });
    });

    const addCustomSkillTool = () => {
      const nameEl = studioBody.querySelector('#stNewName');
      const kindEl = studioBody.querySelector('#stNewKind');
      const iconEl = studioBody.querySelector('#stNewIcon');
      const colorEl = studioBody.querySelector('#stNewColor');
      const name = (nameEl?.value || '').trim();
      if (!name) {
        showToast('Please enter a skill or tool name!');
        nameEl?.focus();
        return;
      }
      p.skillsTools.push({
        name,
        kind: kindEl?.value === 'tool' ? 'tool' : 'skill',
        icon: (iconEl?.value || '✦').trim() || '✦',
        color: colorEl?.value || '#b8f35b',
      });
      commitState(state, { rerenderPage: true });
      render();
      showToast(`Added ${name}!`);
    };

    studioBody.querySelector('#stAddCustomBtn')?.addEventListener('click', addCustomSkillTool);
    studioBody.querySelector('#stNewName')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addCustomSkillTool();
      }
    });

    studioBody.querySelector('#addSocialBtn')?.addEventListener('click', () => {
      p.socials.push({ label: 'New Platform', url: 'https://' });
      commitState(state, { rerenderPage: true });
      render();
      showToast('New social link added!');
    });

    studioBody.querySelectorAll('[data-social-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sp = socialPresets[Number(btn.dataset.socialPreset)];
        if (!sp) return;
        p.socials.push({ ...sp });
        commitState(state, { rerenderPage: true });
        render();
        showToast(`Added ${sp.label} link! Update your username URL.`);
      });
    });

    studioBody.querySelectorAll('[data-soc-field]').forEach((input) => {
      input.addEventListener('input', () => {
        const idx = Number(input.dataset.socIdx);
        const field = input.dataset.socField;
        if (p.socials[idx]) {
          p.socials[idx][field] = input.value;
          commitState(state, { rerenderPage: true });
        }
      });
    });

    studioBody.querySelectorAll('[data-soc-move]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.socMove);
        const dir = Number(btn.dataset.dir);
        const target = idx + dir;
        if (target < 0 || target >= p.socials.length) return;
        const [moved] = p.socials.splice(idx, 1);
        p.socials.splice(target, 0, moved);
        commitState(state, { rerenderPage: true });
        render();
      });
    });

    studioBody.querySelectorAll('[data-soc-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.socDel);
        p.socials.splice(idx, 1);
        commitState(state, { rerenderPage: true });
        render();
        showToast('Social link removed.');
      });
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