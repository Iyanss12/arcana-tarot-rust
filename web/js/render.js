import { SPREAD_DEFS, resolveSlotLabels } from './profiles.js';
import { translateYesNo } from './tarot-data.js';
import { computeMacroAnalysis } from './analysis.js';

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

function elementAuraClass(card) {
  if (!card || card.deckFamily === 'lenormand') return 'aura-udara';
  const el = String(card.element || '').toLowerCase();
  if (el === 'api') return 'aura-api';
  if (el === 'air') return 'aura-air';
  if (el === 'udara') return 'aura-udara';
  if (el === 'tanah') return 'aura-tanah';
  return 'aura-udara';
}

function getCardImageUrl(card, resolveFrontUrl) {
  if (resolveFrontUrl) {
    const ext = resolveFrontUrl(card);
    if (ext) return ext;
  }
  return card.imageUrl;
}

function buildCardButton(card, globalIdx, rowIdx, rowLen, pickedEntry, isFull, backSrc, resolveFrontUrl, onPick, onHover) {
  const cardNumber = globalIdx + 1;
  const isPicked = Boolean(pickedEntry);
  const isReversed = pickedEntry?.orientation === 'reversed';
  const denom = Math.max((rowLen - 1) / 2, 1);
  const t = (rowIdx - (rowLen - 1) / 2) / denom;
  const maxArc = rowLen > 30 ? 14 : rowLen > 24 ? 16 : 12;
  const arcY = (t * t * maxArc).toFixed(1);
  const arcRot = (t * (rowLen > 30 ? 3.2 : 4.2)).toFixed(2);
  const frontSrc = getCardImageUrl(card, resolveFrontUrl);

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
      ? `No. ${cardNumber} ${pickedEntry.revealed ? card.name : 'tertutup di slot'}`
      : `Kartu tertutup nomor ${cardNumber}`,
  );

  btn.innerHTML = `
    <span class="deck-card-hover-tip" aria-hidden="true">No. ${cardNumber}</span>
    <span class="deck-card-inner">
      <span class="deck-card-face deck-card-back">
        <img src="${backSrc}" alt="" class="card-img" loading="eager" decoding="async" />
        <span class="card-num-badge" aria-hidden="true">${cardNumber}</span>
      </span>
      <span class="deck-card-face deck-card-front${isReversed ? ' is-reversed' : ''}">
        <img src="${frontSrc}" alt="" class="card-img card-front-img" loading="lazy" decoding="async" />
      </span>
    </span>
  `;

  btn.addEventListener('pointerenter', () => {
    if (!btn.disabled && onHover) onHover();
  });
  btn.addEventListener('click', () => onPick(card, cardNumber));
  return btn;
}

export function renderDeckRows(deckBoard, state, { backSrc, resolveFrontUrl, onPick, onHover }) {
  const spread = SPREAD_DEFS[state.spreadId] || SPREAD_DEFS.single;
  const isFull = state.pickedCards.length >= spread.count;
  const rowsCount = state.deckProfile.rows || 1;
  const rows =
    rowsCount === 2
      ? [state.deck.slice(0, Math.ceil(state.deck.length / 2)), state.deck.slice(Math.ceil(state.deck.length / 2))]
      : [state.deck];

  let rowClass = 'deck-row is-full';
  if (state.deckId === 'rws-22') rowClass = 'deck-row is-major';
  if (state.deckId === 'lenormand-36') rowClass = 'deck-row is-lenormand';

  deckBoard.innerHTML = '';
  const half = rowsCount === 2 ? Math.ceil(state.deck.length / 2) : state.deck.length;

  rows.forEach((cards, rowIdx) => {
    const rowEl = document.createElement('div');
    rowEl.className = rowClass;
    cards.forEach((card, localIdx) => {
      const pickedEntry = state.pickedCards.find((item) => item.card.id === card.id);
      const globalIdx = rowIdx * half + localIdx;
      rowEl.appendChild(
        buildCardButton(
          card,
          globalIdx,
          localIdx,
          cards.length,
          pickedEntry,
          isFull,
          backSrc,
          resolveFrontUrl,
          onPick,
          onHover,
        ),
      );
    });
    deckBoard.appendChild(rowEl);
  });
}

