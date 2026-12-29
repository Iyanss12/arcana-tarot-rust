import {
  DECK_PROFILES,
  READING_MODES,
  SPREAD_DEFS,
  TOPICS,
  getSpreadsForDeck,
  isLegacyThreeMode,
  resolveSlotLabels,
} from './profiles.js';
import { normalizeCatalog } from './tarot-data.js';
import { getLenormandCatalog } from './lenormand.js';
import {
  CARD_BACK_SKINS,
  FRONT_FILTERS,
  TABLE_THEMES,
  applyAppearance,
  classifyExternalSkin,
  formatBackSkinLabel,
  getActiveLenormandSkinId,
  loadAppearance,
  resolveBackSrc,
  resolveExternalFrontUrl,
  saveAppearance,
} from './skins.js';
import { soundFx } from './audio.js';
import { createMysticParticles } from './particles.js';
import { createRevealPopup } from './reveal-popup.js';
import { computeMacroAnalysis } from './analysis.js';
import { renderGrimoire } from './grimoire.js';
import {
  clearHistory,
  loadCatalog,
  loadExternalSkins,
  loadHistory,
  resetPick,
  saveHistoryEntry,
  savePick,
} from './api.js';
import {
  openCardModal,
  renderAltarSlots,
  renderDeckRows,
  renderHistoryList,
  renderReadingStage,
  updatePickedDeckCard,
} from './render.js';
import { createHoldShuffleController, playShuffleAnimation } from './shuffle-anim.js';
import { createPoniToast } from './toast.js';

const subtitleEl = document.getElementById('app-subtitle');
const deckSelect = document.getElementById('deck-select');
const spreadSelect = document.getElementById('spread-select');
const lensSelect = document.getElementById('lens-select');
const reverseToggle = document.getElementById('reverse-toggle');
const skinBtn = document.getElementById('skin-btn');
const skinPopover = document.getElementById('skin-popover');
const themeOptionsEl = document.getElementById('theme-options');
const backOptionsEl = document.getElementById('back-options');
const filterOptionsEl = document.getElementById('filter-options');
const extSkinSection = document.getElementById('ext-skin-section');
const extSkinOptionsEl = document.getElementById('ext-skin-options');
const muteBtn = document.getElementById('mute-btn');
const fxToggleBtn = document.getElementById('fx-toggle-btn');
const focusBtn = document.getElementById('focus-btn');
const exitFocusBtn = document.getElementById('exit-focus-btn');
const shuffleBtn = document.getElementById('shuffle-btn');
const shuffleMiniImgs = Array.from(document.querySelectorAll('.mini-deck-card'));
const topicChipsEl = document.getElementById('topic-chips');
const readerNameInput = document.getElementById('reader-name');
const readerNameClearBtn = document.getElementById('reader-name-clear');
const quickPickForm = document.getElementById('quick-pick-form');
const quickPickInput = document.getElementById('quick-pick-input');
const deckSection = document.getElementById('deck-section');
const deckBoard = document.getElementById('deck-board');
const altarStrip = document.getElementById('altar-strip');
const readingStage = document.getElementById('reading-stage');
const stageContent = document.getElementById('stage-content');
const stageCloseTop = document.getElementById('stage-close-top');
const stageCloseBtn = document.getElementById('stage-close-btn');
const stageShuffleBtn = document.getElementById('stage-shuffle-btn');
const historyBtn = document.getElementById('history-btn');
const historyCountEl = document.getElementById('history-count');
const historyDrawer = document.getElementById('history-drawer');
const historyBackdrop = document.getElementById('history-backdrop');
const historyCloseBtn = document.getElementById('history-close');
const historySearchInput = document.getElementById('history-search');
const historyListEl = document.getElementById('history-list');
const historyClearBtn = document.getElementById('history-clear-btn');
const grimoireBtn = document.getElementById('grimoire-btn');
const grimoireCountEl = document.getElementById('grimoire-count');
const grimoireDrawer = document.getElementById('grimoire-drawer');
const grimoireCloseBtn = document.getElementById('grimoire-close');
const grimoireSummaryEl = document.getElementById('grimoire-summary');
const grimoireProgressFill = document.getElementById('grimoire-progress-fill');
const grimoireGridEl = document.getElementById('grimoire-grid');
const grimoireFilterBtns = Array.from(document.querySelectorAll('[data-grimoire-filter]'));
const cardModal = document.getElementById('card-modal');
const cardModalClose = document.getElementById('card-modal-close');
const FX_PAUSED_KEY = 'arcana_lab_v2_fx_paused';

