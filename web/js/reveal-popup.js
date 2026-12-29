import { SPREAD_DEFS, resolveSlotLabels } from './profiles.js';
import { translateYesNo } from './tarot-data.js';
import { createMysticParticles } from './particles.js';

let supportsDisplayTransition;
function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  supportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return supportsDisplayTransition;
}

function supportsTopLayerExit() {
  return window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay();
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

function attachTilt(el) {
  const reduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !el) return;

  el.addEventListener('pointermove', (event) => {
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / Math.max(rect.width, 1);
    const py = (event.clientY - rect.top) / Math.max(rect.height, 1);
    el.style.setProperty('--tilt-x', `${((0.5 - py) * 12).toFixed(2)}deg`);
    el.style.setProperty('--tilt-y', `${((px - 0.5) * 14).toFixed(2)}deg`);
  });

  el.addEventListener('pointerleave', () => {
    el.style.setProperty('--tilt-x', '0deg');
    el.style.setProperty('--tilt-y', '0deg');
  });
}

function enableLightDismissFallback(dialogEl, closeFn) {
  if ('closedBy' in HTMLDialogElement.prototype) return;
  const isOutside = (event) => {
    const r = dialogEl.getBoundingClientRect();
    return (
      event.clientX < r.left ||
      event.clientX > r.right ||
      event.clientY < r.top ||
      event.clientY > r.bottom
    );
  };
  let pressedOutside = false;
  dialogEl.addEventListener('pointerdown', (event) => {
    pressedOutside = isOutside(event);
  });
  dialogEl.addEventListener('pointerup', (event) => {
    if (pressedOutside && isOutside(event)) {
      closeFn();
    }
  });
}

