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
        showToast('Drop file gambar (.png, .jpg, .webp, .svg)');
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
     TAB 1: KARYA & BLOG STORY EDITOR
     ------------------------------------------------------------------------ */
  function renderProjectsTab(state) {
    const project = state.projects[selectedProjectIndex];

    studioBody.innerHTML = `
      <div class="studio-grid">
        <aside class="studio-panel">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:0.5rem;">
            <strong style="font-family:var(--font-display);">Daftar Karya (${state.projects.length})</strong>
            <button type="button" class="btn btn--primary btn--sm" id="addProjectBtn">+ Karya</button>
          </div>
          <p style="margin:0.45rem 0 0; font-size:0.78rem; color:var(--ink-secondary);">
            Drag ⋮⋮ untuk ubah urutan slide carousel.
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
                    <span class="drag-handle" title="Seret untuk urutkan">⋮⋮</span>
                    <span class="studio-project-item__star" title="${p.featured !== false ? 'Tampil di Highlight Depan' : 'Hanya di Halaman Semua Karya'}">${p.featured !== false ? '★' : '☆'}</span>
                    <span class="studio-project-item__title">${escapeHtml(p.title)}</span>
                    ${
                      state.projects.length > 1
                        ? `<button type="button" class="icon-btn icon-btn--danger" data-delete-proj="${idx}" aria-label="Hapus karya">✕</button>`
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
              : '<p>Belum ada karya. Klik "+ Karya" untuk mulai.</p>'
          }
        </section>
      </div>
    `;

    // Add new project
    studioBody.querySelector('#addProjectBtn')?.addEventListener('click', () => {
      const id = `karya-${Date.now()}`;
      state.projects.unshift({
        id,
        featured: true,
        title: 'Karya Baru Tanpa Judul',
        category: 'Branding & Visual',
        year: String(new Date().getFullYear()),
        client: 'Klien / Eksplorasi Pribadi',
        role: 'Visual Designer',
        tools: ['Figma', 'Illustrator'],
        cover: './assets/projects/project-01-cover.svg',
        summary: 'Ringkasan singkat karya yang tampil di kartu carousel.',
        blocks: [
          { type: 'heading', content: 'Cerita di Balik Proyek' },
          {
            type: 'text',
            content:
              'Tulis proses kreatif, tantangan desain, dan solusi visual yang Anda bangun di sini.',
          },
          {
            type: 'image',
            src: './assets/projects/gallery-detail-01.svg',
            caption: 'Drag & drop foto karya Anda ke kotak ini.',
          },
        ],
      });
      selectedProjectIndex = 0;
      commitState(state, { rerenderPage: true });
      render();
      showToast('Karya baru ditambahkan! Mulai tulis cerita atau drop foto.');
    });

    // Select, delete & drag-reorder projects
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
        showToast('Urutan proyek diperbarui!');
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
        showToast('Karya dihapus.');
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
          <label for="edTitle">Judul Karya</label>
          <input class="studio-input" id="edTitle" value="${escapeHtml(project.title)}" />
        </div>
        <div class="studio-field">
          <label for="edCategory">Kategori</label>
          <input class="studio-input" id="edCategory" value="${escapeHtml(project.category)}" />
        </div>
        <div class="studio-field">
          <label for="edClient">Klien</label>
          <input class="studio-input" id="edClient" value="${escapeHtml(project.client)}" />
        </div>
        <div class="studio-field">
          <label for="edYear">Tahun</label>
          <input class="studio-input" id="edYear" value="${escapeHtml(project.year)}" />
        </div>
        <div class="studio-field">
          <label for="edRole">Peran Pengerjaan</label>
          <input class="studio-input" id="edRole" value="${escapeHtml(project.role)}" />
        </div>
        <div class="studio-field">
          <label for="edTools">Tools (pisahkan koma)</label>
          <input class="studio-input" id="edTools" value="${escapeHtml((project.tools || []).join(', '))}" />
        </div>
        <div class="studio-field studio-field--full">
          <label class="studio-toggle-row" for="edFeatured">
            <span>★ Tampilkan di Carousel Highlight Halaman Depan (selain di Halaman Semua Karya)</span>
            <input type="checkbox" id="edFeatured" ${project.featured !== false ? 'checked' : ''} />
          </label>
        </div>
        <div class="studio-field studio-field--full">
          <label for="edSummary">Ringkasan Kartu Carousel</label>
          <textarea class="studio-textarea" id="edSummary" style="min-height:66px;">${escapeHtml(project.summary)}</textarea>
        </div>
        <div class="studio-field studio-field--full">
          <label>Cover Karya (Rasio 16:10 — Drag &amp; Drop Foto di Sini)</label>
          <div class="studio-dropzone" id="coverDropzone">
            <img class="studio-dropzone__preview" src="${escapeHtml(project.cover)}" alt="Cover preview" />
            <div class="studio-dropzone__hint">Seret &amp; lepas gambar ke sini, atau klik untuk pilih file</div>
            <div class="studio-dropzone__sub">Otomatis dikompres agar ringan di Vercel</div>
          </div>
        </div>
      </div>

      <hr style="border:none; border-top:1px solid rgba(20,20,24,0.12); margin:1.25rem 0;" />

      <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.6rem; margin-bottom:0.85rem;">
        <div>
          <strong style="font-family:var(--font-display); font-size:1.08rem;">Isi Cerita Blog (${blocks.length} Blok)</strong>
          <p style="margin:0.15rem 0 0; font-size:0.8rem; color:var(--ink-secondary);">
            Susun narasi dan foto sesuka hati. Drag ⋮⋮ untuk tukar posisi blok!
          </p>
        </div>
        <div class="story-builder-toolbar" style="margin:0;">
          <button type="button" class="btn btn--secondary btn--sm" data-add-block="heading">+ Subjudul</button>
          <button type="button" class="btn btn--secondary btn--sm" data-add-block="text">+ Paragraf</button>
          <button type="button" class="btn btn--secondary btn--sm" data-add-block="image">+ Foto</button>
          <button type="button" class="btn btn--secondary btn--sm" data-add-block="quote">+ Kutipan</button>
        </div>
      </div>

      <div class="studio-dropzone" id="multiPhotoDropzone" style="margin-bottom:1rem; padding:0.85rem;">
        <div class="studio-dropzone__hint">📸 Drag &amp; Drop 1 atau banyak foto sekaligus ke sini untuk langsung jadi blok foto blog!</div>
      </div>

      <div class="story-blocks-list" id="storyBlocksList">
        ${blocks.map((block, bIdx) => renderBlockEditorHTML(block, bIdx, blocks.length)).join('')}
      </div>
    `;
  }

  function renderBlockEditorHTML(block, idx, total) {
    const labels = {
      heading: 'Subjudul',
      text: 'Paragraf Cerita',
      image: 'Foto & Caption',
      quote: 'Kutipan / Highlight',
    };

    let bodyHtml = '';
    if (block.type === 'heading') {
      bodyHtml = `
        <input
          class="studio-input"
          data-block-field="content"
          data-block-idx="${idx}"
          value="${escapeHtml(block.content || '')}"
          placeholder="Tulis subjudul bagian..."
        />
      `;
    } else if (block.type === 'text' || block.type === 'quote') {
      bodyHtml = `
        <textarea
          class="studio-textarea"
          data-block-field="content"
          data-block-idx="${idx}"
          placeholder="Tulis cerita atau kutipan..."
        >${escapeHtml(block.content || '')}</textarea>
      `;
    } else if (block.type === 'image') {
      bodyHtml = `
        <div class="studio-dropzone" data-block-dropzone="${idx}">
          <img class="studio-dropzone__preview" src="${escapeHtml(block.src || './assets/projects/gallery-detail-01.svg')}" alt="Preview blok foto" />
          <div class="studio-dropzone__hint">Drag &amp; drop foto baru atau klik untuk ganti gambar</div>
        </div>
        <input
          class="studio-input"
          data-block-field="caption"
          data-block-idx="${idx}"
          value="${escapeHtml(block.caption || '')}"
          placeholder="Tulis keterangan / caption foto..."
        />
      `;
    }

    return `
      <div class="story-block-editor" data-block-row="${idx}">
        <div class="story-block-editor__head">
          <div style="display:flex; align-items:center; gap:0.5rem;">
            <span class="drag-handle" data-block-handle="${idx}" title="Seret untuk pindahkan posisi">⋮⋮</span>
            <span class="story-block-editor__kind">${labels[block.type] || block.type}</span>
          </div>
          <div style="display:flex; gap:0.35rem;">
            <button type="button" class="icon-btn" data-move-block="${idx}" data-dir="-1" ${idx === 0 ? 'disabled' : ''} aria-label="Pindah naik">↑</button>
            <button type="button" class="icon-btn" data-move-block="${idx}" data-dir="1" ${idx === total - 1 ? 'disabled' : ''} aria-label="Pindah turun">↓</button>
            <button type="button" class="icon-btn icon-btn--danger" data-del-block="${idx}" aria-label="Hapus blok">✕</button>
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
      if (sidebarTitle) sidebarTitle.textContent = val || 'Tanpa Judul';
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
          ? 'Ditampilkan di Highlight Depan & Halaman Semua Karya!'
          : 'Dipindahkan ke arsip Halaman Semua Karya saja.',
      );
    });

    // Cover image dropzone
    bindDropzone(studioBody.querySelector('#coverDropzone'), {
      multiple: false,
      onFiles: async ([file]) => {
        try {
          project.cover = await compressImageFile(file);
          commitState(state, { rerenderPage: true });
          render();
          showToast('Cover proyek diperbarui!');
        } catch (err) {
          showToast(err.message);
        }
      },
    });

    // Multi-photo dropzone for instant blog image blocks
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
              caption: cleanName || 'Dokumentasi visual karya',
            });
          } catch {
            // Skip invalid image
          }
        }
        commitState(state, { rerenderPage: true });
        render();
        showToast(`${files.length} foto ditambahkan ke cerita blog!`);
      },
    });

    // Add block buttons
    studioBody.querySelectorAll('[data-add-block]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const type = btn.dataset.addBlock;
        project.blocks = project.blocks || [];
        if (type === 'heading') {
          project.blocks.push({ type: 'heading', content: 'Subjudul Cerita Baru' });
        } else if (type === 'text') {
          project.blocks.push({ type: 'text', content: 'Tulis cerita proses kreatif Anda di sini...' });
        } else if (type === 'quote') {
          project.blocks.push({ type: 'quote', content: 'Kutipan atau insight penting dari proyek ini.' });
        } else if (type === 'image') {
          project.blocks.push({
            type: 'image',
            src: './assets/projects/gallery-detail-01.svg',
            caption: 'Keterangan gambar proyek',
          });
        }
        commitState(state, { rerenderPage: true });
        render();
      });
    });

    // Block text inputs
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

    // Per-block image dropzones
    studioBody.querySelectorAll('[data-block-dropzone]').forEach((zone) => {
      const bIdx = Number(zone.dataset.blockDropzone);
      bindDropzone(zone, {
        multiple: false,
        onFiles: async ([file]) => {
          try {
            project.blocks[bIdx].src = await compressImageFile(file);
            commitState(state, { rerenderPage: false });
            render();
            showToast('Foto blok diperbarui!');
          } catch (err) {
            showToast(err.message);
          }
        },
      });
    });

    // Move & Delete block buttons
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

    // Drag & drop reorder for story blocks (only activates via drag handle so typing stays smooth)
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
          showToast('Urutan blok cerita diubah!');
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     TAB 2: PROFIL & HERO EDITOR
     ------------------------------------------------------------------------ */
  function renderProfileTab(state) {
    const p = state.profile;
    studioBody.innerHTML = `
      <div class="studio-panel" style="max-width:860px; margin-inline:auto;">
        <h3 style="margin-top:0; font-family:var(--font-display);">Edit Profil, Hero &amp; Kontak</h3>
        <div class="studio-form-grid">
          <div class="studio-field">
            <label for="profName">Nama Desainer</label>
            <input class="studio-input" id="profName" value="${escapeHtml(p.name)}" />
          </div>
          <div class="studio-field">
            <label for="profMark">Inisial Badge</label>
            <input class="studio-input" id="profMark" maxlength="4" value="${escapeHtml(p.brandMark)}" />
          </div>
          <div class="studio-field">
            <label for="profRole">Peran / Gelar</label>
            <input class="studio-input" id="profRole" value="${escapeHtml(p.role)}" />
          </div>
          <div class="studio-field">
            <label for="profLocation">Lokasi</label>
            <input class="studio-input" id="profLocation" value="${escapeHtml(p.location)}" />
          </div>
          <div class="studio-field">
            <label for="profEmail">Email Kontak</label>
            <input class="studio-input" id="profEmail" value="${escapeHtml(p.email)}" />
          </div>
          <div class="studio-field">
            <label for="profWa">Nomor WhatsApp (628xxx)</label>
            <input class="studio-input" id="profWa" value="${escapeHtml(p.whatsappNumber)}" />
          </div>
          <div class="studio-field">
            <label for="profHighlight">Kata Sorotan Hero</label>
            <input class="studio-input" id="profHighlight" value="${escapeHtml(p.heroHeadlineHighlight)}" />
          </div>
          <div class="studio-field">
            <label for="profAvail">Status Ketersediaan</label>
            <input class="studio-input" id="profAvail" value="${escapeHtml(p.availability)}" />
          </div>
          <div class="studio-field studio-field--full">
            <label for="profHeroDesc">Deskripsi Hero</label>
            <textarea class="studio-textarea" id="profHeroDesc">${escapeHtml(p.heroDescription)}</textarea>
          </div>
          <div class="studio-field studio-field--full">
            <label for="profBio">Bio Bagian Tentang Saya</label>
            <textarea class="studio-textarea" id="profBio">${escapeHtml(p.aboutBio)}</textarea>
          </div>
          <div class="studio-field studio-field--full">
            <label>Foto Profil Desainer (Rasio 3:4 — Drag &amp; Drop)</label>
            <div class="studio-dropzone" id="portraitDropzone">
              <img class="studio-dropzone__preview" style="max-width:220px; margin-inline:auto;" src="${escapeHtml(p.portrait.src)}" alt="Preview foto profil" />
              <div class="studio-dropzone__hint">Drag &amp; drop foto profil baru atau klik di sini</div>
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
          showToast('Foto profil diperbarui!');
        } catch (err) {
          showToast(err.message);
        }
      },
    });
  }

  /* ------------------------------------------------------------------------
     TAB 3: BENTO & FOTO EKSPERIMEN
     ------------------------------------------------------------------------ */
  function renderBentoTab(state) {
    studioBody.innerHTML = `
      <div class="studio-panel" style="max-width:860px; margin-inline:auto;">
        <h3 style="margin-top:0; font-family:var(--font-display);">Kustomisasi Foto Bento &amp; Keahlian</h3>
        <div class="studio-form-grid">
          <div class="studio-field">
            <label>Poster Lab Bento (Rasio 4:5)</label>
            <div class="studio-dropzone" id="bentoPosterDropzone">
              <img class="studio-dropzone__preview" src="${escapeHtml(state.bento.posterImage)}" alt="Preview poster bento" />
              <div class="studio-dropzone__hint">Drag &amp; drop poster (4:5)</div>
            </div>
          </div>
          <div class="studio-field">
            <label>Visual Lab Persegi (Rasio 1:1)</label>
            <div class="studio-dropzone" id="bentoSquareDropzone">
              <img class="studio-dropzone__preview" src="${escapeHtml(state.bento.squareImage)}" alt="Preview persegi bento" />
              <div class="studio-dropzone__hint">Drag &amp; drop karya persegi (1:1)</div>
            </div>
          </div>
          <div class="studio-field studio-field--full">
            <label for="bentoSkillsInput">Daftar Keahlian (pisahkan koma)</label>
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
        showToast('Poster Bento diperbarui!');
      },
    });

    bindDropzone(studioBody.querySelector('#bentoSquareDropzone'), {
      multiple: false,
      onFiles: async ([file]) => {
        state.bento.squareImage = await compressImageFile(file, 1000);
        commitState(state, { rerenderPage: true });
        render();
        showToast('Gambar Bento 1:1 diperbarui!');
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
     TOP BAR ACTIONS
     ------------------------------------------------------------------------ */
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
    showToast('File data.js diunduh! Timpa ke folder scripts/data.js lalu push ke GitHub/Vercel.');
  });

  resetBtn?.addEventListener('click', async () => {
    await onResetDefaults();
    selectedProjectIndex = 0;
    render();
    showToast('Konten dikembalikan ke template awal.');
  });

  return { open, close };
}