function loadFxPaused() {
  try {
    return window.localStorage.getItem(FX_PAUSED_KEY) === '1';
  } catch {
    return false;
  }
}

function saveFxPaused(paused) {
  try {
    window.localStorage.setItem(FX_PAUSED_KEY, paused ? '1' : '0');
  } catch {
    // Ignore storage errors
  }
}

let fxPaused = loadFxPaused();
document.body.classList.toggle('fx-paused', fxPaused);

const tableParticles = createMysticParticles(document.getElementById('table-particles'), {
  ambient: true,
  ambientCount: 34,
  paused: fxPaused,
});

const revealPopup = createRevealPopup(document.getElementById('reveal-popup'), {
  isFxPaused: () => fxPaused,
  onRevealNext: (nextIdx) => revealSlotAt(nextIdx),
  onInspectSlot: (idx) => {
    soundFx.hoverTick();
    revealPopup.openForSlot(state, idx, {
      animateFlip: false,
      backSrc: currentBackSrc(),
      resolveFrontUrl,
    });
  },
  onOpenStage: () => openReadingStage(),
  onShuffleAgain: () => resetRound(true, true),
  onZoom: (picked) => openCardModal(cardModal, picked, resolveFrontUrl),
});

const toast = createPoniToast(
  document.getElementById('poni-toast'),
  document.getElementById('poni-text'),
);

const holdShuffle = createHoldShuffleController(deckSection, deckBoard, () => soundFx.shuffleTick());

const state = {
  sessionId: makeSessionId(),
  sessionLocked: false,
  allRwsCards: [],
  lenormandCards: getLenormandCatalog(),
  deckId: 'rws-78',
  deckProfile: DECK_PROFILES['rws-78'],
  spreadId: 'three',
  readingMode: 'Reflektif',
  topic: 'Umum',
  readerName: '',
  allowReversed: true,
  deck: [],
  pickedCards: [],
  history: [],
  historyQuery: '',
  grimoireFilter: 'all',
  externalSkins: [],
  appearance: loadAppearance(),
  isShuffling: false,
  ambientFocus: false,
};

let holdTriggered = false;
let holdDelayTimer = null;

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

function currentBackSrc() {
  return resolveBackSrc(state.appearance, state.externalSkins);
}

function resolveFrontUrl(card) {
  return resolveExternalFrontUrl(card, state.appearance, state.externalSkins);
}

function getPoolForDeck() {
  if (state.deckId === 'lenormand-36') return state.lenormandCards;
  if (state.deckId === 'rws-22') return state.allRwsCards.filter((c) => c.arcana === 'major');
  return state.allRwsCards;
}

function getSpread() {
  return SPREAD_DEFS[state.spreadId] || SPREAD_DEFS.single;
}

function getOrientation() {
  if (!state.deckProfile.supportsReversed || !state.allowReversed) return 'upright';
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
    imageFile: card.imageFile || '',
    imageUrl: resolveFrontUrl(card) || (card.deckFamily === 'lenormand' ? card.imageUrl : undefined),
    keywords: card.keywords,
    meaning: isRev ? card.reversed : card.upright,
    yesNo: isRev ? card.yesNoReversed : card.yesNoUpright,
    yesNoSummary: card.yesNoSummary,
    astrology: card.astrologyLabel,
  };
}

function buildStatePayload() {
  const slotLabels = resolveSlotLabels(state.spreadId, state.topic, state.readingMode);
  const macro = state.deckProfile.supportsMacroScan
    ? computeMacroAnalysis(state.pickedCards, state.deckId)
    : null;

  return {
    sessionId: state.sessionId,
    readerName: state.readerName.trim(),
    deckFilter: state.deckId === 'rws-22' ? 'major' : 'full',
    mode: isLegacyThreeMode(state.spreadId) ? 'three' : 'single',
    topic: state.topic,
    allowReversed: state.deckProfile.supportsReversed && state.allowReversed,
    deck_id: state.deckId,
    reading_mode: state.readingMode,
    spread_id: state.spreadId,
    slot_labels: slotLabels,
    macro_analysis: macro,
    cards: state.pickedCards.map(buildCardPayload),
    updatedAt: nowIso(),
  };
}

