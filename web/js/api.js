async function postJson(url, payload) {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function loadCatalog() {
  const res = await fetch('/data/tarot-cards.json', { cache: 'default' });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return res.json();
}

export async function loadExternalSkins() {
  try {
    const res = await fetch('/api/skins', { cache: 'no-store' });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export function savePick(payload) {
  return postJson('/api/pick', payload);
}

export function resetPick(payload) {
  return postJson('/api/reset', payload);
}

export function saveHistoryEntry(entry) {
  return postJson('/api/history', entry);
}

export async function loadHistory() {
  try {
    const res = await fetch('/api/history', { cache: 'no-store' });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export function clearHistory() {
  return postJson('/api/history/clear', {});
}
