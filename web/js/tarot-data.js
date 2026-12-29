export const SPREAD_MODES = {
  single: {
    id: 'single',
    label: '1 Kartu · Pesan Cepat',
    count: 1,
    slots: ['Pesan Utama'],
  },
  three: {
    id: 'three',
    label: '3 Kartu · Masa Lalu · Kini · Depan',
    count: 3,
    slots: ['Masa Lalu', 'Masa Kini', 'Masa Depan'],
  },
};

export const DECK_FILTERS = {
  full: { id: 'full', label: '78 Kartu' },
  major: { id: 'major', label: '22 Mayor' },
};

export const TOPICS = ['Umum', 'Ulang Tahun', 'Karier', 'Cinta', 'Keuangan'];

const ELEMENT_MAP = {
  air: 'Udara',
  fire: 'Api',
  water: 'Air',
  earth: 'Tanah',
};

const SUIT_MAP = {
  wands: 'Tongkat (Wands)',
  cups: 'Piala (Cups)',
  swords: 'Pedang (Swords)',
  pentacles: 'Koin (Pentacles)',
};

const YESNO_MAP = {
  yes: 'Ya',
  no: 'Tidak',
  maybe: 'Netral',
};

function formatAstrology(astro) {
  if (!astro || typeof astro !== 'object') return '';
  const parts = [];
  if (astro.planet) parts.push(astro.planet);
  if (astro.sign) parts.push(astro.sign);
  if (astro.dates) parts.push(astro.dates);
  return parts.join(' · ');
}

export function normalizeCatalog(raw) {
  const list = Array.isArray(raw) ? raw : Array.isArray(raw?.cards) ? raw.cards : [];

  return list.map((item) => {
    const rawImage = String(item.image || '').trim();
    const imageFile = rawImage.split('?')[0].split('/').pop() || '';
    const arcana = item.arcana === 'major' ? 'major' : 'minor';
    const elementKey = String(item.element || '').toLowerCase();
    const suitKey = String(item.suit || '').toLowerCase();
    const yesNo = item.yes_no || {};

    return {
      id: item.id,
      name: item.name,
      number: item.number,
      arcana,
      arcanaLabel: arcana === 'major' ? 'Arkana Mayor' : 'Arkana Minor',
      suit: suitKey || null,
      suitLabel: SUIT_MAP[suitKey] || '',
      element: ELEMENT_MAP[elementKey] || (item.element || ''),
      keywords: Array.isArray(item.keywords) ? item.keywords : [],
      upright: String(item.upright || ''),
      reversed: String(item.reversed || ''),
      yesNoUpright: String(yesNo.upright || 'maybe').toLowerCase(),
      yesNoReversed: String(yesNo.reversed || 'maybe').toLowerCase(),
      yesNoSummary: String(yesNo.summary || ''),
      astrologyLabel: formatAstrology(item.astrology),
      imageFile,
      imageUrl: `/images/${imageFile}`,
    };
  });
}

export function translateYesNo(value) {
  const key = String(value || 'maybe').toLowerCase();
  return YESNO_MAP[key] || 'Netral';
}