function syncDocumentLabels() {
  const p = state.deckProfile;
  const spread = getSpread();
  document.title = `[LAB v2] Arcana Tarot 1909 · ${p.label}`;
  subtitleEl.textContent = `${p.fullLabel} · ${p.count} Kartu · ${spread.label} · Lensa ${state.readingMode}`;
  quickPickInput.placeholder = `No. 1–${p.count}`;
  quickPickInput.title = `Ketik satu atau beberapa nomor (1–${p.count}), pisahkan spasi atau koma`;

  reverseToggle.hidden = !p.supportsReversed;
  reverseToggle.disabled = !p.supportsReversed;
  shuffleMiniImgs.forEach((img) => {
    img.src = currentBackSrc();
  });
}

function renderSpreadOptions() {
  const spreads = getSpreadsForDeck(state.deckId);
  if (!spreads.some((s) => s.id === state.spreadId)) {
    state.spreadId = spreads[0].id;
  }
  spreadSelect.innerHTML = '';
  for (const sp of spreads) {
    const opt = document.createElement('option');
    opt.value = sp.id;
    opt.textContent = sp.label;
    opt.selected = sp.id === state.spreadId;
    spreadSelect.appendChild(opt);
  }
}

function renderDeckView() {
  renderDeckRows(deckBoard, state, {
    backSrc: currentBackSrc(),
    resolveFrontUrl,
    onPick: handlePick,
    onHover: () => soundFx.hoverTick(),
  });
}

function refreshAltar() {
  renderAltarSlots(altarStrip, state, {
    backSrc: currentBackSrc(),
    resolveFrontUrl,
    onRevealSlot: revealSlotAt,
    onRevealAll: revealAllSlots,
    onOpenStage: openReadingStage,
    onInspectCard: (_picked, idx) => {
      soundFx.hoverTick();
      revealPopup.openForSlot(state, idx, {
        animateFlip: false,
        backSrc: currentBackSrc(),
        resolveFrontUrl,
      });
    },
  });
}

function refreshFxButton() {
  if (!fxToggleBtn) return;
  const label = fxToggleBtn.querySelector('.fx-label');
  if (label) {
    label.textContent = fxPaused ? 'Aktifkan Efek' : 'Jeda Efek';
  }
}

function refreshMuteButton() {
  muteBtn.classList.toggle('is-muted', soundFx.muted);
  muteBtn.setAttribute('aria-pressed', String(!soundFx.muted));
  muteBtn.title = soundFx.muted ? 'Suara nonaktif (M untuk aktifkan)' : 'Suara aktif (M untuk bisu)';
  muteBtn.querySelector('.mute-label').textContent = soundFx.muted ? 'Bisu' : 'Suara';
}

