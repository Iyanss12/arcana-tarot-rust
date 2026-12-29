const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const SHUFFLE_CARD_COUNT = 8;
const MIDPOINT_MS = 380;
const TOTAL_MS = 760;

function wait(ms) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function isReducedMotion() {
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia(REDUCED_MOTION_QUERY).matches
  );
}

function createOverlay(backSrc, looping = false) {
  const overlay = document.createElement('div');
  overlay.className = `shuffle-overlay${looping ? ' is-looping' : ''}`;
  overlay.setAttribute('aria-hidden', 'true');

  const stack = document.createElement('div');
  stack.className = 'shuffle-stack';

  for (let i = 0; i < SHUFFLE_CARD_COUNT; i += 1) {
    const side = i % 2 === 0 ? 'left' : 'right';
    const card = document.createElement('div');
    card.className = `shuffle-card is-${side}`;
    card.style.setProperty('--i', String(Math.floor(i / 2)));
    card.style.setProperty('--z', String(i + 1));

    const img = document.createElement('img');
    img.src = backSrc;
    img.alt = '';
    img.className = 'card-img';
    card.appendChild(img);
    stack.appendChild(card);
  }

  const label = document.createElement('span');
  label.className = 'shuffle-caption';
  label.textContent = looping ? 'Tahan untuk terus mengocok...' : 'Mengocok dek...';

  overlay.appendChild(stack);
  overlay.appendChild(label);
  return overlay;
}

export async function playShuffleAnimation(deckSection, deckBoard, backSrc, onMidpointSwap) {
  if (isReducedMotion() || !deckSection || !deckBoard) {
    onMidpointSwap();
    return;
  }

  const overlay = createOverlay(backSrc, false);
  deckSection.classList.add('is-shuffling-stage');
  deckBoard.classList.add('is-hidden-for-shuffle');
  deckSection.appendChild(overlay);

  await wait(MIDPOINT_MS);
  onMidpointSwap();

  await wait(TOTAL_MS - MIDPOINT_MS);
  overlay.classList.add('is-fading');
  deckBoard.classList.remove('is-hidden-for-shuffle');
  deckBoard.classList.add('is-dealing');

  await wait(240);
  overlay.remove();
  deckSection.classList.remove('is-shuffling-stage');

  window.setTimeout(() => {
    deckBoard.classList.remove('is-dealing');
  }, 360);
}

export function createHoldShuffleController(deckSection, deckBoard, onTickSound) {
  let overlay = null;
  let tickTimer = null;
  let active = false;

  function start(backSrc) {
    if (active) return;
    active = true;
    if (isReducedMotion() || !deckSection || !deckBoard) return;

    overlay = createOverlay(backSrc, true);
    deckSection.classList.add('is-shuffling-stage');
    deckBoard.classList.add('is-hidden-for-shuffle');
    deckSection.appendChild(overlay);
    if (onTickSound) {
      onTickSound();
      tickTimer = window.setInterval(onTickSound, 540);
    }
  }

  async function stop(onDealSwap) {
    if (!active) return;
    active = false;
    if (tickTimer !== null) {
      window.clearInterval(tickTimer);
      tickTimer = null;
    }

    onDealSwap();

    if (!overlay || isReducedMotion() || !deckSection || !deckBoard) {
      if (overlay) overlay.remove();
      overlay = null;
      return;
    }

    const closing = overlay;
    overlay = null;
    closing.classList.add('is-fading');
    deckBoard.classList.remove('is-hidden-for-shuffle');
    deckBoard.classList.add('is-dealing');

    await wait(220);
    closing.remove();
    deckSection.classList.remove('is-shuffling-stage');

    window.setTimeout(() => {
      deckBoard.classList.remove('is-dealing');
    }, 340);
  }

  function isActive() {
    return active;
  }

  return { start, stop, isActive };
}
