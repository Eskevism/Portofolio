import {
  STUDIO_CONFIG,
  PORTFOLIO_PROFILE,
  FEATURED_PROJECTS,
  BENTO_SWATCHES,
  CORE_SKILLS,
} from './data.js';
import {
  loadPortfolioState,
  savePortfolioState,
  clearPortfolioState,
} from './storage.js';
import { showToast, createBlogModal } from './shared.js';
import { createStudioController } from './studio.js';

const DEFAULT_STATE = {
  profile: PORTFOLIO_PROFILE,
  projects: FEATURED_PROJECTS,
  bento: {
    posterImage: './assets/experiments/exp-poster.svg',
    squareImage: './assets/experiments/exp-square.svg',
    skills: CORE_SKILLS,
  },
};

const gateEl = document.getElementById('adminGate');
const gateContent = document.getElementById('adminGateContent');
const workspaceEl = document.getElementById('adminWorkspace');
const logoutBtn = document.getElementById('adminLogoutBtn');

function isLocalEnvironment() {
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1' || host === '';
}

function renderLockedNotice() {
  gateContent.innerHTML = `
    <span class="section-eyebrow" style="margin-bottom:0.85rem;">Keamanan Vercel Aktif</span>
    <h1 class="section-title" style="font-size:1.75rem; margin-bottom:0.75rem;">
      🔒 Studio Editor Terkunci
    </h1>
    <p style="margin:0 0 1rem; color:var(--ink-secondary); font-size:0.95rem;">
      Demi keamanan, editor dinonaktifkan otomatis di server publik karena
      <code>ADMIN_PASSWORD</code> belum diatur di Vercel. Orang lain tidak dapat mengakses
      atau mengubah editor ini.
    </p>
    <div style="padding:0.9rem 1rem; border-radius:14px; background:var(--bg-surface-muted); border:var(--border-ink); font-size:0.85rem; margin-bottom:1.25rem;">
      <strong>Cara mengaktifkan login admin di Vercel:</strong>
      <ol style="margin:0.4rem 0 0; padding-left:1.2rem; display:grid; gap:0.3rem;">
        <li>Buka Dashboard Vercel → Project → <strong>Settings → Environment Variables</strong>.</li>
        <li>Tambahkan variabel <code>ADMIN_PASSWORD</code> dengan kata sandi rahasia Anda.</li>
        <li>Lakukan <strong>Redeploy</strong>, lalu buka kembali halaman <code>/admin</code> ini.</li>
      </ol>
    </div>
    <a href="./index.html" class="btn btn--primary" style="width:100%;">← Kembali ke Portofolio</a>
  `;
}

function renderPasswordLogin(onAuthenticated) {
  gateContent.innerHTML = `
    <span class="section-eyebrow" style="margin-bottom:0.85rem;">Studio Admin</span>
    <h1 class="section-title" style="font-size:1.75rem; margin-bottom:0.5rem;">
      🔐 Masuk sebagai Pemilik
    </h1>
    <p style="margin:0 0 1.25rem; color:var(--ink-secondary); font-size:0.92rem;">
      Masukkan password admin yang Anda simpan di Vercel Environment Variables.
    </p>
    <form id="adminLoginForm" style="display:grid; gap:0.9rem;">
      <div class="studio-field">
        <label for="adminPassInput">Password Admin</label>
        <input
          type="password"
          id="adminPassInput"
          class="studio-input"
          placeholder="••••••••"
          required
          autocomplete="current-password"
        />
      </div>
      <p id="adminLoginError" style="margin:0; color:var(--accent-coral); font-size:0.84rem; font-weight:700;" hidden></p>
      <button type="submit" class="btn btn--primary" style="width:100%;">Masuk ke Studio Editor →</button>
      <a href="./index.html" class="btn btn--secondary btn--sm" style="width:100%;">← Kembali ke Portofolio</a>
    </form>
  `;

  const form = document.getElementById('adminLoginForm');
  const input = document.getElementById('adminPassInput');
  const errEl = document.getElementById('adminLoginError');
  input?.focus();

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    errEl.hidden = true;
    try {
      const res = await fetch('/api/studio-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: input.value }),
      });
      const data = await res.json();
      if (!res.ok || !data.authenticated) {
        errEl.textContent = data.error || 'Password salah.';
        errEl.hidden = false;
        return;
      }
      await onAuthenticated(true);
    } catch {
      errEl.textContent = 'Gagal menghubungi server autentikasi Vercel.';
      errEl.hidden = false;
    }
  });
}

async function startStudioWorkspace(showLogout) {
  gateEl.hidden = true;
  gateEl.style.display = 'none';
  workspaceEl.hidden = false;

  if (showLogout && logoutBtn) {
    logoutBtn.hidden = false;
    logoutBtn.addEventListener('click', async () => {
      await fetch('/api/studio-auth', { method: 'DELETE' }).catch(() => {});
      window.location.reload();
    });
  }

  let appState = await loadPortfolioState(DEFAULT_STATE);
  let saveTimer = null;

  const blogModal = createBlogModal({
    getAllProjects: () => appState.projects,
  });

  const studioCtrl = createStudioController({
    getState: () => appState,
    commitState: (nextState) => {
      appState = nextState;
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => {
        savePortfolioState(appState);
      }, 150);
    },
    onResetDefaults: async () => {
      await clearPortfolioState();
      appState = structuredClone(DEFAULT_STATE);
    },
    onPreviewProject: (proj) => blogModal.openProject(proj),
    swatches: BENTO_SWATCHES,
    studioConfig: STUDIO_CONFIG,
    showToast,
  });

  studioCtrl.open(0);
}

document.addEventListener('DOMContentLoaded', async () => {
  if (isLocalEnvironment()) {
    await startStudioWorkspace(false);
    return;
  }

  try {
    const res = await fetch('/api/studio-auth', { cache: 'no-store' });
    if (!res.ok) {
      renderLockedNotice();
      return;
    }
    const status = await res.json();
    if (status.mode === 'disabled') {
      renderLockedNotice();
      return;
    }
    if (status.authenticated) {
      await startStudioWorkspace(true);
      return;
    }
    renderPasswordLogin(startStudioWorkspace);
  } catch {
    renderLockedNotice();
  }
});
