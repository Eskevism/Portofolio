/**
 * ============================================================================
 * STORAGE, IMAGE COMPRESSION & EXPORT HELPER
 * ============================================================================
 * Menyimpan draf editan Studio Mode di IndexedDB (kapasitas besar untuk foto
 * drag & drop) dengan fallback localStorage, serta menghasilkan file
 * `scripts/data.js` siap deploy ke Vercel.
 */

const DB_NAME = 'dkv_portfolio_studio_db';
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
    return true;
  } catch {
    try {
      localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(state));
      return true;
    } catch {
      return false;
    }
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

function normalizeSocialLinks(savedProfile = {}, defaultProfile = {}) {
  const defaultLinks = defaultProfile.socialLinks || {
    instagram: '',
    tiktok: '',
    linkedin: '',
    behance: '',
  };

  if (savedProfile.socialLinks && typeof savedProfile.socialLinks === 'object') {
    return {
      instagram: savedProfile.socialLinks.instagram ?? defaultLinks.instagram ?? '',
      tiktok: savedProfile.socialLinks.tiktok ?? defaultLinks.tiktok ?? '',
      linkedin: savedProfile.socialLinks.linkedin ?? defaultLinks.linkedin ?? '',
      behance: savedProfile.socialLinks.behance ?? defaultLinks.behance ?? '',
    };
  }

  if (Array.isArray(savedProfile.socials)) {
    const findUrl = (key) => {
      const match = savedProfile.socials.find(
        (s) => String(s.label || '').toLowerCase() === key,
      );
      return match?.url || '';
    };
    return {
      instagram: findUrl('instagram') || defaultLinks.instagram || '',
      tiktok: findUrl('tiktok') || defaultLinks.tiktok || '',
      linkedin: findUrl('linkedin') || defaultLinks.linkedin || '',
      behance: findUrl('behance') || defaultLinks.behance || '',
    };
  }

  return { ...defaultLinks };
}

function mergeWithDefaults(saved, defaults) {
  const mergedProfile = {
    ...defaults.profile,
    ...(saved.profile || {}),
    socialLinks: normalizeSocialLinks(saved.profile, defaults.profile),
  };

  return {
    profile: mergedProfile,
    skillsTools: Array.isArray(saved.skillsTools)
      ? saved.skillsTools
      : structuredClone(defaults.skillsTools || []),
    projects: Array.isArray(saved.projects)
      ? saved.projects
      : structuredClone(defaults.projects),
    bento: {
      posterImage: saved.bento?.posterImage || defaults.bento.posterImage,
      squareImage: saved.bento?.squareImage || defaults.bento.squareImage,
      skills: Array.isArray(saved.bento?.skills)
        ? saved.bento.skills
        : structuredClone(defaults.bento.skills),
    },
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

export const SKILLS_TOOLS = ${serialize(state.skillsTools || [])};

export const FEATURED_PROJECTS = ${serialize(state.projects)};

export const BENTO_SWATCHES = ${serialize(swatches)};

export const CORE_SKILLS = ${serialize(state.bento.skills)};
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