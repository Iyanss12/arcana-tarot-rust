import { SPREAD_MODES, TOPICS, normalizeCatalog } from './tarot-data.js';
import {
  clearHistory,
  loadCatalog,
  loadHistory,
  resetPick,
  saveHistoryEntry,
  savePick,
} from './api.js';
import {
  openCardModal,
  renderAltar,
  renderDeckRows,
  renderHistoryList,
  renderReadingStage,
  updatePickedDeckCard,
} from './render.js';
import { playShuffleAnimation } from './shuffle-anim.js';
import { createPoniToast } from './toast.js';

const deckSection = document.getElementById('deck-section');
const deckBoard = document.getElementById('deck-board');
const altarStrip = document.getElementById('altar-strip');
const readingStage = document.getElementById('reading-stage');
const stageContent = document.getElementById('stage-content');
const stageCloseTop = document.getElementById('stage-close-top');
const stageCloseBtn = document.getElementById('stage-close-btn');
const stageShuffleBtn = document.getElementById('stage-shuffle-btn');
const topicChipsEl = document.getElementById('topic-chips');
const readerNameInput = document.getElementById('reader-name');
const readerNameClearBtn = document.getElementById('reader-name-clear');
const quickPickForm = document.getElementById('quick-pick-form');
const quickPickInput = document.getElementById('quick-pick-input');
const historySearchInput = document.getElementById('history-search');
const reverseToggle = document.getElementById('reverse-toggle');
const shuffleBtn = document.getElementById('shuffle-btn');
const historyBtn = document.getElementById('history-btn');
const historyCountEl = document.getElementById('history-count');
const historyDrawer = document.getElementById('history-drawer');
const historyBackdrop = document.getElementById('history-backdrop');
const historyCloseBtn = document.getElementById('history-close');
const historyListEl = document.getElementById('history-list');
const historyClearBtn = document.getElementById('history-clear-btn');
const cardModal = document.getElementById('card-modal');
const cardModalClose = document.getElementById('card-modal-close');
const modeButtons = Array.from(document.querySelectorAll('[data-mode]'));
const deckButtons = Array.from(document.querySelectorAll('[data-deck]'));

const toast = createPoniToast(
  document.getElementById('poni-toast'),
  document.getElementById('poni-text'),
);

const state = {
  sessionId: makeSessionId(),
  allCards: [],
  deckFilter: 'full',
  mode: 'single',
  topic: 'Umum',
  readerName: '',
  historyQuery: '',
  allowReversed: true,
  deck: [],
  pickedCards: [],
  history: [],
  isShuffling: false,
};

let stageTimer = null;
let nameSyncTimer = null;

