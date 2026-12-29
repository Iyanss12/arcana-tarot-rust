const ELEMENT_ORDER = ['Api', 'Air', 'Udara', 'Tanah'];

function dignityRelation(a, b) {
  if (!a || !b) return null;
  const pair = [a, b].sort().join('+');
  if (pair === 'Api+Udara' || pair === 'Air+Tanah') {
    return { status: 'support', label: 'Saling Menguatkan' };
  }
  if (pair === 'Air+Api' || pair === 'Tanah+Udara') {
    return { status: 'tense', label: 'Tegang' };
  }
  return { status: 'neutral', label: 'Netral' };
}

export function computeMacroAnalysis(pickedCards, deckId) {
  if (!deckId || !deckId.startsWith('rws-') || pickedCards.length === 0) {
    return null;
  }

  let majorCount = 0;
  let minorCount = 0;
  let uprightCount = 0;
  let reversedCount = 0;
  const elements = { Api: 0, Air: 0, Udara: 0, Tanah: 0 };

  for (const picked of pickedCards) {
    const card = picked.card;
    if (card.arcana === 'major') majorCount += 1;
    else minorCount += 1;

    if (picked.orientation === 'reversed') reversedCount += 1;
    else uprightCount += 1;

    if (ELEMENT_ORDER.includes(card.element)) {
      elements[card.element] += 1;
    }
  }

  const missingElements = ELEMENT_ORDER.filter((el) => elements[el] === 0);

  const dignities = [];
  for (let i = 0; i < pickedCards.length - 1; i += 1) {
    const left = pickedCards[i];
    const right = pickedCards[i + 1];
    const rel = dignityRelation(left.card.element, right.card.element);
    if (!rel) continue;
    dignities.push({
      fromSlot: left.slotLabel,
      toSlot: right.slotLabel,
      fromElement: left.card.element,
      toElement: right.card.element,
      status: rel.status,
      label: rel.label,
    });
  }

  return {
    majorCount,
    minorCount,
    uprightCount,
    reversedCount,
    elements,
    missingElements,
    dignities,
  };
}
