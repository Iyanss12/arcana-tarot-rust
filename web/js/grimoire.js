export function buildGrimoireStats(allRwsCards, historyEntries) {
  const statsMap = new Map();

  for (const entry of historyEntries) {
    if (entry.deck_id === 'lenormand-36') continue;
    const cards = Array.isArray(entry.cards) ? entry.cards : [];
    for (const c of cards) {
      if (!c.id) continue;
      const existing = statsMap.get(c.id) || {
        total: 0,
        upright: 0,
        reversed: 0,
        lastSeen: null,
      };
      existing.total += 1;
      if (c.orientation === 'reversed') existing.reversed += 1;
      else existing.upright += 1;
      if (!existing.lastSeen || (entry.updatedAt && entry.updatedAt > existing.lastSeen)) {
        existing.lastSeen = entry.updatedAt || null;
      }
      statsMap.set(c.id, existing);
    }
  }

  const items = allRwsCards.map((card) => {
    const stat = statsMap.get(card.id) || { total: 0, upright: 0, reversed: 0, lastSeen: null };
    return {
      card,
      unlocked: stat.total > 0,
      ...stat,
    };
  });

  const unlockedCount = items.filter((item) => item.unlocked).length;
  return { items, unlockedCount, totalCount: allRwsCards.length };
}

export function renderGrimoire({
  summaryEl,
  progressFillEl,
  gridEl,
  allRwsCards,
  historyEntries,
  filter,
  onInspectUnlocked,
}) {
  const { items, unlockedCount, totalCount } = buildGrimoireStats(allRwsCards, historyEntries);
  const pct = totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;

  summaryEl.textContent = `${unlockedCount} / ${totalCount} Kartu Terbuka (${pct}%)`;
  progressFillEl.style.width = `${pct}%`;

  const visible = items.filter((item) => {
    if (filter === 'unlocked') return item.unlocked;
    if (filter === 'locked') return !item.unlocked;
    return true;
  });

  gridEl.innerHTML = '';
  if (visible.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'grimoire-empty';
    empty.textContent =
      filter === 'unlocked'
        ? 'Belum ada kartu yang terbuka di riwayat.'
        : 'Seluruh kartu sudah terbuka di Grimoire!';
    gridEl.appendChild(empty);
    return;
  }

  for (const item of visible) {
    const { card, unlocked, total, upright, reversed } = item;
    const tile = document.createElement(unlocked ? 'button' : 'div');
    tile.className = `grimoire-tile${unlocked ? ' is-unlocked' : ' is-locked'}`;
    if (unlocked) {
      tile.type = 'button';
      tile.setAttribute(
        'aria-label',
        `${card.name}: muncul ${total} kali (${upright} tegak, ${reversed} terbalik)`,
      );
      tile.addEventListener('click', () => {
        onInspectUnlocked({
          card,
          cardNumber: null,
          slotLabel: `Grimoire · ${total}× keluar`,
          orientation: reversed > upright ? 'reversed' : 'upright',
        });
      });
    }

    const upPct = total > 0 ? Math.round((upright / total) * 100) : 0;

    tile.innerHTML = `
      <div class="grimoire-art">
        <img src="${card.imageUrl}" alt="${unlocked ? card.name : 'Kartu terkunci'}" class="card-img" loading="lazy" />
        ${unlocked ? `<span class="grimoire-count">${total}×</span>` : `<span class="grimoire-lock" aria-hidden="true">?</span>`}
      </div>
      <div class="grimoire-name">${unlocked ? card.name : 'Terkunci'}</div>
      ${
        unlocked
          ? `
            <div class="grimoire-ratio-bar" title="${upright} Tegak · ${reversed} Terbalik">
              <span class="grimoire-ratio-up" style="width:${upPct}%"></span>
            </div>
            <div class="grimoire-ratio-text">${upright}T / ${reversed}B</div>
          `
          : `<div class="grimoire-ratio-text">${card.arcana === 'major' ? 'Mayor' : 'Minor'}</div>`
      }
    `;

    gridEl.appendChild(tile);
  }
}