export function updatePickedDeckCard(deckBoard, card, isFull, pickedIds) {
  const btn = deckBoard.querySelector(`[data-card-id="${card.id}"]`);
  if (btn) {
    btn.classList.add('is-picked');
    btn.classList.remove('is-dimmed');
    btn.disabled = true;
    btn.setAttribute('aria-label', `Kartu nomor ${btn.dataset.cardNumber} dipindahkan ke slot`);
  }

  if (isFull) {
    deckBoard.querySelectorAll('.deck-card').forEach((other) => {
      if (!pickedIds.has(other.dataset.cardId)) {
        other.classList.add('is-dimmed');
      }
    });
  }
}

export function renderAltarSlots(altarEl, state, { backSrc, resolveFrontUrl, onRevealSlot, onRevealAll, onOpenStage, onInspectCard }) {
  const spread = SPREAD_DEFS[state.spreadId] || SPREAD_DEFS.single;
  const labels = resolveSlotLabels(state.spreadId, state.topic, state.readingMode);
  const pickedCount = state.pickedCards.length;
  const revealedCount = state.pickedCards.filter((p) => p.revealed).length;
  const allPicked = pickedCount >= spread.count;
  const allRevealed = allPicked && revealedCount >= spread.count;

  altarEl.innerHTML = '';

  const head = document.createElement('div');
  head.className = 'altar-head';

  const progress = document.createElement('span');
  progress.className = 'altar-progress';
  const who = state.readerName.trim();
  const whoText = who ? ` · ${who}` : '';
  progress.textContent = `${pickedCount}/${spread.count} dipilih · ${state.readingMode}${whoText}`;
  head.appendChild(progress);

  const actions = document.createElement('div');
  actions.className = 'altar-actions';

  if (pickedCount > 0 && revealedCount < pickedCount) {
    const revBtn = document.createElement('button');
    revBtn.type = 'button';
    revBtn.className = 'altar-action-btn is-gold';
    revBtn.textContent = '✦ Buka Semua';
    revBtn.addEventListener('click', onRevealAll);
    actions.appendChild(revBtn);
  }

  if (revealedCount > 0 && allRevealed) {
    const stageBtn = document.createElement('button');
    stageBtn.type = 'button';
    stageBtn.className = 'altar-action-btn is-primary';
    stageBtn.textContent = '✦ Panggung Bacaan';
    stageBtn.addEventListener('click', onOpenStage);
    actions.appendChild(stageBtn);
  }

  head.appendChild(actions);
  altarEl.appendChild(head);

  const slotsRow = document.createElement('div');
  slotsRow.className = `altar-slots layout-${spread.layout}`;

  labels.forEach((slotLabel, idx) => {
    const picked = state.pickedCards[idx];
    const isLenCenter = spread.layout === 'len-3' && idx === 1;
    const isLen9Center = spread.layout === 'len-9' && idx === 4;

    if (spread.layout === 'len-3' && idx > 0) {
      const link = document.createElement('span');
      link.className = 'len-pair-link';
      link.setAttribute('aria-hidden', 'true');
      link.textContent = '↔';
      slotsRow.appendChild(link);
    }

    if (!picked) {
      const empty = document.createElement('div');
      empty.className = `altar-slot is-empty${isLenCenter || isLen9Center ? ' is-center-focus' : ''}`;
      empty.innerHTML = `
        <span class="slot-empty-num">${idx + 1}</span>
        <span class="slot-empty-label">${slotLabel}</span>
      `;
      slotsRow.appendChild(empty);
      return;
    }

    const { card, cardNumber, orientation, revealed } = picked;
    const isRev = orientation === 'reversed';
    const isMajor = card.arcana === 'major';
    const aura = revealed ? elementAuraClass(card) : '';
    const frontSrc = getCardImageUrl(card, resolveFrontUrl);

    const slotBtn = document.createElement('button');
    slotBtn.type = 'button';
    slotBtn.className = `altar-slot is-filled ${revealed ? `is-revealed ${aura}` : 'is-facedown'}${isMajor && revealed ? ' is-major' : ''}${isLenCenter || isLen9Center ? ' is-center-focus' : ''}`;
    slotBtn.setAttribute(
      'aria-label',
      revealed
        ? `Slot ${slotLabel}: ${card.name} (${isRev ? 'Terbalik' : 'Tegak'}). Klik untuk perbesar.`
        : `Slot ${slotLabel}: kartu nomor ${cardNumber} masih tertutup. Klik untuk membuka.`,
    );

    slotBtn.innerHTML = `
      <span class="altar-card-frame">
        <span class="altar-card-inner">
          <span class="altar-card-face altar-card-back">
            <img src="${backSrc}" alt="" class="card-img" />
            <span class="slot-tap-badge">No. ${cardNumber}</span>
          </span>
          <span class="altar-card-face altar-card-front${isRev ? ' is-reversed' : ''}">
            <img src="${frontSrc}" alt="" class="card-img card-front-img" />
          </span>
        </span>
      </span>
      <span class="altar-slot-meta">
        <span class="altar-slot-title">${slotLabel}</span>
        <span class="altar-slot-sub">${revealed ? card.name : 'Klik untuk balik'}</span>
      </span>
    `;

    slotBtn.addEventListener('click', () => {
      if (!revealed) {
        onRevealSlot(idx);
      } else {
        onInspectCard(picked, idx);
      }
    });

    slotsRow.appendChild(slotBtn);
  });

  altarEl.appendChild(slotsRow);
}

