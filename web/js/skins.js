const STORAGE_KEY = 'arcana_lab_v2_appearance';

function svgUrl(svg) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

export const TABLE_THEMES = [
  { id: 'midnight', label: 'Beludru Malam', swatch: '#141e32' },
  { id: 'emerald', label: 'Zamrud Klasik', swatch: '#113029' },
  { id: 'crimson', label: 'Crimson Okultis', swatch: '#35121d' },
  { id: 'parchment', label: 'Perkamen Terang', swatch: '#e6d7b9' },
];

export const FRONT_FILTERS = [
  { id: 'original', label: '1909 Asli' },
  { id: 'sepia', label: 'Sepia Antik' },
  { id: 'noir-silver', label: 'Noir Perak' },
  { id: 'foil', label: 'Foil Shimmer' },
];

const ASTRAL_BACK = svgUrl(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 527" width="300" height="527">
    <rect width="300" height="527" rx="16" fill="#0d1326"/>
    <rect x="12" y="12" width="276" height="503" rx="10" fill="none" stroke="#e6c37a" stroke-width="3"/>
    <rect x="24" y="24" width="252" height="479" rx="6" fill="none" stroke="#f5d99b" stroke-width="1" stroke-opacity="0.5"/>
    <circle cx="150" cy="263" r="96" fill="none" stroke="#e6c37a" stroke-width="2"/>
    <circle cx="150" cy="263" r="68" fill="none" stroke="#f5d99b" stroke-width="1.2" stroke-dasharray="6 6"/>
    <polygon points="150,152 246,318 54,318" fill="none" stroke="#e6c37a" stroke-width="1.8" stroke-opacity="0.8"/>
    <polygon points="150,374 246,208 54,208" fill="none" stroke="#f5d99b" stroke-width="1.8" stroke-opacity="0.8"/>
    <path d="M150 218 L162 252 L196 263 L162 274 L150 308 L138 274 L104 263 L138 252 Z" fill="#f5d99b" fill-opacity="0.85"/>
    <path d="M164 68 A30 30 0 1 0 164 124 A22 22 0 1 1 164 68 Z" fill="#e6c37a"/>
    <path d="M136 403 A30 30 0 1 1 136 459 A22 22 0 1 0 136 403 Z" fill="#e6c37a"/>
    <circle cx="58" cy="64" r="4" fill="#f5d99b"/><circle cx="242" cy="64" r="4" fill="#f5d99b"/>
    <circle cx="58" cy="463" r="4" fill="#f5d99b"/><circle cx="242" cy="463" r="4" fill="#f5d99b"/>
  </svg>
`);

const ART_DECO_BACK = svgUrl(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 527" width="300" height="527">
    <rect width="300" height="527" rx="16" fill="#122120"/>
    <rect x="10" y="10" width="280" height="507" rx="12" fill="none" stroke="#e5c174" stroke-width="4"/>
    <rect x="24" y="24" width="252" height="479" fill="none" stroke="#e5c174" stroke-width="1.5"/>
    <path d="M150 263 L24 24 M150 263 L276 24 M150 263 L24 503 M150 263 L276 503 M150 263 L150 24 M150 263 L150 503 M150 263 L24 263 M150 263 L276 263" stroke="#e5c174" stroke-width="1.4" stroke-opacity="0.45"/>
    <path d="M150 84 L236 263 L150 442 L64 263 Z" fill="#18302d" stroke="#f6dfa6" stroke-width="3"/>
    <path d="M150 124 L208 263 L150 402 L92 263 Z" fill="none" stroke="#e5c174" stroke-width="1.8"/>
    <circle cx="150" cy="263" r="34" fill="#122120" stroke="#f6dfa6" stroke-width="3"/>
    <path d="M150 237 L158 255 L176 263 L158 271 L150 289 L142 271 L124 263 L142 255 Z" fill="#f6dfa6"/>
    <rect x="24" y="24" width="34" height="34" fill="none" stroke="#e5c174" stroke-width="2"/>
    <rect x="242" y="24" width="34" height="34" fill="none" stroke="#e5c174" stroke-width="2"/>
    <rect x="24" y="469" width="34" height="34" fill="none" stroke="#e5c174" stroke-width="2"/>
    <rect x="242" y="469" width="34" height="34" fill="none" stroke="#e5c174" stroke-width="2"/>
  </svg>
`);