function renderSkinPopover() {
  themeOptionsEl.innerHTML = '';
  for (const theme of TABLE_THEMES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `skin-opt${state.appearance.theme === theme.id ? ' is-active' : ''}`;
    btn.innerHTML = `<span class="theme-swatch" style="background:${theme.swatch}"></span><span>${theme.label}</span>`;
    btn.addEventListener('click', () => {
      state.appearance.theme = theme.id;
      applyAppearance(state.appearance);
      saveAppearance(state.appearance);
      renderSkinPopover();
      toast.show(`Tema meja: ${theme.label}`, 'gold', 1700);
    });
    themeOptionsEl.appendChild(btn);
  }

  backOptionsEl.innerHTML = '';
  const allBacks = [...CARD_BACK_SKINS];
  for (const ext of state.externalSkins) {
    if (ext.hasBack) {
      allBacks.push({ id: `ext:${ext.id}`, label: formatBackSkinLabel(ext.id), kind: 'ext' });
    }
  }
  for (const back of allBacks) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `skin-opt${state.appearance.backSkin === back.id ? ' is-active' : ''}`;
    btn.textContent = back.label;
    btn.addEventListener('click', () => {
      state.appearance.backSkin = back.id;
      saveAppearance(state.appearance);
      syncDocumentLabels();
      renderDeckView();
      refreshAltar();
      renderSkinPopover();
      toast.show(`Punggung kartu: ${back.label}`, 'gold', 1700);
    });
    backOptionsEl.appendChild(btn);
  }

  filterOptionsEl.innerHTML = '';
  for (const filter of FRONT_FILTERS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `skin-opt${state.appearance.frontFilter === filter.id ? ' is-active' : ''}`;
    btn.textContent = filter.label;
    btn.addEventListener('click', () => {
      state.appearance.frontFilter = filter.id;
      applyAppearance(state.appearance);
      saveAppearance(state.appearance);
      renderSkinPopover();
      toast.show(`Filter kartu: ${filter.label}`, 'gold', 1700);
    });
    filterOptionsEl.appendChild(btn);
  }

  const isLenormand = state.deckId === 'lenormand-36';
  const compatibleSkins = state.externalSkins
    .map((skin) => ({ skin, meta: classifyExternalSkin(skin) }))
    .filter(({ meta }) => (isLenormand ? meta.family === 'lenormand' : meta.family === 'rws-full' || meta.family === 'rws-major'));

  extSkinSection.hidden = compatibleSkins.length === 0;
  extSkinOptionsEl.innerHTML = '';
  if (compatibleSkins.length > 0) {
    const refreshAfterSkinChange = () => {
      renderDeckView();
      refreshAltar();
      if (!readingStage.hidden) {
        renderReadingStage(stageContent, state, {
          resolveFrontUrl,
          onInspectCard: (picked) => openCardModal(cardModal, picked, resolveFrontUrl),
        });
      }
      if (!grimoireDrawer.hidden) updateGrimoireView();
      renderSkinPopover();
    };

    const activeLenId = isLenormand ? getActiveLenormandSkinId(state.appearance, state.externalSkins) : '';
    const noneBtn = document.createElement('button');
    noneBtn.type = 'button';
    const noneActive = isLenormand ? !activeLenId : !state.appearance.externalSkin;
    noneBtn.className = `skin-opt${noneActive ? ' is-active' : ''}`;
    noneBtn.textContent = isLenormand ? 'SVG Klasik (Bawaan)' : 'RWS 1909 (Bawaan)';
    noneBtn.addEventListener('click', () => {
      if (isLenormand) {
        state.appearance.externalSkinLenormand = '';
      } else {
        state.appearance.externalSkin = '';
      }
      saveAppearance(state.appearance);
      refreshAfterSkinChange();
    });
    extSkinOptionsEl.appendChild(noneBtn);

    for (const { skin, meta } of compatibleSkins) {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isActive = isLenormand ? activeLenId === skin.id : state.appearance.externalSkin === skin.id;
      btn.className = `skin-opt${isActive ? ' is-active' : ''}`;
      const note = !isLenormand && state.deckId === 'rws-78' && meta.family === 'rws-major'
        ? ' (22 Mayor)'
        : ` (${meta.countLabel})`;
      btn.textContent = `${meta.label}${note}`;
      btn.addEventListener('click', () => {
        if (isLenormand) {
          state.appearance.externalSkinLenormand = skin.id;
        } else {
          state.appearance.externalSkin = skin.id;
        }
        saveAppearance(state.appearance);
        refreshAfterSkinChange();
      });
      extSkinOptionsEl.appendChild(btn);
    }
  }
}

async function syncPickAndHistory(commitHistory = false) {
  const payload = buildStatePayload();
  const ok = await savePick(payload);
  if (!ok) {
    toast.show('Gagal tersambung ke server lokal :8766', 'error', 3000);
    return;
  }

  if (commitHistory && !state.sessionLocked && state.pickedCards.length >= getSpread().count) {
    const saved = await saveHistoryEntry(payload);
    if (saved) {
      state.sessionLocked = true;
      await refreshHistoryAndGrimoire();
      toast.show('Sesi terkunci & tersimpan di Riwayat + Grimoire', 'saved', 2600);
    }
  }
}

async function syncReset() {
  const payload = buildStatePayload();
  payload.sessionId = null;
  payload.cards = [];
  payload.macro_analysis = null;
  await resetPick(payload);
}