function attachCardTilt(el) {
  const reduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !el) return;

  el.addEventListener('pointermove', (event) => {
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / Math.max(rect.width, 1);
    const py = (event.clientY - rect.top) / Math.max(rect.height, 1);
    const rx = ((0.5 - py) * 14).toFixed(2);
    const ry = ((px - 0.5) * 16).toFixed(2);
    el.style.setProperty('--tilt-x', `${rx}deg`);
    el.style.setProperty('--tilt-y', `${ry}deg`);
  });

  el.addEventListener('pointerleave', () => {
    el.style.setProperty('--tilt-x', '0deg');
    el.style.setProperty('--tilt-y', '0deg');
  });
}

function buildMacroRibbon(macro) {
  if (!macro) return null;
  const ribbon = document.createElement('div');
  ribbon.className = 'macro-ribbon';

  const stats = document.createElement('div');
  stats.className = 'macro-metrics';

  const mm = document.createElement('span');
  mm.className = 'macro-chip';
  mm.textContent = `Mayor ${macro.majorCount} · Minor ${macro.minorCount}`;
  stats.appendChild(mm);

  const orient = document.createElement('span');
  orient.className = 'macro-chip';
  orient.textContent = `Tegak ${macro.uprightCount} · Terbalik ${macro.reversedCount}`;
  stats.appendChild(orient);

  for (const elName of ['Api', 'Air', 'Udara', 'Tanah']) {
    const count = macro.elements[elName] || 0;
    const chip = document.createElement('span');
    chip.className = `macro-chip el-${elName.toLowerCase()}${count === 0 ? ' is-missing' : ''}`;
    chip.textContent = count === 0 ? `${elName} 0 (hilang)` : `${elName} ${count}`;
    stats.appendChild(chip);
  }

  ribbon.appendChild(stats);

  if (macro.dignities && macro.dignities.length > 0) {
    const digWrap = document.createElement('div');
    digWrap.className = 'macro-dignities';
    for (const d of macro.dignities) {
      const badge = document.createElement('span');
      badge.className = `dignity-badge is-${d.status}`;
      badge.textContent = `${d.fromElement} ↔ ${d.toElement}: ${d.label}`;
      badge.title = `${d.fromSlot} ke ${d.toSlot}`;
      digWrap.appendChild(badge);
    }
    ribbon.appendChild(digWrap);
  }

  return ribbon;
}