const NOIR_BACK = svgUrl(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 527" width="300" height="527">
    <rect width="300" height="527" rx="16" fill="#0d0e11"/>
    <rect x="12" y="12" width="276" height="503" rx="10" fill="none" stroke="#b9c0cc" stroke-width="2.6"/>
    <rect x="22" y="22" width="256" height="483" rx="6" fill="none" stroke="#6f7785" stroke-width="1.2"/>
    <path d="M40 40 L260 487 M260 40 L40 487" stroke="#ffffff" stroke-opacity="0.09" stroke-width="1.2"/>
    <ellipse cx="150" cy="263" rx="84" ry="136" fill="none" stroke="#c8cfdc" stroke-width="2"/>
    <ellipse cx="150" cy="263" rx="62" ry="104" fill="none" stroke="#7d8696" stroke-width="1" stroke-dasharray="4 6"/>
    <path d="M150 185 L164 249 L228 263 L164 277 L150 341 L136 277 L72 263 L136 249 Z" fill="#d8dee9" fill-opacity="0.88"/>
    <circle cx="150" cy="263" r="14" fill="#0d0e11" stroke="#f0f4fa" stroke-width="2"/>
  </svg>
`);

export const CARD_BACK_SKINS = [
  { id: 'roses-1909', label: 'Roses & Lilies 1909', src: '/images/back.webp', kind: 'builtin' },
  { id: 'astral', label: 'Astral Geometri', src: ASTRAL_BACK, kind: 'builtin' },
  { id: 'art-deco', label: 'Art Deco', src: ART_DECO_BACK, kind: 'builtin' },
  { id: 'noir', label: 'Noir Perak', src: NOIR_BACK, kind: 'builtin' },
];

export const SKIN_LABELS = {
  'lenormand-klasik': 'Lenormand Klasik',
  soimoi: 'Soimoi Tarot (CC BY 4.0)',
  marseille: 'Tarot de Marseille',
  vieville: 'Tarot de Viéville (1650)',
  'oswald-wirth': 'Oswald Wirth (1889)',
};

export const BACK_SKIN_LABELS = {
  soimoi: 'Soimoi Tarot (Back)',
  vieville: 'Viéville 1650 (Back)',
};

export function classifyExternalSkin(skin) {
  const files = Array.isArray(skin?.files) ? skin.files : [];
  const label = SKIN_LABELS[skin?.id] || skin?.id || 'Skin Eksternal';
  const count = files.filter((f) => !f.toLowerCase().startsWith('back.')).length;
  if (files.includes('01-rider.webp')) {
    return { family: 'lenormand', label, countLabel: `${count} kartu` };
  }
  if (files.includes('00-TheFool.webp') && files.includes('Wands01.webp')) {
    return { family: 'rws-full', label, countLabel: `${count} kartu` };
  }
  if (files.includes('00-TheFool.webp')) {
    return { family: 'rws-major', label, countLabel: `${count} Mayor` };
  }
  return { family: 'other', label, countLabel: `${count} file` };
}

export function formatBackSkinLabel(skinId) {
  return BACK_SKIN_LABELS[skinId] || `Eksternal: ${skinId}`;
}

export function loadAppearance() {
  const defaults = {
    theme: 'midnight',
    backSkin: 'roses-1909',
    frontFilter: 'original',
    externalSkin: '',
    externalSkinLenormand: 'auto',
  };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    return { ...defaults, ...JSON.parse(raw) };
  } catch {
    return defaults;
  }
}

export function saveAppearance(settings) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function applyAppearance(settings) {
  document.documentElement.dataset.theme = settings.theme || 'midnight';
  document.documentElement.dataset.frontFilter = settings.frontFilter || 'original';
}

export function resolveBackSrc(settings, externalSkins = []) {
  if (settings.backSkin && settings.backSkin.startsWith('ext:')) {
    const skinId = settings.backSkin.slice(4);
    const match = externalSkins.find((s) => s.id === skinId);
    if (match && match.hasBack) {
      const backFile = match.files.find((f) => f.toLowerCase().startsWith('back.'));
      if (backFile) return `/skins/${encodeURIComponent(match.id)}/${encodeURIComponent(backFile)}`;
    }
  }
  const built = CARD_BACK_SKINS.find((b) => b.id === settings.backSkin);
  return built ? built.src : CARD_BACK_SKINS[0].src;
}

export function getActiveLenormandSkinId(settings, externalSkins = []) {
  const pref = settings.externalSkinLenormand;
  if (pref === '') return '';
  if (pref && pref !== 'auto') {
    const exists = externalSkins.find((s) => s.id === pref && classifyExternalSkin(s).family === 'lenormand');
    if (exists) return exists.id;
  }
  const firstLen = externalSkins.find((s) => classifyExternalSkin(s).family === 'lenormand');
  return firstLen ? firstLen.id : '';
}

export function resolveExternalFrontUrl(card, settings, externalSkins = []) {
  if (!card?.imageFile) return null;

  if (card.deckFamily === 'lenormand') {
    const skinId = getActiveLenormandSkinId(settings, externalSkins);
    if (!skinId) return null;
    const skin = externalSkins.find((s) => s.id === skinId);
    if (skin && skin.files.includes(card.imageFile)) {
      return `/skins/${encodeURIComponent(skin.id)}/${encodeURIComponent(card.imageFile)}`;
    }
    return null;
  }

  if (!settings.externalSkin) return null;
  const skin = externalSkins.find((s) => s.id === settings.externalSkin);
  if (!skin) return null;
  if (skin.files.includes(card.imageFile)) {
    return `/skins/${encodeURIComponent(skin.id)}/${encodeURIComponent(card.imageFile)}`;
  }
  return null;
}
