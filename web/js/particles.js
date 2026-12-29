const ELEMENT_PALETTES = {
  api: ['rgba(255, 206, 128, 0.95)', 'rgba(244, 134, 62, 0.9)', 'rgba(255, 240, 198, 0.95)'],
  air: ['rgba(148, 224, 248, 0.92)', 'rgba(92, 186, 232, 0.88)', 'rgba(232, 248, 255, 0.95)'],
  udara: ['rgba(238, 236, 226, 0.92)', 'rgba(230, 202, 146, 0.88)', 'rgba(255, 252, 240, 0.95)'],
  tanah: ['rgba(154, 222, 178, 0.92)', 'rgba(232, 198, 124, 0.88)', 'rgba(210, 244, 218, 0.95)'],
  default: ['rgba(248, 218, 150, 0.95)', 'rgba(222, 172, 92, 0.88)', 'rgba(255, 244, 214, 0.95)'],
};

function pickColor(element) {
  const key = String(element || '').toLowerCase();
  const palette = ELEMENT_PALETTES[key] || ELEMENT_PALETTES.default;
  return palette[Math.floor(Math.random() * palette.length)];
}

function makeAmbientMote(width, height, randomY = true) {
  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : height + Math.random() * 26,
    radius: 0.9 + Math.random() * 2.1,
    vx: (Math.random() - 0.5) * 0.16,
    vy: -(0.14 + Math.random() * 0.34),
    alpha: 0.18 + Math.random() * 0.52,
    phase: Math.random() * Math.PI * 2,
    twinkleSpeed: 0.012 + Math.random() * 0.02,
    color: pickColor(Math.random() < 0.72 ? 'default' : 'udara'),
  };
}

export function createMysticParticles(canvas, options = {}) {
  const ambientEnabled = options.ambient !== false;
  const ambientCount = Number(options.ambientCount) || 34;
  if (!canvas || typeof canvas.getContext !== 'function') {
    return {
      burst() {},
      setPaused() {},
      isPaused: () => true,
      destroy() {},
    };
  }

  const ctx = canvas.getContext('2d');
  const reducedMotionQuery =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;

  let width = 1;
  let height = 1;
  let dpr = 1;
  let rafId = null;
  let paused = Boolean(options.paused);
  let active = true;
  let ambientMotes = [];
  let burstMotes = [];

  function isMotionBlocked() {
    return paused || document.hidden || Boolean(reducedMotionQuery?.matches);
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (ambientEnabled && ambientMotes.length === 0) {
      ambientMotes = Array.from({ length: ambientCount }, () => makeAmbientMote(width, height, true));
    }
  }

  function clear() {
    ctx.clearRect(0, 0, width, height);
  }

  function drawGlowDot(x, y, radius, alpha, color) {
    const grad = ctx.createRadialGradient(x, y, 0, x, y, radius * 3.1);
    grad.addColorStop(0, color);
    grad.addColorStop(0.45, color);
    grad.addColorStop(1, 'rgba(255, 224, 150, 0)');
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, radius * 3.1, 0, Math.PI * 2);
    ctx.fill();
  }

  function tick() {
    rafId = null;
    if (!active || isMotionBlocked()) {
      clear();
      return;
    }

    clear();

    if (ambientEnabled) {
      for (let i = 0; i < ambientMotes.length; i += 1) {
        const m = ambientMotes[i];
        m.phase += m.twinkleSpeed;
        m.x += m.vx + Math.sin(m.phase) * 0.14;
        m.y += m.vy;
        if (m.y < -16 || m.x < -16 || m.x > width + 16) {
          ambientMotes[i] = makeAmbientMote(width, height, false);
          continue;
        }
        const twinkle = 0.6 + Math.sin(m.phase * 1.4) * 0.4;
        drawGlowDot(m.x, m.y, m.radius, m.alpha * twinkle, m.color);
      }
    }

    for (let i = burstMotes.length - 1; i >= 0; i -= 1) {
      const b = burstMotes[i];
      b.life += 1;
      b.vx *= 0.965;
      b.vy = b.vy * 0.965 - 0.015;
      b.x += b.vx;
      b.y += b.vy;
      const ratio = 1 - b.life / b.maxLife;
      if (ratio <= 0) {
        burstMotes.splice(i, 1);
        continue;
      }
      drawGlowDot(b.x, b.y, b.radius * (0.65 + ratio * 0.5), ratio * b.alpha, b.color);
    }

    ctx.globalAlpha = 1;
    if (ambientEnabled || burstMotes.length > 0) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  function ensureRunning() {
    if (!active || rafId !== null || isMotionBlocked()) return;
    rafId = window.requestAnimationFrame(tick);
  }

  function burst(xRatio = 0.5, yRatio = 0.5, element = 'default', count = 34) {
    if (!active || isMotionBlocked()) return;
    resize();
    const ox = width * xRatio;
    const oy = height * yRatio;
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.8 + Math.random() * 3.8;
      burstMotes.push({
        x: ox + (Math.random() - 0.5) * 18,
        y: oy + (Math.random() - 0.5) * 18,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.7,
        radius: 1.2 + Math.random() * 2.5,
        alpha: 0.55 + Math.random() * 0.45,
        life: 0,
        maxLife: 42 + Math.floor(Math.random() * 44),
        color: pickColor(i % 3 === 0 ? 'default' : element),
      });
    }
    ensureRunning();
  }

  function setPaused(nextPaused) {
    paused = Boolean(nextPaused);
    if (paused) {
      burstMotes = [];
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      clear();
    } else {
      resize();
      ensureRunning();
    }
  }

  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
  if (ro) ro.observe(canvas);

  const onVis = () => {
    if (document.hidden) {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    } else {
      ensureRunning();
    }
  };
  document.addEventListener('visibilitychange', onVis);

  const onMotionChange = () => {
    if (reducedMotionQuery?.matches) {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      clear();
    } else {
      ensureRunning();
    }
  };
  reducedMotionQuery?.addEventListener?.('change', onMotionChange);

  resize();
  ensureRunning();

  return {
    burst,
    setPaused,
    isPaused: () => paused,
    resize,
    destroy() {
      active = false;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      reducedMotionQuery?.removeEventListener?.('change', onMotionChange);
    },
  };
}