async function refreshHistoryAndGrimoire() {
  state.history = await loadHistory();
  historyCountEl.textContent = String(state.history.length);
  renderHistoryList(historyListEl, state.history, state.historyQuery);
  updateGrimoireView();
}

function updateGrimoireView() {
  const unlockedIds = new Set();
  for (const entry of state.history) {
    if (entry.deck_id === 'lenormand-36') continue;
    for (const c of Array.isArray(entry.cards) ? entry.cards : []) {
      if (c.id) unlockedIds.add(c.id);
    }
  }
  grimoireCountEl.textContent = String(unlockedIds.size);
  renderGrimoire({
    summaryEl: grimoireSummaryEl,
    progressFillEl: grimoireProgressFill,
    gridEl: grimoireGridEl,
    allRwsCards: state.allRwsCards,
    historyEntries: state.history,
    filter: state.grimoireFilter,
    onInspectUnlocked: (picked) => openCardModal(cardModal, picked, resolveFrontUrl),
  });
}

function revealSlotAt(idx) {
  const picked = state.pickedCards[idx];
  if (!picked) return;
  if (picked.revealed) {
    revealPopup.openForSlot(state, idx, {
      animateFlip: false,
      backSrc: currentBackSrc(),
      resolveFrontUrl,
    });
    return;
  }

  picked.revealed = true;
  soundFx.cardFlip();
  const isMajor = picked.card.arcana === 'major';
  window.setTimeout(() => soundFx.revealChime(isMajor), 150);
  tableParticles.burst(0.5, 0.72, picked.card.element, isMajor ? 40 : 24);
  refreshAltar();

  const allRevealed =
    state.pickedCards.length >= getSpread().count &&
    state.pickedCards.every((item) => item.revealed);
  if (allRevealed) {
    syncPickAndHistory(true);
  }

  revealPopup.openForSlot(state, idx, {
    animateFlip: true,
    backSrc: currentBackSrc(),
    resolveFrontUrl,
  });
}

function revealAllSlots() {
  let hasMajor = false;
  let flippedAny = false;
  state.pickedCards.forEach((p) => {
    if (!p.revealed) {
      p.revealed = true;
      flippedAny = true;
      if (p.card.arcana === 'major') hasMajor = true;
    }
  });
  if (!flippedAny) return;
  revealPopup.close();
  soundFx.cardFlip();
  window.setTimeout(() => soundFx.revealChime(hasMajor), 150);
  tableParticles.burst(0.5, 0.5, 'Api', 44);
  refreshAltar();

  const allComplete = state.pickedCards.length >= getSpread().count;
  if (allComplete) {
    syncPickAndHistory(true);
    window.setTimeout(openReadingStage, 380);
  }
}

function openReadingStage() {
  if (state.pickedCards.length === 0) return;
  state.pickedCards.forEach((p) => {
    p.revealed = true;
  });
  refreshAltar();
  renderReadingStage(stageContent, state, {
    resolveFrontUrl,
    onInspectCard: (picked) => openCardModal(cardModal, picked, resolveFrontUrl),
  });
  readingStage.hidden = false;
  stageCloseBtn.focus();
}

function closeReadingStage() {
  readingStage.hidden = true;
}

function handlePick(card, cardNumber) {
  if (state.isShuffling) return;
  const spread = getSpread();
  if (state.pickedCards.some((item) => item.card.id === card.id)) {
    toast.show(`Kartu nomor ${cardNumber} sudah di slot`, 'error', 2000);
    return;
  }
  if (state.pickedCards.length >= spread.count) {
    toast.show('Semua slot penuh · Klik kartu di slot atau Kocok ulang', 'gold', 2400);
    return;
  }

  const slotLabels = resolveSlotLabels(state.spreadId, state.topic, state.readingMode);
  const slotLabel = slotLabels[state.pickedCards.length];
  const orientation = getOrientation();
  state.pickedCards.push({
    card,
    cardNumber,
    slotLabel,
    orientation,
    revealed: false,
  });

  soundFx.cardPick();
  tableParticles.burst(0.5, 0.72, card.element, 16);
  const isNowFull = state.pickedCards.length >= spread.count;
  const pickedIds = new Set(state.pickedCards.map((item) => item.card.id));
  updatePickedDeckCard(deckBoard, card, isNowFull, pickedIds);
  refreshAltar();
  syncPickAndHistory(false);

  if (isNowFull) {
    toast.show('Slot lengkap! Klik kartu tertutup untuk membuka atau Buka Semua', 'gold', 2800);
  } else {
    toast.show(`No. ${cardNumber} masuk slot ${slotLabel} (tertutup)`, 'gold', 1900);
  }
}

