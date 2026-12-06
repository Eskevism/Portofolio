/**
 * ============================================================================
 * SKILLS & TOOLS + SOCIAL LINKS — SHARED CONTENT HELPERS
 * ============================================================================
 * Satu sumber untuk normalisasi data, ikon SVG platform sosial, dan render
 * kartu Skills & Tools. Dipakai oleh halaman publik (main.js) dan Studio
 * Admin (studio.js) supaya tampilan serta data selalu sinkron.
 */

function escapeHtml(str = '') {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/**
 * Empact platform yang punya field URL khusus di Studio Admin.
 * `key` adalah nama field di PORTFOLIO_PROFILE.socialLinks.
 */
export const SOCIAL_PLATFORMS = [
  {
    key: 'instagram',
    label: 'Instagram',
    placeholder: 'https://instagram.com/username',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none" /></svg>`,
  },
  {
    key: 'tiktok',
    label: 'TikTok',
    placeholder: 'https://tiktok.com/@username',
    icon: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.6 3h-2.5v11.3a2.85 2.85 0 1 1-2.05-2.73V9.02a5.42 5.42 0 1 0 4.55 5.35V8.6a6.1 6.1 0 0 0 3.4 1.05V7.15a3.65 3.65 0 0 1-3.4-3.62V3z" /></svg>`,
  },
  {
    key: 'linkedin',
    label: 'LinkedIn',
    placeholder: 'https://linkedin.com/in/username',
    icon: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM10 9h3.8v1.7h.05c.53-.95 1.83-1.95 3.77-1.95 4.03 0 4.78 2.5 4.78 5.75V21h-4v-5.6c0-1.34-.03-3.06-1.9-3.06-1.9 0-2.2 1.45-2.2 2.96V21h-4z" /></svg>`,
  },
  {
    key: 'behance',
    label: 'Behance',
    placeholder: 'https://behance.net/username',
    icon: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7.4 6.6c1.7 0 2.9.9 2.9 2.5 0 1-.5 1.75-1.3 2.15 1.1.35 1.8 1.25 1.8 2.6 0 2-1.5 3.35-3.55 3.35H1.9V6.6h5.5zm-2.3 4.2h2.1c.7 0 1.15-.35 1.15-.95 0-.6-.45-.95-1.15-.95H5.1v1.9zm0 4.3h2.3c.8 0 1.3-.4 1.3-1.1 0-.7-.5-1.1-1.3-1.1H5.1v2.2zM17.9 9.1h5.2v1.5h-5.2zM20.6 11c2.25 0 3.6 1.55 3.6 4v.6h-5.5c.15 1.05.9 1.7 1.95 1.7.8 0 1.4-.35 1.7-1h1.75c-.4 1.65-1.75 2.6-3.5 2.6-2.35 0-3.9-1.65-3.9-4.05 0-2.35 1.55-3.85 3.9-3.85zm-.05 1.55c-.95 0-1.65.6-1.8 1.6h3.5c-.1-.95-.75-1.6-1.7-1.6z" /></svg>`,
  },
];

export function normalizeSocialLinks(raw = {}) {
  const source = raw && typeof raw === 'object' ? raw : {};
  const links = {};
  SOCIAL_PLATFORMS.forEach(({ key }) => {
    const value = source[key];
    links[key] = typeof value === 'string' ? value.trim() : '';
  });
  return links;
}

/**
 * Daftar sosial media milik user — bebas ditambah/dihapus dari Studio Admin.
 * Item: { id, label, url, icon }. `icon` boleh berupa key preset
 * (instagram/tiktok/linkedin/behance), gambar (data URL / URL), atau teks
 * pendek seperti "IG" / "✦". Item tanpa label maupun URL tetap disimpan
 * supaya tidak hilang saat sedang diketik di admin.
 */
export function normalizeSocials(list = []) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((item) => item && typeof item === 'object')
    .map((item, index) => ({
      id: String(item.id || `social-${index + 1}`),
      label: String(item.label ?? '').trim(),
      url: typeof item.url === 'string' ? item.url.trim() : '',
      icon: typeof item.icon === 'string' ? item.icon.trim() : '',
    }));
}

/** Ubah format lama { instagram: '...' } menjadi daftar sosial baru. */
export function socialsFromLegacyLinks(links = {}) {
  const normalized = normalizeSocialLinks(links);
  return SOCIAL_PLATFORMS.map(({ key, label }) => ({
    id: key,
    label,
    url: normalized[key],
    icon: key,
  }));
}

/**
 * Terima "instagram.com/username" (tanpa https) dan jadikan URL absolut,
 * supaya tautan yang diketik manual tetap bisa diklik di halaman publik.
 */
