import { SPREAD_MODES, translateYesNo } from './tarot-data.js';

function formatDate(isoString) {
  if (!isoString) return '-';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function buildCardButton(card, globalIdx, rowIdx, rowLen, pickedEntry, isFull, onPick) {
  const cardNumber = globalIdx + 1;
  const isPicked = Boolean(pickedEntry);
  const isReversed = pickedEntry?.orientation === 'reversed';
  const denom = Math.max((rowLen - 1) / 2, 1);
  const t = (rowIdx - (rowLen - 1) / 2) / denom;
  const arcY = (t * t * 14).toFixed(1);
  const arcRot = (t * 3.2).toFixed(2);

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'deck-card';
  btn.dataset.cardId = card.id;
  btn.dataset.cardNumber = String(cardNumber);
  btn.style.setProperty('--arc-y', `${arcY}px`);
  btn.style.setProperty('--arc-rot', `${arcRot}deg`);
  if (isPicked) btn.classList.add('is-picked');
  if (isFull && !isPicked) btn.classList.add('is-dimmed');

  btn.disabled = isPicked;
  btn.setAttribute(
    'aria-label',
    isPicked
      ? `No. ${cardNumber} ${card.name} (${isReversed ? 'Terbalik' : 'Tegak'}) telah dipilih`
      : `Kartu nomor ${cardNumber}`,
  );

  btn.innerHTML = `
    <span class="deck-card-inner">
      <span class="deck-card-face deck-card-back">
        <img src="/images/back.webp" alt="" class="card-img" loading="eager" decoding="async" />
        <span class="card-num-badge" aria-hidden="true">${cardNumber}</span>
      </span>
      <span class="deck-card-face deck-card-front${isReversed ? ' is-reversed' : ''}">
        <img src="${card.imageUrl}" alt="" class="card-img" loading="lazy" decoding="async" />
      </span>
    </span>
  `;

  btn.addEventListener('click', () => onPick(card, cardNumber));
  return btn;
}

export function renderDeckRows(deckBoard, state, onPick) {
  const spread = SPREAD_MODES[state.mode];
  const isFull = state.pickedCards.length >= spread.count;
  const half = Math.ceil(state.deck.length / 2);
  const rows = [state.deck.slice(0, half), state.deck.slice(half)];
  const rowClass = state.deckFilter === 'major' ? 'deck-row is-major' : 'deck-row is-full';

  deckBoard.innerHTML = '';
  rows.forEach((cards, rowIdx) => {
    const rowEl = document.createElement('div');
    rowEl.className = rowClass;
    cards.forEach((card, localIdx) => {
      const pickedEntry = state.pickedCards.find((item) => item.card.id === card.id);
      const globalIdx = rowIdx * half + localIdx;
      rowEl.appendChild(
        buildCardButton(card, globalIdx, localIdx, cards.length, pickedEntry, isFull, onPick),
      );
    });
    deckBoard.appendChild(rowEl);
  });
}

export function updatePickedDeckCard(deckBoard, card, orientation, isFull, pickedIds) {
  const btn = deckBoard.querySelector(`[data-card-id="${card.id}"]`);
  if (btn) {
    const front = btn.querySelector('.deck-card-front');
    if (front) {
      front.classList.toggle('is-reversed', orientation === 'reversed');
    }
    btn.classList.add('is-picked');
    btn.classList.remove('is-dimmed');
    btn.disabled = true;
    btn.setAttribute(
      'aria-label',
      `${card.name} (${orientation === 'reversed' ? 'Terbalik' : 'Tegak'}) telah dipilih`,
    );
  }

  if (isFull) {
    deckBoard.querySelectorAll('.deck-card').forEach((other) => {
      if (!pickedIds.has(other.dataset.cardId)) {
        other.classList.add('is-dimmed');
      }
    });
  }
}

export function renderAltar(altarEl, state, onOpenStage, onInspectCard) {
  const spread = SPREAD_MODES[state.mode];
  const pickedCount = state.pickedCards.length;
  altarEl.innerHTML = '';

  if (pickedCount === 0) {
    const prompt = document.createElement('p');
    prompt.className = 'altar-prompt';
    const who = state.readerName.trim();
    const whoSuffix = who ? ` untuk ${who}` : '';
    prompt.textContent =
      spread.count === 1
        ? `Fokus pada ${state.topic}${whoSuffix} · Sebut atau ketik nomor 1–${state.deck.length} untuk memilih.`
        : `Fokus pada ${state.topic}${whoSuffix} · Pilih 3 nomor (1–${state.deck.length}) untuk Masa Lalu, Kini, & Depan.`;
    altarEl.appendChild(prompt);
    return;
  }

  const tokensWrap = document.createElement('div');
  tokensWrap.className = 'altar-tokens';

  state.pickedCards.forEach((picked) => {
    const { card, cardNumber, slotLabel, orientation } = picked;
    const isRev = orientation === 'reversed';
    const tokenBtn = document.createElement('button');
    tokenBtn.type = 'button';
    tokenBtn.className = 'altar-token';
    tokenBtn.innerHTML = `
      <img src="${card.imageUrl}" alt="${card.name}" class="altar-token-thumb${isRev ? ' is-reversed' : ''}" />
      <span class="altar-token-text">
        <span class="altar-token-slot">${cardNumber ? `No. ${cardNumber} · ` : ''}${slotLabel}</span>
        <span class="altar-token-name">${card.name}</span>
        <span class="altar-token-orient${isRev ? ' is-reversed' : ''}">${isRev ? 'Terbalik 180°' : 'Tegak'}</span>
      </span>
    `;
    tokenBtn.addEventListener('click', () => onInspectCard(picked));
    tokensWrap.appendChild(tokenBtn);
  });

  altarEl.appendChild(tokensWrap);

  if (pickedCount >= spread.count) {
    const openBtn = document.createElement('button');
    openBtn.type = 'button';
    openBtn.className = 'altar-open-btn';
    openBtn.textContent = '✦ Buka Panggung Bacaan';
    openBtn.addEventListener('click', onOpenStage);
    altarEl.appendChild(openBtn);
  }
}

function buildStageFlipCard(picked, idx, onInspectCard) {
  const { card, orientation } = picked;
  const isRev = orientation === 'reversed';
  const sceneBtn = document.createElement('button');
  sceneBtn.type = 'button';
  sceneBtn.className = 'stage-flip-scene';
  sceneBtn.style.setProperty('--idx', String(idx));
  sceneBtn.setAttribute('aria-label', `Perbesar detail kartu ${card.name}`);
  sceneBtn.innerHTML = `
    <span class="stage-flip-inner">
      <span class="stage-flip-face stage-flip-back">
        <img src="/images/back.webp" alt="" class="card-img" />
      </span>
      <span class="stage-flip-face stage-flip-front${isRev ? ' is-reversed' : ''}">
        <img src="${card.imageUrl}" alt="${card.name} (${isRev ? 'Terbalik' : 'Tegak'})" class="card-img" />
        <span class="zoom-hint" aria-hidden="true">⤢</span>
      </span>
    </span>
  `;
  sceneBtn.addEventListener('click', () => onInspectCard(picked));
  return sceneBtn;
}

function buildStageInfo(picked, isSingle) {
  const { card, cardNumber, slotLabel, orientation } = picked;
  const isRev = orientation === 'reversed';
  const meaning = isRev ? card.reversed : card.upright;
  const yesNoKey = isRev ? card.yesNoReversed : card.yesNoUpright;
  const yesNoClass = yesNoKey === 'no' ? 'is-no' : yesNoKey === 'maybe' ? 'is-maybe' : '';
  const kwSlice = isSingle ? card.keywords.slice(0, 7) : card.keywords.slice(0, 4);
  const metaParts = [card.suitLabel || card.arcanaLabel];
  if (card.element) metaParts.push(`Elemen ${card.element}`);
  if (card.astrologyLabel && isSingle) metaParts.push(card.astrologyLabel);

  const info = document.createElement('div');
  info.className = 'stage-info';
  info.innerHTML = `
    <div class="reveal-header-row">
      <span class="slot-badge">${cardNumber ? `No. ${cardNumber} · ` : ''}${slotLabel}</span>
      <span class="orientation-badge${isRev ? ' is-reversed' : ''}" title="${isRev ? 'Kartu muncul terbalik 180°: energi tertahan, refleksi batin, atau peringatan' : 'Kartu muncul tegak: energi mengalir langsung sesuai makna utama'}">${isRev ? 'Posisi Terbalik (180°)' : 'Posisi Tegak'}</span>
      <span class="yesno-badge ${yesNoClass}" title="Panduan cepat jika pertanyaanmu bersifat Ya atau Tidak">Jawaban Cepat: ${translateYesNo(yesNoKey)}</span>
    </div>
    <h2 class="stage-title">${card.name}</h2>
    <p class="stage-meta">${metaParts.join(' · ')}</p>
    <p class="stage-meaning">${meaning}</p>
    ${isSingle && card.yesNoSummary ? `<p class="stage-yesno-note">${card.yesNoSummary}</p>` : ''}
    <div class="keyword-row">
      ${kwSlice.map((kw) => `<span class="keyword-pill">${kw}</span>`).join('')}
    </div>
  `;
  return info;
}

export function renderReadingStage(stageContentEl, state, onInspectCard) {
  stageContentEl.innerHTML = '';
  const isSingle = state.pickedCards.length <= 1;
  const readerName = state.readerName.trim();

  const banner = document.createElement('div');
  banner.className = 'stage-reader-banner';
  banner.textContent = readerName
    ? `✦ Bacaan untuk ${readerName} · Fokus: ${state.topic} ✦`
    : `✦ Fokus Bacaan: ${state.topic} ✦`;
  stageContentEl.appendChild(banner);

  if (isSingle) {
    const picked = state.pickedCards[0];
    if (!picked) return;
    const hero = document.createElement('article');
    hero.className = 'stage-hero';
    hero.style.setProperty('--idx', '0');
    hero.appendChild(buildStageFlipCard(picked, 0, onInspectCard));
    hero.appendChild(buildStageInfo(picked, true));
    stageContentEl.appendChild(hero);
    return;
  }

  const triptych = document.createElement('div');
  triptych.className = 'stage-triptych';
  state.pickedCards.forEach((picked, idx) => {
    const glassCard = document.createElement('article');
    glassCard.className = 'stage-glass-card';
    glassCard.style.setProperty('--idx', String(idx));
    glassCard.appendChild(buildStageFlipCard(picked, idx, onInspectCard));
    glassCard.appendChild(buildStageInfo(picked, false));
    triptych.appendChild(glassCard);
  });
  stageContentEl.appendChild(triptych);
}

export function renderHistoryList(historyListEl, history, query = '') {
  historyListEl.innerHTML = '';
  const needle = query.trim().toLowerCase();

  const filtered = needle
    ? history.filter((entry) => {
        const reader = String(entry.readerName || '').toLowerCase();
        const topic = String(entry.topic || '').toLowerCase();
        const cards = Array.isArray(entry.cards) ? entry.cards : [];
        const cardMatch = cards.some((c) =>
          String(c.name || c.nameEn || '').toLowerCase().includes(needle),
        );
        return reader.includes(needle) || topic.includes(needle) || cardMatch;
      })
    : history;

  if (filtered.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'history-empty';
    empty.textContent = needle
      ? `Tidak ada riwayat cocok untuk "${query.trim()}".`
      : 'Belum ada bacaan tersimpan. Selesaikan satu undian untuk menyimpannya di sini.';
    historyListEl.appendChild(empty);
    return;
  }

  for (const entry of filtered) {
    const cardEl = document.createElement('article');
    cardEl.className = 'history-item';

    const meta = document.createElement('div');
    meta.className = 'history-meta';

    const metaLeft = document.createElement('div');
    metaLeft.className = 'history-meta-left';

    if (entry.readerName) {
      const readerTag = document.createElement('span');
      readerTag.className = 'history-reader-tag';
      readerTag.textContent = entry.readerName;
      metaLeft.appendChild(readerTag);
    }

    const topicSpan = document.createElement('span');
    topicSpan.className = 'history-topic';
    topicSpan.textContent = `${entry.topic || 'Umum'} · ${entry.mode === 'three' ? '3 Kartu' : '1 Kartu'}`;
    metaLeft.appendChild(topicSpan);

    const dateSpan = document.createElement('span');
    dateSpan.textContent = formatDate(entry.updatedAt);

    meta.appendChild(metaLeft);
    meta.appendChild(dateSpan);
    cardEl.appendChild(meta);

    const cards = Array.isArray(entry.cards) ? entry.cards : [];
    for (const c of cards) {
      const isRev = c.orientation === 'reversed';
      const title = c.name || c.nameEn || 'Kartu';
      const text = c.meaning || c.essenceId || '';
      const numPrefix = c.cardNumber ? `#${c.cardNumber} ` : '';
      const imgSrc = c.imageFile ? `/images/${c.imageFile}` : '';
      const line = document.createElement('div');
      line.className = 'history-card-line';
      line.innerHTML = `
        ${imgSrc ? `<img src="${imgSrc}" alt="${title}" class="history-thumb${isRev ? ' is-reversed' : ''}" loading="lazy" />` : ''}
        <div class="history-card-text">
          <div>
            <strong>${c.slotLabel ? `${c.slotLabel}: ` : ''}${numPrefix}${title}</strong>
            <span class="history-orient${isRev ? ' is-reversed' : ''}">${isRev ? 'Terbalik' : 'Tegak'}</span>
          </div>
          ${text ? `<p class="history-essence">${text}</p>` : ''}
        </div>
      `;
      cardEl.appendChild(line);
    }

    historyListEl.appendChild(cardEl);
  }
}

export function openCardModal(modalEl, picked) {
  const { card, slotLabel, orientation } = picked;
  const isRev = orientation === 'reversed';
  const artWrap = modalEl.querySelector('#modal-art-wrap');
  const img = modalEl.querySelector('#modal-card-img');
  const body = modalEl.querySelector('#modal-card-body');

  artWrap.classList.toggle('is-reversed', isRev);
  img.src = card.imageUrl;
  img.alt = `${card.name} (${isRev ? 'Terbalik' : 'Tegak'})`;

  const yesNoKey = isRev ? card.yesNoReversed : card.yesNoUpright;
  const yesNoClass = yesNoKey === 'no' ? 'is-no' : yesNoKey === 'maybe' ? 'is-maybe' : '';
  const metaParts = [card.suitLabel || card.arcanaLabel];
  if (card.element) metaParts.push(`Elemen ${card.element}`);
  if (card.astrologyLabel) metaParts.push(card.astrologyLabel);

  body.innerHTML = `
    <div class="reveal-header-row">
      <span class="slot-badge">${slotLabel}</span>
      <span class="orientation-badge${isRev ? ' is-reversed' : ''}" title="${isRev ? 'Kartu muncul terbalik 180°: energi tertahan, refleksi batin, atau peringatan' : 'Kartu muncul tegak: energi mengalir langsung sesuai makna utama'}">${isRev ? 'Posisi Terbalik (180°)' : 'Posisi Tegak'}</span>
      <span class="yesno-badge ${yesNoClass}" title="Panduan cepat jika pertanyaanmu bersifat Ya atau Tidak">Jawaban Cepat: ${translateYesNo(yesNoKey)}</span>
    </div>
    <h2 id="card-modal-title">${card.name}</h2>
    <p class="modal-meta">${metaParts.join(' · ')}</p>
    <span class="modal-section-label">${isRev ? 'Makna Terbalik (Aktif)' : 'Makna Tegak (Aktif)'}</span>
    <p class="modal-text">${isRev ? card.reversed : card.upright}</p>
    <span class="modal-section-label">${isRev ? 'Makna Tegak' : 'Makna Terbalik'}</span>
    <p class="modal-meta">${isRev ? card.upright : card.reversed}</p>
    ${card.yesNoSummary ? `<span class="modal-section-label">Ringkasan Ya / Tidak</span><p class="modal-meta">${card.yesNoSummary}</p>` : ''}
    <span class="modal-section-label">Kata Kunci</span>
    <div class="keyword-row">
      ${card.keywords.map((kw) => `<span class="keyword-pill">${kw}</span>`).join('')}
    </div>
  `;

  if (typeof modalEl.showModal === 'function') {
    modalEl.showModal();
  }
}