function commitFreshRound() {
  state.sessionId = makeSessionId();
  state.sessionLocked = false;
  state.pickedCards = [];
  state.deck = shuffleCards(getPoolForDeck());
  syncDocumentLabels();
  renderDeckView();
  refreshAltar();
  syncReset();
}

async function resetRound(animate = true, announce = false) {
  if (state.isShuffling) return;
  revealPopup.close();
  closeReadingStage();
  if (!animate) {
    commitFreshRound();
    return;
  }

  state.isShuffling = true;
  shuffleBtn.classList.add('is-busy');
  soundFx.shuffleTick();
  tableParticles.burst(0.5, 0.36, 'default', 26);
  await playShuffleAnimation(deckSection, deckBoard, currentBackSrc(), commitFreshRound);
  shuffleBtn.classList.remove('is-busy');
  state.isShuffling = false;
  if (announce) {
    toast.show(`Dek dikocok · ${state.deck.length} kartu siap`, 'gold', 1900);
  }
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
      if (!state.sessionLocked) {
        const labels = resolveSlotLabels(state.spreadId, state.topic, state.readingMode);
        state.pickedCards.forEach((p, idx) => {
          if (labels[idx]) p.slotLabel = labels[idx];
        });
      }
      refreshAltar();
      toast.show(`Fokus bacaan: ${topic}`, 'gold', 1700);
    });
    topicChipsEl.appendChild(btn);
  }
}

function closeAllDrawers() {
  historyDrawer.hidden = true;
  grimoireDrawer.hidden = true;
  historyBackdrop.hidden = true;
  historyBtn.setAttribute('aria-expanded', 'false');
  grimoireBtn.setAttribute('aria-expanded', 'false');
}

function openHistoryDrawer() {
  closeAllDrawers();
  historyBackdrop.hidden = false;
  historyDrawer.hidden = false;
  historyBtn.setAttribute('aria-expanded', 'true');
  historyCloseBtn.focus();
  refreshHistoryAndGrimoire();
}

function openGrimoireDrawer() {
  closeAllDrawers();
  historyBackdrop.hidden = false;
  grimoireDrawer.hidden = false;
  grimoireBtn.setAttribute('aria-expanded', 'true');
  grimoireCloseBtn.focus();
  refreshHistoryAndGrimoire();
}

function toggleAmbientFocus() {
  state.ambientFocus = !state.ambientFocus;
  document.body.classList.toggle('is-ambient-focus', state.ambientFocus);
  focusBtn.setAttribute('aria-pressed', String(state.ambientFocus));
  if (state.ambientFocus) {
    skinPopover.hidden = true;
    skinBtn.setAttribute('aria-expanded', 'false');
    toast.show('Mode Fokus Aktif · Tekan F untuk keluar', 'gold', 2200);
  }
}

function flagQuickInputError(msg) {
  quickPickForm.classList.add('is-invalid');
  toast.show(msg, 'error', 2600);
  window.setTimeout(() => quickPickForm.classList.remove('is-invalid'), 700);
}

// Controls wiring
deckSelect.addEventListener('change', () => {
  state.deckId = deckSelect.value;
  state.deckProfile = DECK_PROFILES[state.deckId];
  renderSpreadOptions();
  if (!skinPopover.hidden) renderSkinPopover();
  resetRound(true, true);
});

spreadSelect.addEventListener('change', () => {
  state.spreadId = spreadSelect.value;
  resetRound(true, false);
  toast.show(`Tebaran: ${getSpread().label}`, 'gold', 1800);
});

lensSelect.addEventListener('change', () => {
  state.readingMode = lensSelect.value;
  syncDocumentLabels();
  if (!state.sessionLocked) {
    const labels = resolveSlotLabels(state.spreadId, state.topic, state.readingMode);
    state.pickedCards.forEach((p, idx) => {
      if (labels[idx]) p.slotLabel = labels[idx];
    });
  }
  refreshAltar();
  toast.show(`Lensa Baca: ${state.readingMode}`, 'gold', 1800);
});