export function toAbsoluteUrl(value = '') {
  const raw = String(value || '').trim();
  if (!raw) return '';
  if (/^https?:\/\//i.test(raw)) return raw;
  if (raw.startsWith('//')) return `https:${raw}`;
  if (/^[^\s/]+\.[a-z]{2,}(\/|$)/i.test(raw)) return `https://${raw}`;
  return raw;
}

/**
 * Item yang URL-nya terisi — hanya ini yang tampil di halaman publik.
 * Kalau data lamanya masih berbentuk `profile.socialLinks` (mis. data.js lama
 * yang belum di-export ulang), otomatis dibaca juga supaya ikon sosial tidak
 * hilang dari halaman.
 */
export function getActiveSocials(profile = {}) {
  const source = profile || {};
  const list = Array.isArray(source.socials)
    ? source.socials
    : socialsFromLegacyLinks(source.socialLinks || {});
  return normalizeSocials(list).filter((item) => item.url !== '');
}

export function isImageIcon(icon = '') {
  const value = String(icon || '').trim();
  if (!value) return false;
  return (
    /^data:image\//i.test(value) ||
    /^https?:\/\//i.test(value) ||
    value.startsWith('./') ||
    value.startsWith('../') ||
    value.startsWith('/')
  );
}

export function getInitials(name = '') {
  const cleaned = String(name).trim();
  if (!cleaned) return '✦';
  const words = cleaned.split(/\s+/).filter(Boolean);
  const glyph = words
    .slice(0, 2)
    .map((word) => [...word][0])
    .join('');
  return glyph.toUpperCase();
}

export function normalizeSkills(list = []) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((item) => item && (typeof item === 'string' || typeof item === 'object'))
    .map((item, index) => {
      if (typeof item === 'string') {
        return { id: `skill-${index + 1}`, name: item.trim(), icon: '' };
      }
      return {
        id: String(item.id || `skill-${index + 1}`),
        name: String(item.name ?? '').trim(),
        icon: typeof item.icon === 'string' ? item.icon.trim() : '',
      };
    })
    .filter((item) => item.name !== '');
}

function renderSkillTagIcon(skill) {
  const icon = String(skill.icon || '').trim();
  if (icon && isImageIcon(icon)) {
    return `<img class="skill-tag__img" src="${escapeHtml(icon)}" alt="" loading="lazy" />`;
  }
  if (!icon) return '';
  return `<span class="skill-tag__glyph" aria-hidden="true">${escapeHtml(icon)}</span>`;
}

/**
 * Render satu kotak berisi tag/pil bertuliskan setiap skill & tool,
 * mengikuti pola tag pada situs upload gambar (ringkas & tidak mendominasi
 * bagian About Me).
 */
export function renderSkillCardsHTML(skills = []) {
  const items = normalizeSkills(skills);
  if (items.length === 0) {
    return `
      <p class="skills-empty">
        No skills added yet. Add your skills &amp; tools from the Studio Admin page.
      </p>
    `;
  }

  return `
    <div class="skills-box">
      ${items
        .map(
          (skill) => `
            <span class="skill-tag">
              ${renderSkillTagIcon(skill)}
              <span class="skill-tag__label">${escapeHtml(skill.name)}</span>
            </span>
          `,
        )
        .join('')}
    </div>
  `;
}

/**
 * Ikon satu tautan sosial: logo preset (SVG bawaan), gambar upload user,
 * atau teks pendek / inisial sebagai fallback.
 */
export function renderSocialIcon(icon, label = '') {
  const value = String(icon || '').trim();
  const preset = SOCIAL_PLATFORMS.find((platform) => platform.key === value);
  if (preset) return preset.icon;
  if (value && isImageIcon(value)) {
    return `<img class="social-link__img" src="${escapeHtml(value)}" alt="" loading="lazy" />`;
  }
  return `<span class="social-link__glyph" aria-hidden="true">${escapeHtml(value || getInitials(label))}</span>`;
}

/**
 * Render tautan sosial. Item dengan URL kosong otomatis disembunyikan.
 */
export function renderSocialLinksHTML(profile = {}) {
  const active = getActiveSocials(profile);

  if (active.length === 0) return '';

  return active
    .map(
      ({ id, label, url, icon }) => `
        <a
          href="${escapeHtml(toAbsoluteUrl(url))}"
          target="_blank"
          rel="noopener noreferrer"
          class="social-link"
          data-social="${escapeHtml(id)}"
          aria-label="${escapeHtml(label || 'Social link')} (opens in a new tab)"
          data-cursor="${escapeHtml(label || 'Open')}"
        >
          <span class="social-link__icon">${renderSocialIcon(icon, label)}</span>
          <span class="social-link__label">${escapeHtml(label)}</span>
        </a>
      `,
    )
    .join('');
}