export function createRevealPopup(dialogEl, callbacks) {
  let particles = null;
  let paused = Boolean(callbacks?.isFxPaused?.());

  async function closePopup() {
    if (!dialogEl.open) return;
    if (!supportsTopLayerExit()) {
      dialogEl.setAttribute('data-closing', '');
      const animations = dialogEl.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((resolve) => window.setTimeout(resolve, 420)),
        ]);
      }
      if (!dialogEl.hasAttribute('data-closing')) return;
      dialogEl.removeAttribute('data-closing');
    }
    dialogEl.close();
  }

  dialogEl.addEventListener('cancel', (event) => {
    if (!supportsTopLayerExit()) {
      event.preventDefault();
      closePopup();
    }
  });

  dialogEl.addEventListener('close', () => {
    dialogEl.returnValue = '';
    particles?.destroy();
    particles = null;
  });

  enableLightDismissFallback(dialogEl, closePopup);

  function setPaused(nextPaused) {
    paused = Boolean(nextPaused);
    particles?.setPaused(paused);
  }

  function openForSlot(state, slotIdx, { animateFlip = true, backSrc, resolveFrontUrl }) {
    const picked = state.pickedCards[slotIdx];
    if (!picked) return;

    const spread = SPREAD_DEFS[state.spreadId] || SPREAD_DEFS.single;
    const labels = resolveSlotLabels(state.spreadId, state.topic, state.readingMode);
    const { card, cardNumber, slotLabel, orientation } = picked;
    const isRev = orientation === 'reversed';
    const isMajor = card.arcana === 'major';
    const aura = elementAuraClass(card);
    const frontSrc = getCardImageUrl(card, resolveFrontUrl);
    const meaning = isRev ? card.reversed : card.upright;
    const yesNoKey = isRev ? card.yesNoReversed : card.yesNoUpright;
    const yesNoClass = yesNoKey === 'no' ? 'is-no' : yesNoKey === 'maybe' ? 'is-maybe' : '';
    const readerName = state.readerName.trim();
    const reducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const shouldFlip = Boolean(animateFlip && !reducedMotion);

    const nextClosedIdx = state.pickedCards.findIndex((p, i) => i !== slotIdx && !p.revealed);
    const allPicked = state.pickedCards.length >= spread.count;
    const allRevealed = allPicked && state.pickedCards.every((p) => p.revealed);
    const metaParts = [card.suitLabel || card.arcanaLabel];
    if (card.element) {
      metaParts.push(
        card.deckFamily === 'lenormand'
          ? `Polaritas ${card.element}`
          : `Elemen ${card.element}`,
      );
    }
    if (card.astrologyLabel && card.deckFamily !== 'lenormand') {
      metaParts.push(card.astrologyLabel);
    }

    particles?.destroy();
    dialogEl.innerHTML = '';

    const shell = document.createElement('div');
    shell.className = `reveal-popup-shell ${aura}${isMajor ? ' is-major-reveal' : ''}`;

    const fxCanvas = document.createElement('canvas');
    fxCanvas.className = 'reveal-particles-canvas';
    fxCanvas.setAttribute('aria-hidden', 'true');
    shell.appendChild(fxCanvas);

    const closeTop = document.createElement('button');
    closeTop.type = 'button';
    closeTop.className = 'icon-btn reveal-close-btn';
    closeTop.setAttribute('aria-label', 'Tutup jendela pembukaan kartu');
    closeTop.textContent = '✕';
    closeTop.addEventListener('click', closePopup);
    shell.appendChild(closeTop);

    const grid = document.createElement('div');
    grid.className = 'reveal-popup-grid';

    // Left: 3D flip card reveal
    const artCol = document.createElement('div');
    artCol.className = 'reveal-art-col';

    const cardBtn = document.createElement('button');
    cardBtn.type = 'button';
    cardBtn.className = `reveal-flip-scene ${aura}${isMajor ? ' is-major-foil' : ''}${shouldFlip ? ' is-facedown' : ' is-flipped'}`;
    cardBtn.setAttribute('aria-label', `Perbesar gambar kartu ${card.name}`);
    cardBtn.innerHTML = `
      <span class="reveal-flip-inner">
        <span class="reveal-flip-face reveal-face-back">
          <img src="${backSrc}" alt="" class="card-img" />
          <span class="wax-badge-num">No. ${cardNumber}</span>
        </span>
        <span class="reveal-flip-face reveal-face-front${isRev ? ' is-reversed' : ''}">
          <img src="${frontSrc}" alt="${card.name} (${isRev ? 'Terbalik' : 'Tegak'})" class="card-img card-front-img" />
          <span class="foil-sheen" aria-hidden="true"></span>
        </span>
      </span>
    `;
    attachTilt(cardBtn);
    cardBtn.addEventListener('click', () => {
      callbacks.onZoom?.(picked);
    });

    const zoomCaption = document.createElement('span');
    zoomCaption.className = 'reveal-zoom-caption';
    zoomCaption.textContent = 'Klik kartu untuk memperbesar tafsir penuh';
    artCol.append(cardBtn, zoomCaption);

    // Right: illuminated grimoire copy
    const infoCol = document.createElement('div');
    infoCol.className = 'reveal-info-col';

    const eyebrow = document.createElement('p');
    eyebrow.className = 'reveal-eyebrow';
    eyebrow.textContent = readerName
      ? `✦ ${readerName} · ${slotLabel} · No. ${cardNumber} ✦`
      : `✦ ${state.topic} · ${slotLabel} · No. ${cardNumber} ✦`;

    const title = document.createElement('h1');
    title.id = 'reveal-popup-title';
    title.className = 'reveal-title';
    title.textContent = card.name;

    const seals = document.createElement('div');
    seals.className = 'reveal-seals-row';
    if (card.deckFamily !== 'lenormand') {
      const ori = document.createElement('span');
      ori.className = `wax-seal${isRev ? ' is-reversed' : ' is-upright'}`;
      ori.textContent = isRev ? 'Terbalik 180°' : 'Tegak';
      seals.appendChild(ori);

      const yn = document.createElement('span');
      yn.className = `wax-seal is-verdict ${yesNoClass}`;
      yn.textContent = `Jawaban: ${translateYesNo(yesNoKey)}`;
      seals.appendChild(yn);
    }
    const modeSeal = document.createElement('span');
    modeSeal.className = 'wax-seal is-neutral';
    modeSeal.textContent = state.readingMode;
    seals.appendChild(modeSeal);

    const meta = document.createElement('p');
    meta.className = 'reveal-meta';
    meta.textContent = metaParts.join(' · ');

    const divider = document.createElement('div');
    divider.className = 'ornate-rule';
    divider.setAttribute('aria-hidden', 'true');
    divider.textContent = '❦';

    const meaningEl = document.createElement('p');
    meaningEl.className = 'reveal-meaning';
    meaningEl.textContent = meaning;

    infoCol.append(eyebrow, title, seals, meta, divider, meaningEl);

    if (card.yesNoSummary) {
      const note = document.createElement('p');
      note.className = 'reveal-summary-note';
      note.textContent = card.yesNoSummary;
      infoCol.appendChild(note);
    }

    if (Array.isArray(card.keywords) && card.keywords.length > 0) {
      const kwRow = document.createElement('div');
      kwRow.className = 'keyword-row';
      card.keywords.slice(0, 6).forEach((kw) => {
        const pill = document.createElement('span');
        pill.className = 'keyword-pill';
        pill.textContent = kw;
        kwRow.appendChild(pill);
      });
      infoCol.appendChild(kwRow);
    }

    // Actions row
    const actions = document.createElement('div');
    actions.className = 'reveal-actions-row';

    if (nextClosedIdx !== -1) {
      const nextLabel = labels[nextClosedIdx] || state.pickedCards[nextClosedIdx].slotLabel;
      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'stage-btn is-primary reveal-primary-btn';
      nextBtn.autofocus = true;
      nextBtn.textContent = `✦ Buka Berikutnya (${nextLabel})`;
      nextBtn.addEventListener('click', () => callbacks.onRevealNext?.(nextClosedIdx));
      actions.appendChild(nextBtn);
    } else if (allRevealed && spread.count > 1) {
      const stageBtn = document.createElement('button');
      stageBtn.type = 'button';
      stageBtn.className = 'stage-btn is-primary reveal-primary-btn';
      stageBtn.autofocus = true;
      stageBtn.textContent = '✦ Lihat Semua & Analisis Lengkap';
      stageBtn.addEventListener('click', async () => {
        await closePopup();
        callbacks.onOpenStage?.();
      });
      actions.appendChild(stageBtn);
    } else if (allRevealed && spread.count === 1) {
      const stageBtn = document.createElement('button');
      stageBtn.type = 'button';
      stageBtn.className = 'stage-btn is-primary reveal-primary-btn';
      stageBtn.autofocus = true;
      stageBtn.textContent = '✦ Lihat Panggung & Analisis';
      stageBtn.addEventListener('click', async () => {
        await closePopup();
        callbacks.onOpenStage?.();
      });
      actions.appendChild(stageBtn);

      const reshuffleBtn = document.createElement('button');
      reshuffleBtn.type = 'button';
      reshuffleBtn.className = 'stage-btn';
      reshuffleBtn.textContent = 'Kocok & Tarik Lagi';
      reshuffleBtn.addEventListener('click', async () => {
        await closePopup();
        callbacks.onShuffleAgain?.();
      });
      actions.appendChild(reshuffleBtn);
    }

    const backToTableBtn = document.createElement('button');
    backToTableBtn.type = 'button';
    backToTableBtn.className = 'stage-btn';
    if (!actions.firstChild) backToTableBtn.autofocus = true;
    backToTableBtn.textContent = 'Kembali ke Meja';
    backToTableBtn.addEventListener('click', closePopup);
    actions.appendChild(backToTableBtn);

    infoCol.appendChild(actions);
    grid.append(artCol, infoCol);
    shell.appendChild(grid);

    // Bottom Recap Strip: "Jejak Bacaan Sesi Ini"
    const recapWrap = document.createElement('section');
    recapWrap.className = 'reveal-recap-bar';
    recapWrap.setAttribute('aria-label', 'Jejak bacaan sesi ini');

    const recapHead = document.createElement('span');
    recapHead.className = 'reveal-recap-heading';
    recapHead.textContent = 'Jejak Bacaan Sesi Ini';
    recapWrap.appendChild(recapHead);

    const recapList = document.createElement('div');
    recapList.className = 'reveal-recap-list';

    labels.forEach((lbl, idx) => {
      const item = state.pickedCards[idx];
      if (!item) {
        const emptyChip = document.createElement('div');
        emptyChip.className = 'recap-chip is-empty';
        emptyChip.innerHTML = `<span class="recap-slot">${lbl}</span><span class="recap-name">Belum dipilih</span>`;
        recapList.appendChild(emptyChip);
        return;
      }

      const chip = document.createElement('button');
      chip.type = 'button';
      const isCurrent = idx === slotIdx;
      if (!item.revealed) {
        chip.className = 'recap-chip is-closed';
        chip.innerHTML = `
          <img src="${backSrc}" alt="" class="recap-thumb" />
          <span class="recap-copy">
            <span class="recap-slot">${lbl}</span>
            <span class="recap-name">Tertutup · Buka</span>
          </span>
        `;
        chip.addEventListener('click', () => callbacks.onRevealNext?.(idx));
      } else {
        const thumbUrl = getCardImageUrl(item.card, resolveFrontUrl);
        const itemRev = item.orientation === 'reversed';
        chip.className = `recap-chip is-revealed${isCurrent ? ' is-current' : ''}`;
        chip.innerHTML = `
          <img src="${thumbUrl}" alt="" class="recap-thumb${itemRev ? ' is-reversed' : ''}" />
          <span class="recap-copy">
            <span class="recap-slot">${lbl}${isCurrent ? (animateFlip ? ' · Baru' : ' · Kini') : ''}</span>
            <span class="recap-name">${item.card.nameId || item.card.name}</span>
          </span>
        `;
        if (!isCurrent) {
          chip.addEventListener('click', () => callbacks.onInspectSlot?.(idx));
        }
      }
      recapList.appendChild(chip);
    });

    recapWrap.appendChild(recapList);
    shell.appendChild(recapWrap);
    dialogEl.appendChild(shell);

    if (!dialogEl.open) {
      dialogEl.showModal();
    }

    particles = createMysticParticles(fxCanvas, {
      ambient: true,
      ambientCount: 22,
      paused,
    });

    if (shouldFlip) {
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          cardBtn.classList.remove('is-facedown');
          cardBtn.classList.add('is-flipped');
          particles?.burst(0.28, 0.44, card.element, isMajor ? 52 : 34);
        });
      });
    } else if (animateFlip && !paused) {
      particles?.burst(0.28, 0.44, card.element, isMajor ? 36 : 22);
    }
  }

  return {
    openForSlot,
    close: closePopup,
    setPaused,
    isOpen: () => dialogEl.open,
  };
}
