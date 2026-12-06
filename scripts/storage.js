/**
 * ============================================================================
 * STORAGE, IMAGE COMPRESSION & EXPORT HELPER
 * ============================================================================
 * Menyimpan draf editan Studio Mode di IndexedDB (kapasitas besar untuk foto
 * drag & drop) dengan fallback localStorage, serta menghasilkan file
 * `scripts/data.js` siap deploy ke Vercel.
 */

import {
  normalizeSkills,
  normalizeSocials,
  socialsFromLegacyLinks,
} from './site-content.js';

const DB_NAME = 'dkv_portfolio_studio_db';
const CHANNEL_NAME = 'dkv_portfolio_state';
const STORE_NAME = 'studio_state';
const STATE_KEY = 'active_portfolio_v1';
const LS_FALLBACK_KEY = 'dkv_portfolio_studio_fallback_v1';

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function loadPortfolioState(defaultState) {
  try {
    const db = await openDatabase();
    const saved = await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(STATE_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
    if (saved) return mergeWithDefaults(saved, defaultState);
  } catch {
    // Fallback to localStorage below
  }

  try {
    const raw = localStorage.getItem(LS_FALLBACK_KEY);
    if (raw) return mergeWithDefaults(JSON.parse(raw), defaultState);
  } catch {
    // Ignore parse errors
  }

  return structuredClone(defaultState);
}

export async function savePortfolioState(state) {
  try {
    const db = await openDatabase();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(state, STATE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    notifyStateChange();
    return true;
  } catch {
    try {
      localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(state));
      notifyStateChange();
      return true;
    } catch {
      return false;
    }
  }
}

function notifyStateChange() {
  try {
    if (!('BroadcastChannel' in window)) return;
    const channel = new BroadcastChannel(CHANNEL_NAME);
    channel.postMessage({ type: 'state-updated', at: Date.now() });
    channel.close();
  } catch {
    // BroadcastChannel not available — the next page load still reads IndexedDB
  }
}

/**
 * Halaman publik mendengarkan perubahan dari tab Studio Admin supaya kartu
 * Skills & Tools dan tautan sosial ikut ter-render ulang secara langsung.
 * Mengembalikan fungsi unsubscribe.
 */
export function subscribeToPortfolioState(callback) {
  try {
    if (!('BroadcastChannel' in window)) return () => {};
    const channel = new BroadcastChannel(CHANNEL_NAME);
    channel.onmessage = (event) => {
      if (event.data && event.data.type === 'state-updated') callback();
    };
    return () => channel.close();
  } catch {
    return () => {};
  }
}

export async function clearPortfolioState() {
  try {
    const db = await openDatabase();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(STATE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore
  }
  try {
    localStorage.removeItem(LS_FALLBACK_KEY);
  } catch {
    // Ignore
  }
}

function mergeWithDefaults(saved, defaults) {
  const savedProfile = saved.profile || {};

  /* Daftar sosial baru; data lama (profile.socialLinks) ikut dimigrasi. */
  let socials;
  if (Array.isArray(savedProfile.socials)) {
    socials = normalizeSocials(savedProfile.socials);
  } else if (savedProfile.socialLinks && typeof savedProfile.socialLinks === 'object') {
    socials = socialsFromLegacyLinks(savedProfile.socialLinks);
  } else {
    socials = structuredClone(defaults.profile.socials || []);
  }

  const mergedProfile = {
    ...defaults.profile,
    ...savedProfile,
    socials,
  };
  delete mergedProfile.socialLinks;

  return {
    profile: mergedProfile,
    projects: Array.isArray(saved.projects) ? saved.projects : structuredClone(defaults.projects),
    bento: {
      posterImage: saved.bento?.posterImage || defaults.bento.posterImage,
      squareImage: saved.bento?.squareImage || defaults.bento.squareImage,
      skills: Array.isArray(saved.bento?.skills)
        ? saved.bento.skills
        : structuredClone(defaults.bento.skills),
    },
    skills: Array.isArray(saved.skills)
      ? normalizeSkills(saved.skills)
      : structuredClone(defaults.skills || []),
  };
}

/**
 * Mengompres foto yang di-drag & drop agar ringan saat disimpan dan
 * tetap tajam saat diekspor ke data.js (maks lebar 1400px).
 */
export function compressImageFile(file, maxWidth = 1400, quality = 0.84) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('File harus berupa gambar (PNG, JPG, WebP, SVG).'));
      return;
    }

    // Jika SVG, baca langsung sebagai data URL tanpa rasterisasi
    if (file.type === 'image/svg+xml') {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Gagal membaca file SVG.'));
      reader.readAsDataURL(file);
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak didukung browser.'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const targetW = Math.round(img.width * scale);
        const targetH = Math.round(img.height * scale);

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, targetW, targetH);

        const webpUrl = canvas.toDataURL('image/webp', quality);
        if (webpUrl.startsWith('data:image/webp')) {
          resolve(webpUrl);
        } else {
          resolve(canvas.toDataURL('image/jpeg', quality));
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Menghasilkan file `scripts/data.js` lengkap siap timpa & deploy ke Vercel.
 */
export function buildDataJsSource(state, swatches, studioConfig) {
  const serialize = (val) => JSON.stringify(val, null, 2);

  return `/**
 * ============================================================================
 * DKV PORTFOLIO DATA — Exported from Studio Mode
 * ============================================================================
 * Replace scripts/data.js in your repository with this file, then push to
 * GitHub to auto-deploy on Vercel!
 * ============================================================================
 */

export const STUDIO_CONFIG = ${serialize(studioConfig)};

export const PORTFOLIO_PROFILE = ${serialize(state.profile)};

export const FEATURED_PROJECTS = ${serialize(state.projects)};

export const BENTO_SWATCHES = ${serialize(swatches)};

export const CORE_SKILLS = ${serialize(state.bento.skills)};

export const SKILLS_TOOLS = ${serialize(state.skills || [])};
`;
}

export function triggerDownload(filename, content) {
  const blob = new Blob([content], { type: 'application/javascript;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
