export const DECK_PROFILES = {
  'rws-78': {
    id: 'rws-78',
    label: 'RWS 78',
    fullLabel: 'Rider-Waite-Smith 1909',
    count: 78,
    rows: 2,
    family: 'rws',
    allowReversedDefault: true,
    supportsReversed: true,
    supportsMacroScan: true,
    spreads: ['single', 'yes-no', 'ab-choice', 'three', 'eval-5'],
  },
  'rws-22': {
    id: 'rws-22',
    label: 'Mayor 22',
    fullLabel: 'Arkana Mayor 1909',
    count: 22,
    rows: 1,
    family: 'rws',
    allowReversedDefault: true,
    supportsReversed: true,
    supportsMacroScan: true,
    spreads: ['single', 'yes-no', 'ab-choice', 'three', 'eval-5'],
  },
  'lenormand-36': {
    id: 'lenormand-36',
    label: 'Lenormand 36',
    fullLabel: 'Petit Lenormand Klasik',
    count: 36,
    rows: 1,
    family: 'lenormand',
    allowReversedDefault: false,
    supportsReversed: false,
    supportsMacroScan: false,
    spreads: ['single', 'len-3', 'len-9'],
  },
};

export const READING_MODES = ['Reflektif', 'Strategis', 'Shadow Work', 'Prediktif'];

export const TOPICS = ['Umum', 'Ulang Tahun', 'Karier', 'Cinta', 'Keuangan'];

export const SPREAD_DEFS = {
  single: {
    id: 'single',
    label: '1 Kartu',
    count: 1,
    layout: 'single',
    defaultLabels: ['Pesan Utama'],
  },
  'yes-no': {
    id: 'yes-no',
    label: 'Ya / Tidak',
    count: 1,
    layout: 'yes-no',
    defaultLabels: ['Jawaban Inti'],
  },
  'ab-choice': {
    id: 'ab-choice',
    label: 'A vs B',
    count: 2,
    layout: 'ab-choice',
    defaultLabels: ['Pilihan A', 'Pilihan B'],
  },
  three: {
    id: 'three',
    label: '3 Kartu',
    count: 3,
    layout: 'three',
    defaultLabels: ['Situasi', 'Akar', 'Solusi'],
  },
  'eval-5': {
    id: 'eval-5',
    label: '5 Kartu',
    count: 5,
    layout: 'eval-5',
    defaultLabels: ['Inti Situasi', 'Bawah Sadar', 'Hambatan', 'Kunci / Saran', 'Arah Hasil'],
  },
  'len-3': {
    id: 'len-3',
    label: '3 Berpasangan',
    count: 3,
    layout: 'len-3',
    defaultLabels: ['Pemicu', 'Fokus Utama', 'Arah Dampak'],
  },
  'len-9': {
    id: 'len-9',
    label: 'Kotak 3×3',
    count: 9,
    layout: 'len-9',
    defaultLabels: [
      'Akar Atas',
      'Pengaruh',
      'Pikiran',
      'Masa Lalu',
      'Inti Pusat',
      'Masa Depan',
      'Bawah Sadar',
      'Lingkungan',
      'Hasil Akhir',
    ],
  },
};

const THREE_CARD_MATRIX = {
  Prediktif: {
    default: ['Masa Lalu', 'Masa Kini', 'Masa Depan'],
    'Ulang Tahun': ['Tahun Lalu', 'Titik Lahir', 'Tahun Baru'],
  },
  Strategis: {
    default: ['Kondisi', 'Sumber Daya', 'Langkah'],
    Karier: ['Tantangan', 'Aset', 'Langkah'],
    Keuangan: ['Tantangan', 'Aset', 'Langkah'],
    Cinta: ['Dinamika', 'Kekuatan', 'Aksi'],
  },
  'Shadow Work': {
    default: ['Sadar', 'Dihindari', 'Kunci'],
  },
  Reflektif: {
    default: ['Situasi', 'Akar', 'Solusi'],
    Cinta: ['Perasaan', 'Pola Batin', 'Harmoni'],
    'Ulang Tahun': ['Syukur', 'Pelajaran', 'Niat Baru'],
  },
};

const SINGLE_LABELS = {
  Reflektif: 'Cermin Situasi',
  Strategis: 'Langkah Kunci',
  'Shadow Work': 'Sisi Tersembunyi',
  Prediktif: 'Sinyal Utama',
};

const FIVE_CARD_MATRIX = {
  Prediktif: ['Akar Lalu', 'Posisi Kini', 'Tak Terlihat', 'Saran', 'Arah Depan'],
  Strategis: ['Masalah Inti', 'Risiko', 'Keunggulan', 'Strategi', 'Target Hasil'],
  'Shadow Work': ['Topeng Luar', 'Luka / Pola', 'Ketakutan', 'Penerimaan', 'Integrasi'],
  Reflektif: ['Inti Situasi', 'Bawah Sadar', 'Hambatan', 'Kunci / Saran', 'Arah Hasil'],
};

export function resolveSlotLabels(spreadId, topic, readingMode) {
  const spread = SPREAD_DEFS[spreadId] || SPREAD_DEFS.single;

  if (spreadId === 'single') {
    return [SINGLE_LABELS[readingMode] || 'Pesan Utama'];
  }
  if (spreadId === 'three') {
    const modeRow = THREE_CARD_MATRIX[readingMode] || THREE_CARD_MATRIX.Reflektif;
    return [...(modeRow[topic] || modeRow.default)];
  }
  if (spreadId === 'eval-5') {
    return [...(FIVE_CARD_MATRIX[readingMode] || FIVE_CARD_MATRIX.Reflektif)];
  }
  if (spreadId === 'ab-choice') {
    if (readingMode === 'Shadow Work') return ['Nyaman (Lama)', 'Berani (Baru)'];
    return [...spread.defaultLabels];
  }
  if (spreadId === 'len-3') {
    if (readingMode === 'Prediktif') return ['Awal', 'Fokus Kini', 'Akhir'];
    if (readingMode === 'Strategis') return ['Konteks', 'Kunci', 'Tindakan'];
    return [...spread.defaultLabels];
  }

  return [...spread.defaultLabels];
}

export function getSpreadsForDeck(deckId) {
  const profile = DECK_PROFILES[deckId] || DECK_PROFILES['rws-78'];
  return profile.spreads.map((id) => SPREAD_DEFS[id]).filter(Boolean);
}

export function isLegacyThreeMode(spreadId) {
  return spreadId === 'three' || spreadId === 'len-3';
}
