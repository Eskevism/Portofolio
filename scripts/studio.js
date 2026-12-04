import {
  compressImageFile,
  buildDataJsSource,
  triggerDownload,
} from './storage.js';
import {
  escapeHtml,
  SKILL_ICON_PRESETS,
  SOCIAL_PLATFORMS,
  renderSkillToolIcon,
} from './shared.js';

/**
 * ============================================================================
 * STUDIO MODE CONTROLLER — Drag & Drop Blog, Skills & Tools, & Socials CMS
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
    if (!Array.isArray(state.skillsTools)) {
      state.skillsTools = [];
    }
    if (selectedSkillIndex >= state.skillsTools.length) {
      selectedSkillIndex = Math.max(0, state.skillsTools.length - 1);
    }

    if (activeTab === 'projects') {
      renderProjectsTab(state);
    } else if (activeTab === 'skills') {
      renderSkillsToolsTab(state);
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
     TAB 2: SKILLS & TOOLS MANAGER (CRUD + Reorder + Icon/Image Picker)
     ------------------------------------------------------------------------ */
  function renderSkillsToolsTab(state) {
    const items = state.skillsTools || [];
    const activeItem = items[selectedSkillIndex];

    studioBody.innerHTML = `
      <div class="studio-grid">
        <aside class="studio-panel">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:0.5rem;">
            <strong style="font-family:var(--font-display);">Skills &amp; Tools (${items.length})</strong>
            <button type="button" class="btn btn--primary btn--sm" id="addSkillToolBtn">+ Add Item</button>
          </div>
          <p style="margin:0.45rem 0 0; font-size:0.78rem; color:var(--ink-secondary);">
            Drag ⋮⋮ to reorder how cards appear in the About Me section.
          </p>
          <div class="studio-project-list" id="studioSkillsList">
            ${
              items.length === 0
                ? '<p style="font-size:0.85rem; color:var(--ink-secondary); margin:0.5rem 0;">No items yet. Click "+ Add Item" to create one.</p>'
                : items
                    .map(
                      (item, idx) => `
                        <div
                          class="studio-project-item ${idx === selectedSkillIndex ? 'is-selected' : ''}"
                          data-skill-idx="${idx}"
                          draggable="true"
                        >
                          <span class="drag-handle" title="Drag to reorder">⋮⋮</span>
                          <span class="studio-skill-thumb">${renderSkillToolIcon(item)}</span>
                          <span class="studio-project-item__title">${escapeHtml(item.name || 'Untitled')}</span>
                          <button type="button" class="icon-btn icon-btn--danger" data-delete-skill="${idx}" aria-label="Delete skill or tool">✕</button>
                        </div>
                      `,
                    )
                    .join('')
            }
          </div>
        </aside>

        <section class="studio-panel" id="skillEditorPane">
          ${
            activeItem
              ? renderSkillToolEditorHTML(activeItem, selectedSkillIndex, items.length)
              : '<p style="margin:0;">Select or create a Skill / Tool item to customize its name and icon.</p>'
          }
        </section>
      </div>
    `;

    studioBody.querySelector('#addSkillToolBtn')?.addEventListener('click', () => {
      const nextItem = {
        id: `st-${Date.now()}`,
        name: 'New Skill or Tool',
        iconType: 'preset',
        iconKey: 'sparkles',
        customIcon: '',
      };
      state.skillsTools.push(nextItem);
      selectedSkillIndex = state.skillsTools.length - 1;
      commitState(state, { immediate: true });
      render();
      showToast('New Skill & Tool card added!');
    });

    let draggedSkillIdx = null;
    studioBody.querySelectorAll('[data-skill-idx]').forEach((row) => {
      const idx = Number(row.dataset.skillIdx);

      row.addEventListener('click', (e) => {
        if (e.target.closest('[data-delete-skill]')) return;
        selectedSkillIndex = idx;
        render();
      });

      row.addEventListener('dragstart', () => {
        draggedSkillIdx = idx;
      });
      row.addEventListener('dragover', (e) => {
        e.preventDefault();
        row.classList.add('is-drag-over');
      });
      row.addEventListener('dragleave', () => {
        row.classList.remove('is-drag-over');
      });
      row.addEventListener('drop', (e) => {
        e.preventDefault();
        row.classList.remove('is-drag-over');
        if (draggedSkillIdx === null || draggedSkillIdx === idx) return;
        const [moved] = state.skillsTools.splice(draggedSkillIdx, 1);
        state.skillsTools.splice(idx, 0, moved);
        selectedSkillIndex = idx;
        draggedSkillIdx = null;
        commitState(state, { immediate: true });
        render();
        showToast('Skills & Tools order updated!');
      });
    });

    studioBody.querySelectorAll('[data-delete-skill]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const delIdx = Number(btn.dataset.deleteSkill);
        state.skillsTools.splice(delIdx, 1);
        selectedSkillIndex = Math.max(0, selectedSkillIndex - 1);
        commitState(state, { immediate: true });
        render();
        showToast('Skill / Tool deleted.');
      });
    });

    if (activeItem) {
      wireSkillToolEditorEvents(state, activeItem);
    }
  }

  function renderSkillToolEditorHTML(item, idx, total) {
    const isCustomImg = item.iconType === 'image' && item.customIcon;
    return `
      <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.75rem; margin-bottom:1rem;">
        <h3 style="margin:0; font-family:var(--font-display);">Edit Skill / Tool Card</h3>
        <div style="display:flex; gap:0.4rem;">
          <button type="button" class="icon-btn" data-move-skill="-1" ${idx === 0 ? 'disabled' : ''}>↑ Move Up</button>
          <button type="button" class="icon-btn" data-move-skill="1" ${idx === total - 1 ? 'disabled' : ''}>↓ Move Down</button>
        </div>
      </div>

      <div style="margin-bottom:1.15rem;">
        <span style="display:block; font-family:var(--font-mono); font-size:0.72rem; font-weight:700; text-transform:uppercase; color:var(--ink-secondary); margin-bottom:0.45rem;">
          Live Public Card Preview
        </span>
        <div class="skill-tool-card" style="max-width:340px;" id="skillLivePreviewCard">
          <div class="skill-tool-card__icon" id="skillLivePreviewIcon">${renderSkillToolIcon(item)}</div>
          <span class="skill-tool-card__name" id="skillLivePreviewName">${escapeHtml(item.name || 'Untitled')}</span>
        </div>
      </div>

      <div class="studio-form-grid">
        <div class="studio-field studio-field--full">
          <label for="skillNameInput">Skill / Tool Name</label>
          <input
            class="studio-input"
            id="skillNameInput"
            value="${escapeHtml(item.name || '')}"
            placeholder="e.g. Adobe Illustrator, Brand Identity, Motion Design"
          />
        </div>

        <div class="studio-field studio-field--full">
          <label>Choose Built-in Icon</label>
          <div class="studio-icon-picker-grid" id="skillIconPicker">
            ${SKILL_ICON_PRESETS.map(
              (preset) => `
                <button
                  type="button"
                  class="studio-icon-choice ${!isCustomImg && item.iconKey === preset.key ? 'is-selected' : ''}"
                  data-preset-icon="${escapeHtml(preset.key)}"
                >
                  ${preset.svg}
                  <span>${escapeHtml(preset.label)}</span>
                </button>
              `,
            ).join('')}
          </div>
        </div>

        <div class="studio-field studio-field--full">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:0.5rem;">
            <label style="margin:0;">Or Upload Custom Logo / Image (Optional)</label>
            ${
              isCustomImg
                ? '<button type="button" class="btn btn--secondary btn--sm" id="removeSkillCustomImgBtn">Use Built-in Icon Instead</button>'
                : ''
            }
          </div>
          <div class="studio-dropzone" id="skillIconDropzone">
            ${
              isCustomImg
                ? `<img class="studio-dropzone__preview" style="max-width:96px; max-height:96px; margin-inline:auto; object-fit:contain;" src="${escapeHtml(item.customIcon)}" alt="Custom skill logo" />`
                : ''
            }
            <div class="studio-dropzone__hint">Drag &amp; drop a PNG, SVG, or WebP logo here, or click to upload</div>
            <div class="studio-dropzone__sub">Overrides the built-in icon for this card</div>
          </div>
        </div>
      </div>

      <div class="studio-save-bar">
        <span class="studio-save-note">Changes auto-save locally. Click Save to commit immediately, or Export data.js for Vercel.</span>
        <button type="button" class="btn btn--primary btn--sm" id="saveSkillsToolsBtn">
          ✓ Save Skills &amp; Tools
        </button>
      </div>
    `;
  }

  function wireSkillToolEditorEvents(state, item) {
    const nameInput = studioBody.querySelector('#skillNameInput');
    const previewName = studioBody.querySelector('#skillLivePreviewName');
    const previewIcon = studioBody.querySelector('#skillLivePreviewIcon');

    nameInput?.addEventListener('input', () => {
      item.name = nameInput.value;
      if (previewName) previewName.textContent = item.name || 'Untitled';
      const sidebarTitle = studioBody.querySelector(
        `[data-skill-idx="${selectedSkillIndex}"] .studio-project-item__title`,
      );
      if (sidebarTitle) sidebarTitle.textContent = item.name || 'Untitled';
      commitState(state, { immediate: false });
    });

    studioBody.querySelectorAll('[data-preset-icon]').forEach((btn) => {
      btn.addEventListener('click', () => {
        item.iconType = 'preset';
        item.iconKey = btn.dataset.presetIcon;
        item.customIcon = '';
        commitState(state, { immediate: true });
        render();
        showToast('Icon updated!');
      });
    });

    studioBody.querySelector('#removeSkillCustomImgBtn')?.addEventListener('click', () => {
      item.iconType = 'preset';
      item.iconKey = item.iconKey || 'palette';
      item.customIcon = '';
      commitState(state, { immediate: true });
      render();
      showToast('Switched back to built-in icon.');
    });

    bindDropzone(studioBody.querySelector('#skillIconDropzone'), {
      multiple: false,
      onFiles: async ([file]) => {
        try {
          item.customIcon = await compressImageFile(file, 400, 0.9);
          item.iconType = 'image';
          if (previewIcon) previewIcon.innerHTML = renderSkillToolIcon(item);
          commitState(state, { immediate: true });
          render();
          showToast('Custom logo uploaded!');
        } catch (err) {
          showToast(err.message);
        }
      },
    });

    studioBody.querySelectorAll('[data-move-skill]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dir = Number(btn.dataset.moveSkill);
        const target = selectedSkillIndex + dir;
        if (target < 0 || target >= state.skillsTools.length) return;
        const [moved] = state.skillsTools.splice(selectedSkillIndex, 1);
        state.skillsTools.splice(target, 0, moved);
        selectedSkillIndex = target;
        commitState(state, { immediate: true });
        render();
      });
    });

    studioBody.querySelector('#saveSkillsToolsBtn')?.addEventListener('click', async () => {
      await commitState(state, { immediate: true });
      showToast('Skills & Tools saved! Public About Me page updated.');
    });
  }

  /* ------------------------------------------------------------------------
     TAB 3: PROFILE, HERO & SOCIAL MEDIA LINKS EDITOR
     ------------------------------------------------------------------------ */
  function renderProfileTab(state) {
    const p = state.profile;
    const links = p.socialLinks || {};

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

        <hr style="border:none; border-top:1px solid rgba(128,128,140,0.24); margin:1.35rem 0;" />

        <div style="margin-bottom:0.85rem;">
          <h3 style="margin:0 0 0.25rem; font-family:var(--font-display);">Social Media Links (About Me)</h3>
          <p style="margin:0; font-size:0.84rem; color:var(--ink-secondary);">
            Leave any URL blank to automatically hide that platform from the public About Me section.
          </p>
        </div>

        <div class="studio-social-grid">
          ${SOCIAL_PLATFORMS.map(
            (platform) => `
              <div class="studio-social-field">
                <label class="studio-social-label" for="socialUrl_${escapeHtml(platform.key)}">
                  ${platform.svg}
                  <span>${escapeHtml(platform.label)} URL</span>
                </label>
                <input
                  type="url"
                  class="studio-input"
                  id="socialUrl_${escapeHtml(platform.key)}"
                  data-social-key="${escapeHtml(platform.key)}"
                  value="${escapeHtml(links[platform.key] || '')}"
                  placeholder="${escapeHtml(platform.placeholder)}"
                />
              </div>
            `,
          ).join('')}
        </div>

        <div class="studio-save-bar">
          <span class="studio-save-note">All profile &amp; social link updates share the main portfolio state.</span>
          <button type="button" class="btn btn--primary btn--sm" id="saveProfileSocialsBtn">
            ✓ Save Profile &amp; Social Links
          </button>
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

    state.profile.socialLinks = state.profile.socialLinks || {};
    studioBody.querySelectorAll('[data-social-key]').forEach((input) => {
      input.addEventListener('input', () => {
        const key = input.dataset.socialKey;
        state.profile.socialLinks[key] = input.value.trim();
        commitState(state, { immediate: false });
      });
    });

    studioBody.querySelector('#saveProfileSocialsBtn')?.addEventListener('click', async () => {
      studioBody.querySelectorAll('[data-social-key]').forEach((input) => {
        const key = input.dataset.socialKey;
        state.profile.socialLinks[key] = input.value.trim();
      });
      await commitState(state, { immediate: true });
      showToast('Profile & Social Media Links saved!');
    });

    bindDropzone(studioBody.querySelector('#portraitDropzone'), {
      multiple: false,
      onFiles: async ([file]) => {
        try {
          state.profile.portrait.src = await compressImageFile(file, 1000);
          commitState(state, { immediate: true });
          render();
          showToast('Portrait photo updated!');
        } catch (err) {
          showToast(err.message);
        }
      },
    });
  }

  /* ------------------------------------------------------------------------
     TAB 4: BENTO & MEDIA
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
            <label for="bentoSkillsInput">Hero Sticker Skills List (comma separated)</label>
            <input class="studio-input" id="bentoSkillsInput" value="${escapeHtml(state.bento.skills.join(', '))}" />
          </div>
        </div>
      </div>
    `;

    bindDropzone(studioBody.querySelector('#bentoPosterDropzone'), {
      multiple: false,
      onFiles: async ([file]) => {
        state.bento.posterImage = await compressImageFile(file, 1000);
        commitState(state, { immediate: true });
        render();
        showToast('Bento poster updated!');
      },
    });

    bindDropzone(studioBody.querySelector('#bentoSquareDropzone'), {
      multiple: false,
      onFiles: async ([file]) => {
        state.bento.squareImage = await compressImageFile(file, 1000);
        commitState(state, { immediate: true });
        render();
        showToast('Bento 1:1 visual updated!');
      },
    });

    studioBody.querySelector('#bentoSkillsInput')?.addEventListener('input', (e) => {
      state.bento.skills = e.target.value
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      commitState(state, { immediate: false });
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
    selectedSkillIndex = 0;
    render();
    showToast('Restored to default template.');
  });

  return { open, close };
}