function makeSessionId() {
  return `tarot-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function nowIso() {
  return new Date().toISOString();
}

function shuffleCards(source) {
  const arr = [...source];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getFilteredPool() {
  if (state.deckFilter === 'major') {
    return state.allCards.filter((card) => card.arcana === 'major');
  }
  return state.allCards;
}

function getSpread() {
  return SPREAD_MODES[state.mode];
}

function getOrientation() {
  if (!state.allowReversed) return 'upright';
  return Math.random() < 0.3 ? 'reversed' : 'upright';
}

function buildCardPayload(picked) {
  const { card, cardNumber, slotLabel, orientation } = picked;
  const isRev = orientation === 'reversed';
  return {
    slotLabel,
    cardNumber,
    id: card.id,
    name: card.name,
    number: card.number,
    arcana: card.arcana,
    suit: card.suit,
    element: card.element,
    orientation,
    imageFile: card.imageFile,
    keywords: card.keywords,
    meaning: isRev ? card.reversed : card.upright,
    yesNo: isRev ? card.yesNoReversed : card.yesNoUpright,
    yesNoSummary: card.yesNoSummary,
    astrology: card.astrologyLabel,
  };
}

function buildStatePayload() {
  return {
    sessionId: state.sessionId,
    readerName: state.readerName.trim(),
    deckFilter: state.deckFilter,
    mode: state.mode,
    topic: state.topic,
    allowReversed: state.allowReversed,
    cards: state.pickedCards.map(buildCardPayload),
    updatedAt: nowIso(),
  };
}

function openReadingStage() {
  if (state.pickedCards.length === 0) return;
  renderReadingStage(stageContent, state, (picked) => openCardModal(cardModal, picked));
  readingStage.hidden = false;
  stageCloseBtn.focus();
}

function closeReadingStage() {
  if (stageTimer !== null) {
    window.clearTimeout(stageTimer);
    stageTimer = null;
  }
  readingStage.hidden = true;
}

function refreshAltar() {
  renderAltar(
    altarStrip,
    state,
    openReadingStage,
    (picked) => openCardModal(cardModal, picked),
  );
}

async function syncPick(saveToHistoryIfComplete = false) {
  const payload = buildStatePayload();
  const ok = await savePick(payload);
  if (!ok) {
    toast.show('Gagal tersambung ke server lokal', 'error', 3200);
    return;
  }

  const spread = getSpread();
  const count = state.pickedCards.length;
  if (saveToHistoryIfComplete && count >= spread.count) {
    const saved = await saveHistoryEntry(payload);
    if (saved) {
      await refreshHistory();
      toast.show('Tersimpan di Riwayat · Siap dibacakan', 'saved', 2800);
    }
  } else if (count > 0 && count < spread.count) {
    const nextSlot = spread.slots[count];
    toast.show(`${count}/${spread.count} tersimpan · Pilih ${nextSlot}`, 'gold', 2200);
  }
}

async function syncReset() {
  const ok = await resetPick({
    sessionId: null,
    readerName: state.readerName.trim(),
    deckFilter: state.deckFilter,
    mode: state.mode,
    topic: state.topic,
    allowReversed: state.allowReversed,
    cards: [],
    updatedAt: nowIso(),
  });
  if (!ok) {
    toast.show('Gagal mereset sesi lokal', 'error', 3000);
  }
}

async function refreshHistory() {
  state.history = await loadHistory();
  historyCountEl.textContent = String(state.history.length);
  renderHistoryList(historyListEl, state.history, state.historyQuery);
}

function openHistoryDrawer() {
  historyBackdrop.hidden = false;
  historyDrawer.hidden = false;
  historyBtn.setAttribute('aria-expanded', 'true');
  historyCloseBtn.focus();
  refreshHistory();
}

function closeHistoryDrawer() {
  if (historyDrawer.hidden) return;
  historyBackdrop.hidden = true;
  historyDrawer.hidden = true;
  historyBtn.setAttribute('aria-expanded', 'false');
  historyBtn.focus();
}

function renderTopics() {
  topicChipsEl.innerHTML = '';
  for (const topic of TOPICS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `topic-chip${topic === state.topic ? ' is-active' : ''}`;
    btn.textContent = topic;
    btn.setAttribute('aria-pressed', String(topic === state.topic));
    btn.addEventListener('click', () => {
      state.topic = topic;
      renderTopics();
      refreshAltar();
      if (state.pickedCards.length > 0) {
        syncPick(state.pickedCards.length >= getSpread().count);
      } else {
        syncReset();
      }
      toast.show(`Fokus bacaan: ${topic}`, 'gold', 1900);
    });
    topicChipsEl.appendChild(btn);
  }
}

function handlePick(card, cardNumber) {
  if (state.isShuffling) return;
  const spread = getSpread();
  if (state.pickedCards.some((item) => item.card.id === card.id)) return;
  if (state.pickedCards.length >= spread.count) {
    toast.show('Kartu lengkap · Klik Kocok untuk tarikan baru', 'gold', 2400);
    return;
  }

  const resolvedNumber = cardNumber ?? (state.deck.findIndex((c) => c.id === card.id) + 1);
  const slotLabel = spread.slots[state.pickedCards.length];
  const orientation = getOrientation();
  state.pickedCards.push({ card, cardNumber: resolvedNumber, slotLabel, orientation });

  const isNowFull = state.pickedCards.length >= spread.count;
  const pickedIds = new Set(state.pickedCards.map((item) => item.card.id));
  updatePickedDeckCard(deckBoard, card, orientation, isNowFull, pickedIds);
  refreshAltar();
  syncPick(true);

  if (isNowFull) {
    if (stageTimer !== null) window.clearTimeout(stageTimer);
    stageTimer = window.setTimeout(() => {
      stageTimer = null;
      openReadingStage();
    }, 260);
  }
}

async function resetRound(animate = true, announce = false) {
  if (state.isShuffling) return;
  closeReadingStage();

  const commitReset = () => {
    state.sessionId = makeSessionId();
    state.pickedCards = [];
    state.deck = shuffleCards(getFilteredPool());
    renderDeckRows(deckBoard, state, handlePick);
    refreshAltar();
    syncReset();
  };

  if (!animate) {
    commitReset();
    return;
  }

  state.isShuffling = true;
  shuffleBtn.classList.add('is-busy');
  shuffleBtn.disabled = true;
  await playShuffleAnimation(deckSection, deckBoard, commitReset);
  shuffleBtn.classList.remove('is-busy');
  shuffleBtn.disabled = false;
  state.isShuffling = false;
  if (announce) {
    toast.show(`Dek dikocok ulang · ${state.deck.length} kartu siap`, 'gold', 2000);
  }
}

function updateQuickPickPlaceholder() {
  const max = state.deckFilter === 'major' ? 22 : 78;
  quickPickInput.placeholder = `Pilih no. 1–${max}`;
}

deckButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const nextDeck = btn.dataset.deck;
    if (nextDeck === state.deckFilter) return;
    state.deckFilter = nextDeck;
    deckButtons.forEach((other) => {
      const active = other.dataset.deck === state.deckFilter;
      other.classList.toggle('is-active', active);
      other.setAttribute('aria-pressed', String(active));
    });
    updateQuickPickPlaceholder();
    resetRound(true, true);
  });
});

modeButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const nextMode = btn.dataset.mode;
    if (nextMode === state.mode) return;
    state.mode = nextMode;
    modeButtons.forEach((other) => {
      const active = other.dataset.mode === state.mode;
      other.classList.toggle('is-active', active);
      other.setAttribute('aria-pressed', String(active));
    });
    resetRound(true, false);
    toast.show(`Mode tebaran: ${nextMode === 'three' ? '3 Kartu' : '1 Kartu'}`, 'gold', 1900);
  });
});

reverseToggle.addEventListener('click', () => {
  state.allowReversed = !state.allowReversed;
  reverseToggle.classList.toggle('is-on', state.allowReversed);
  reverseToggle.setAttribute('aria-checked', String(state.allowReversed));
  toast.show(
    `Kartu terbalik: ${state.allowReversed ? 'Aktif' : 'Nonaktif'}`,
    'gold',
    1900,
  );
  if (state.pickedCards.length > 0) {
    syncPick(false);
  } else {
    syncReset();
  }
});

shuffleBtn.addEventListener('click', () => resetRound(true, true));
stageCloseTop.addEventListener('click', closeReadingStage);
stageCloseBtn.addEventListener('click', closeReadingStage);
stageShuffleBtn.addEventListener('click', () => resetRound(true, true));
readingStage.addEventListener('click', (event) => {
  if (event.target === readingStage) closeReadingStage();
});

readerNameInput.addEventListener('input', () => {
  state.readerName = readerNameInput.value;
  readerNameClearBtn.hidden = state.readerName.trim().length === 0;
  refreshAltar();
  if (nameSyncTimer !== null) window.clearTimeout(nameSyncTimer);
  nameSyncTimer = window.setTimeout(() => {
    nameSyncTimer = null;
    if (state.pickedCards.length > 0) {
      syncPick(state.pickedCards.length >= getSpread().count);
    } else {
      syncReset();
    }
  }, 350);
});

readerNameClearBtn.addEventListener('click', () => {
  state.readerName = '';
  readerNameInput.value = '';
  readerNameClearBtn.hidden = true;
  refreshAltar();
  if (state.pickedCards.length > 0) {
    syncPick(state.pickedCards.length >= getSpread().count);
  } else {
    syncReset();
  }
  readerNameInput.focus();
});

quickPickForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (state.isShuffling) return;
  const max = state.deck.length;
  const raw = quickPickInput.value.trim();
  if (!raw) return;

  const numbers = raw
    .split(/[\s,;]+/)
    .map((part) => Number.parseInt(part, 10))
    .filter((num) => Number.isFinite(num));

  if (numbers.length === 0) {
    toast.show(`Masukkan nomor 1 sampai ${max}`, 'error', 2200);
    return;
  }

  let pickedAny = false;
  for (const num of numbers) {
    if (num < 1 || num > max) {
      toast.show(`Nomor ${num} di luar batas (1–${max})`, 'error', 2400);
      continue;
    }
    const card = state.deck[num - 1];
    if (!card) continue;
    if (state.pickedCards.some((item) => item.card.id === card.id)) {
      toast.show(`Kartu nomor ${num} sudah dipilih`, 'gold', 2000);
      continue;
    }
    if (state.pickedCards.length >= getSpread().count) {
      toast.show('Kartu lengkap · Klik Kocok untuk tarikan baru', 'gold', 2400);
      break;
    }
    handlePick(card, num);
    pickedAny = true;
  }

  if (pickedAny) {
    quickPickInput.value = '';
  }
});

historySearchInput.addEventListener('input', () => {
  state.historyQuery = historySearchInput.value;
  renderHistoryList(historyListEl, state.history, state.historyQuery);
});

historyBtn.addEventListener('click', openHistoryDrawer);
historyCloseBtn.addEventListener('click', closeHistoryDrawer);
historyBackdrop.addEventListener('click', closeHistoryDrawer);
historyClearBtn.addEventListener('click', async () => {
  await clearHistory();
  await refreshHistory();
  toast.show('Riwayat bacaan dikosongkan', 'gold', 2000);
});

cardModalClose.addEventListener('click', () => cardModal.close());
cardModal.addEventListener('click', (event) => {
  if (event.target === cardModal) cardModal.close();
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (cardModal.open) return;
  if (!historyDrawer.hidden) {
    closeHistoryDrawer();
    return;
  }
  if (!readingStage.hidden) {
    closeReadingStage();
  }
});

async function bootstrap() {
  renderTopics();
  try {
    const raw = await loadCatalog();
    state.allCards = normalizeCatalog(raw);
    resetRound(false, false);
    refreshHistory();
  } catch {
    toast.show('Gagal memuat katalog 78 kartu', 'error', 4000);
  }
}

bootstrap();