function buildStageCard(picked, idx, compact, resolveFrontUrl, onInspectCard) {
  const { card, slotLabel, cardNumber, orientation } = picked;
  const isRev = orientation === 'reversed';
  const isMajor = card.arcana === 'major';
  const aura = elementAuraClass(card);
  const frontSrc = getCardImageUrl(card, resolveFrontUrl);
  const meaning = isRev ? card.reversed : card.upright;
  const yesNoKey = isRev ? card.yesNoReversed : card.yesNoUpright;
  const yesNoClass = yesNoKey === 'no' ? 'is-no' : yesNoKey === 'maybe' ? 'is-maybe' : '';

  const scene = document.createElement('button');
  scene.type = 'button';
  scene.className = `stage-tilt-card ${aura}${isMajor ? ' is-major-foil' : ''}${isRev ? ' is-reversed' : ''}`;
  scene.style.setProperty('--idx', String(idx));
  scene.setAttribute('aria-label', `Perbesar detail ${card.name}`);
  scene.innerHTML = `
    <span class="stage-card-surface">
      <img src="${frontSrc}" alt="${card.name} (${isRev ? 'Terbalik' : 'Tegak'})" class="card-img card-front-img" />
      <span class="foil-sheen" aria-hidden="true"></span>
      <span class="zoom-hint" aria-hidden="true">⤢</span>
    </span>
  `;
  attachCardTilt(scene);
  scene.addEventListener('click', () => onInspectCard(picked));

  const info = document.createElement('div');
  info.className = 'stage-info';
  const kwLimit = compact ? 3 : 6;
  const metaParts = [card.suitLabel || card.arcanaLabel];
  if (card.element) metaParts.push(card.deckFamily === 'lenormand' ? `Polaritas ${card.element}` : `Elemen ${card.element}`);
  if (!compact && card.astrologyLabel && card.deckFamily !== 'lenormand') metaParts.push(card.astrologyLabel);

  info.innerHTML = `
    <div class="reveal-header-row">
      <span class="slot-badge">${cardNumber ? `No. ${cardNumber} · ` : ''}${slotLabel}</span>
      ${card.deckFamily !== 'lenormand' ? `<span class="orientation-badge${isRev ? ' is-reversed' : ''}">${isRev ? 'Terbalik 180°' : 'Tegak'}</span>` : ''}
      ${card.deckFamily !== 'lenormand' ? `<span class="yesno-badge ${yesNoClass}">${translateYesNo(yesNoKey)}</span>` : ''}
    </div>
    <h2 class="stage-title">${card.name}</h2>
    <p class="stage-meta">${metaParts.join(' · ')}</p>
    <p class="stage-meaning">${meaning}</p>
    ${!compact && card.yesNoSummary ? `<p class="stage-yesno-note">${card.yesNoSummary}</p>` : ''}
    <div class="keyword-row">
      ${card.keywords.slice(0, kwLimit).map((kw) => `<span class="keyword-pill">${kw}</span>`).join('')}
    </div>
  `;

  return { scene, info };
}

