export function createPoniToast(toastEl, textEl) {
  let hideTimer = null;

  function show(message, tone = 'gold', durationMs = 2800) {
    if (!toastEl || !textEl) return;

    if (hideTimer !== null) {
      window.clearTimeout(hideTimer);
      hideTimer = null;
    }

    textEl.textContent = message;
    toastEl.classList.remove('is-saved', 'is-error', 'is-visible');
    if (tone === 'saved') toastEl.classList.add('is-saved');
    if (tone === 'error') toastEl.classList.add('is-error');

    // Restart slide-down transition cleanly when called back-to-back
    void toastEl.offsetWidth;
    toastEl.classList.add('is-visible');

    hideTimer = window.setTimeout(() => {
      toastEl.classList.remove('is-visible');
      hideTimer = null;
    }, durationMs);
  }

  return { show };
}