reverseToggle.addEventListener('click', () => {
  if (!state.deckProfile.supportsReversed) return;
  state.allowReversed = !state.allowReversed;
  reverseToggle.classList.toggle('is-on', state.allowReversed);
  reverseToggle.setAttribute('aria-checked', String(state.allowReversed));
  toast.show(`Kartu terbalik: ${state.allowReversed ? 'Aktif' : 'Nonaktif'}`, 'gold', 1700);
});

// Hold-to-Shuffle & Single-click Shuffle
function releaseHoldShuffle() {
  if (holdDelayTimer !== null) {
    window.clearTimeout(holdDelayTimer);
    holdDelayTimer = null;
  }
  if (holdTriggered) {
    holdTriggered = false;
    shuffleBtn.classList.remove('is-busy');
    holdShuffle.stop(commitFreshRound);
    toast.show(`Dek dikocok · ${state.deck.length} kartu siap`, 'gold', 1800);
  }
}

shuffleBtn.addEventListener('pointerdown', (event) => {
  if (event.button !== 0 || state.isShuffling) return;
  holdTriggered = false;
  holdDelayTimer = window.setTimeout(() => {
    holdDelayTimer = null;
    holdTriggered = true;
    closeReadingStage();
    shuffleBtn.classList.add('is-busy');
    holdShuffle.start(currentBackSrc());
  }, 220);
});
window.addEventListener('pointerup', releaseHoldShuffle);
window.addEventListener('pointercancel', releaseHoldShuffle);
shuffleBtn.addEventListener('click', () => {
  if (holdShuffle.isActive() || holdTriggered) return;
  resetRound(true, true);
});

// Popover Tema & Skin
skinBtn.addEventListener('click', (event) => {
  event.stopPropagation();
  const nextHidden = !skinPopover.hidden;
  skinPopover.hidden = nextHidden;
  skinBtn.setAttribute('aria-expanded', String(!nextHidden));
  if (!nextHidden) renderSkinPopover();
});
document.addEventListener('click', (event) => {
  if (!skinPopover.hidden && !skinPopover.contains(event.target) && event.target !== skinBtn) {
    skinPopover.hidden = true;
    skinBtn.setAttribute('aria-expanded', 'false');
  }
});

// Audio & Ambient Focus
muteBtn.addEventListener('click', () => {
  const muted = soundFx.toggleMute();
  refreshMuteButton();
  toast.show(muted ? 'Efek suara dibisukan' : 'Efek suara aktif', 'gold', 1600);
});
fxToggleBtn?.addEventListener('click', () => {
  fxPaused = !fxPaused;
  saveFxPaused(fxPaused);
  document.body.classList.toggle('fx-paused', fxPaused);
  tableParticles.setPaused(fxPaused);
  revealPopup.setPaused(fxPaused);
  refreshFxButton();
  toast.show(fxPaused ? 'Efek lilin & partikel dijeda' : 'Efek lilin & partikel aktif', 'gold', 1600);
});
focusBtn.addEventListener('click', toggleAmbientFocus);
exitFocusBtn.addEventListener('click', toggleAmbientFocus);

// Name & Quick Number Picker
readerNameInput.addEventListener('input', () => {
  state.readerName = readerNameInput.value;
  readerNameClearBtn.hidden = state.readerName.trim().length === 0;
  refreshAltar();
});
readerNameClearBtn.addEventListener('click', () => {
  state.readerName = '';
  readerNameInput.value = '';
  readerNameClearBtn.hidden = true;
  refreshAltar();
  readerNameInput.focus();
});

quickPickForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (state.isShuffling) return;
  const max = state.deck.length;
  const raw = quickPickInput.value.trim();
  if (!raw) {
    flagQuickInputError(`Masukkan angka 1–${max}`);
    return;
  }

  const tokens = raw.split(/[\s,;]+/).filter(Boolean);
  let pickedAny = false;
  let hadError = false;

  for (const token of tokens) {
    if (!/^\d+$/.test(token)) {
      flagQuickInputError(`Input "${token}" tidak valid (gunakan angka 1–${max})`);
      hadError = true;
      continue;
    }
    const num = Number.parseInt(token, 10);
    if (num < 1 || num > max) {
      flagQuickInputError(`Nomor ${num} di luar rentang 1–${max}`);
      hadError = true;
      continue;
    }
    const card = state.deck[num - 1];
    if (state.pickedCards.some((p) => p.card.id === card.id)) {
      flagQuickInputError(`Nomor ${num} duplikat — sudah ada di slot`);
      hadError = true;
      continue;
    }
    if (state.pickedCards.length >= getSpread().count) {
      toast.show('Slot sudah penuh · Klik Buka Semua atau Kocok', 'gold', 2200);
      break;
    }
    handlePick(card, num);
    pickedAny = true;
  }

  if (pickedAny && !hadError) {
    quickPickInput.value = '';
  }
});

// Stage, Drawers & Modal
stageCloseTop.addEventListener('click', closeReadingStage);
stageCloseBtn.addEventListener('click', closeReadingStage);
stageShuffleBtn.addEventListener('click', () => resetRound(true, true));
readingStage.addEventListener('click', (event) => {
  if (event.target === readingStage) closeReadingStage();
});

historyBtn.addEventListener('click', openHistoryDrawer);
historyCloseBtn.addEventListener('click', closeAllDrawers);
grimoireBtn.addEventListener('click', openGrimoireDrawer);
grimoireCloseBtn.addEventListener('click', closeAllDrawers);
historyBackdrop.addEventListener('click', closeAllDrawers);
historySearchInput.addEventListener('input', () => {
  state.historyQuery = historySearchInput.value;
  renderHistoryList(historyListEl, state.history, state.historyQuery);
});
historyClearBtn.addEventListener('click', async () => {
  await clearHistory();
  await refreshHistoryAndGrimoire();
  toast.show('Riwayat lab dikosongkan', 'gold', 2000);
});

grimoireFilterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.grimoireFilter = btn.dataset.grimoireFilter;
    grimoireFilterBtns.forEach((b) => {
      const active = b.dataset.grimoireFilter === state.grimoireFilter;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    updateGrimoireView();
  });
});

cardModalClose.addEventListener('click', () => cardModal.close());
cardModal.addEventListener('click', (event) => {
  if (event.target === cardModal) cardModal.close();
});

document.addEventListener('keydown', (event) => {
  const tag = event.target?.tagName;
  const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

  if (event.key === 'Escape') {
    if (!skinPopover.hidden) {
      skinPopover.hidden = true;
      skinBtn.setAttribute('aria-expanded', 'false');
      return;
    }
    if (cardModal.open) return;
    if (!historyDrawer.hidden || !grimoireDrawer.hidden) {
      closeAllDrawers();
      return;
    }
    if (!readingStage.hidden) {
      closeReadingStage();
    }
    return;
  }

  if (typing) return;
  if (event.key === 'f' || event.key === 'F') {
    toggleAmbientFocus();
  } else if (event.key === 'm' || event.key === 'M') {
    const muted = soundFx.toggleMute();
    refreshMuteButton();
    toast.show(muted ? 'Efek suara dibisukan' : 'Efek suara aktif', 'gold', 1500);
  }
});

async function bootstrap() {
  applyAppearance(state.appearance);
  refreshMuteButton();
  refreshFxButton();
  renderTopics();
  READING_MODES.forEach((m) => {
    const opt = document.createElement('option');
    opt.value = m;
    opt.textContent = m;
    opt.selected = m === state.readingMode;
    lensSelect.appendChild(opt);
  });
  Object.values(DECK_PROFILES).forEach((p) => {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = p.label;
    opt.selected = p.id === state.deckId;
    deckSelect.appendChild(opt);
  });
  renderSpreadOptions();

  try {
    const [rawCatalog, extSkins] = await Promise.all([loadCatalog(), loadExternalSkins()]);
    state.allRwsCards = normalizeCatalog(rawCatalog);
    state.externalSkins = extSkins;
    commitFreshRound();
    await refreshHistoryAndGrimoire();
  } catch {
    toast.show('Gagal memuat katalog kartu dari server lab', 'error', 4000);
  }
}

bootstrap();