export function renderReadingStage(stageContentEl, state, { resolveFrontUrl, onInspectCard }) {
  stageContentEl.innerHTML = '';
  const spread = SPREAD_DEFS[state.spreadId] || SPREAD_DEFS.single;
  const readerName = state.readerName.trim();

  const banner = document.createElement('div');
  banner.className = 'stage-reader-banner';
  banner.textContent = readerName
    ? `✦ ${readerName} · ${state.topic} · ${state.readingMode} · ${spread.label} ✦`
    : `✦ ${state.deckProfile.label} · ${state.topic} · ${state.readingMode} · ${spread.label} ✦`;
  stageContentEl.appendChild(banner);

  if (state.deckProfile.supportsMacroScan) {
    const macro = computeMacroAnalysis(state.pickedCards, state.deckId);
    const ribbon = buildMacroRibbon(macro);
    if (ribbon) stageContentEl.appendChild(ribbon);
  }

  if (spread.layout === 'single' || spread.layout === 'yes-no') {
    const picked = state.pickedCards[0];
    if (!picked) return;
    const hero = document.createElement('article');
    hero.className = `stage-hero${spread.layout === 'yes-no' ? ' is-yesno-hero' : ''}`;
    const { scene, info } = buildStageCard(picked, 0, false, resolveFrontUrl, onInspectCard);
    if (spread.layout === 'yes-no') {
      const isRev = picked.orientation === 'reversed';
      const verdictKey = isRev ? picked.card.yesNoReversed : picked.card.yesNoUpright;
      const verdict = document.createElement('div');
      verdict.className = `yesno-verdict is-${verdictKey}`;
      verdict.textContent = `Jawaban: ${translateYesNo(verdictKey).toUpperCase()}`;
      info.prepend(verdict);
    }
    hero.appendChild(scene);
    hero.appendChild(info);
    stageContentEl.appendChild(hero);
    return;
  }

  if (spread.layout === 'len-9') {
    const grid = document.createElement('div');
    grid.className = 'stage-len-grid';
    state.pickedCards.forEach((picked, idx) => {
      const cell = document.createElement('article');
      cell.className = `stage-len-cell${idx === 4 ? ' is-center-focus' : ''}`;
      const { scene, info } = buildStageCard(picked, idx, true, resolveFrontUrl, onInspectCard);
      cell.appendChild(scene);
      const compactTitle = document.createElement('div');
      compactTitle.className = 'len-cell-caption';
      compactTitle.innerHTML = `<span class="slot-badge">${picked.slotLabel}</span><strong>${picked.card.nameId || picked.card.name}</strong>`;
      cell.appendChild(compactTitle);
      cell.title = `${picked.slotLabel}: ${picked.card.upright}`;
      grid.appendChild(cell);
      void info;
    });
    stageContentEl.appendChild(grid);
    return;
  }

  const wrap = document.createElement('div');
  wrap.className = `stage-spread layout-${spread.layout}`;
  state.pickedCards.forEach((picked, idx) => {
    if (spread.layout === 'len-3' && idx > 0) {
      const connector = document.createElement('span');
      connector.className = 'stage-len-connector';
      connector.setAttribute('aria-hidden', 'true');
      connector.textContent = '↔';
      wrap.appendChild(connector);
    }

    const panel = document.createElement('article');
    panel.className = `stage-glass-card${spread.layout === 'len-3' && idx === 1 ? ' is-center-focus' : ''}`;
    panel.style.setProperty('--idx', String(idx));
    const compact = state.pickedCards.length >= 3;
    const { scene, info } = buildStageCard(picked, idx, compact, resolveFrontUrl, onInspectCard);
    panel.appendChild(scene);
    panel.appendChild(info);
    wrap.appendChild(panel);
  });

  stageContentEl.appendChild(wrap);
}

export function renderHistoryList(historyListEl, history, query = '') {
  historyListEl.innerHTML = '';
  const needle = query.trim().toLowerCase();

  const filtered = needle
    ? history.filter((entry) => {
        const reader = String(entry.readerName || '').toLowerCase();
        const topic = String(entry.topic || '').toLowerCase();
        const modeLabel = String(entry.reading_mode || '').toLowerCase();
        const cards = Array.isArray(entry.cards) ? entry.cards : [];
        const cardMatch = cards.some((c) =>
          String(c.name || c.nameEn || '').toLowerCase().includes(needle),
        );
        return reader.includes(needle) || topic.includes(needle) || modeLabel.includes(needle) || cardMatch;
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
    const deckBadge = entry.deck_id === 'lenormand-36' ? 'Lenormand' : entry.deck_id === 'rws-22' ? 'Mayor 22' : 'RWS';
    const countLabel = `${Array.isArray(entry.cards) ? entry.cards.length : 0} Kartu`;
    topicSpan.textContent = `${entry.topic || 'Umum'} · ${entry.reading_mode || deckBadge} · ${countLabel}`;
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
      const imgSrc = c.imageUrl || (c.imageFile ? `/images/${c.imageFile}` : '');
      const line = document.createElement('div');
      line.className = 'history-card-line';
      line.innerHTML = `
        ${imgSrc ? `<img src="${imgSrc}" alt="${title}" class="history-thumb${isRev ? ' is-reversed' : ''}" loading="lazy" />` : ''}
        <div class="history-card-text">
          <div>
            <strong>${c.slotLabel ? `${c.slotLabel}: ` : ''}${numPrefix}${title}</strong>
            ${entry.deck_id !== 'lenormand-36' ? `<span class="history-orient${isRev ? ' is-reversed' : ''}">${isRev ? 'Terbalik' : 'Tegak'}</span>` : ''}
          </div>
          ${text ? `<p class="history-essence">${text}</p>` : ''}
        </div>
      `;
      cardEl.appendChild(line);
    }

    historyListEl.appendChild(cardEl);
  }
}

export function openCardModal(modalEl, picked, resolveFrontUrl) {
  const { card, slotLabel, orientation } = picked;
  const isRev = orientation === 'reversed';
  const artWrap = modalEl.querySelector('#modal-art-wrap');
  const img = modalEl.querySelector('#modal-card-img');
  const body = modalEl.querySelector('#modal-card-body');

  artWrap.classList.toggle('is-reversed', isRev);
  artWrap.classList.toggle('is-major-foil', card.arcana === 'major');
  img.src = getCardImageUrl(card, resolveFrontUrl);
  img.alt = `${card.name} (${isRev ? 'Terbalik' : 'Tegak'})`;
  attachCardTilt(artWrap);

  const yesNoKey = isRev ? card.yesNoReversed : card.yesNoUpright;
  const yesNoClass = yesNoKey === 'no' ? 'is-no' : yesNoKey === 'maybe' ? 'is-maybe' : '';
  const metaParts = [card.suitLabel || card.arcanaLabel];
  if (card.element) metaParts.push(card.deckFamily === 'lenormand' ? `Polaritas ${card.element}` : `Elemen ${card.element}`);
  if (card.astrologyLabel && card.deckFamily !== 'lenormand') metaParts.push(card.astrologyLabel);

  body.innerHTML = `
    <div class="reveal-header-row">
      <span class="slot-badge">${slotLabel}</span>
      ${card.deckFamily !== 'lenormand' ? `<span class="orientation-badge${isRev ? ' is-reversed' : ''}">${isRev ? 'Posisi Terbalik (180°)' : 'Posisi Tegak'}</span>` : ''}
      ${card.deckFamily !== 'lenormand' ? `<span class="yesno-badge ${yesNoClass}">Jawaban Cepat: ${translateYesNo(yesNoKey)}</span>` : ''}
    </div>
    <h2 id="card-modal-title">${card.name}</h2>
    <p class="modal-meta">${metaParts.join(' · ')}</p>
    <span class="modal-section-label">${card.deckFamily === 'lenormand' ? 'Makna Klasik' : isRev ? 'Makna Terbalik (Aktif)' : 'Makna Tegak (Aktif)'}</span>
    <p class="modal-text">${isRev ? card.reversed : card.upright}</p>
    ${card.deckFamily !== 'lenormand' ? `<span class="modal-section-label">${isRev ? 'Makna Tegak' : 'Makna Terbalik'}</span><p class="modal-meta">${isRev ? card.upright : card.reversed}</p>` : ''}
    ${card.yesNoSummary ? `<span class="modal-section-label">Ringkasan</span><p class="modal-meta">${card.yesNoSummary}</p>` : ''}
    <span class="modal-section-label">Kata Kunci</span>
    <div class="keyword-row">
      ${card.keywords.map((kw) => `<span class="keyword-pill">${kw}</span>`).join('')}
    </div>
  `;

  if (typeof modalEl.showModal === 'function') {
    modalEl.showModal();
  }
}
