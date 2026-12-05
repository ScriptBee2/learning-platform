export function shuffle(items) {
  const shuffled = items.slice();
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function pick(items) {
  return items[Math.floor(Math.random() * items.length)];
}

// Ein zufälliges Element außer `except`; null, wenn es kein anderes gibt.
export function pickOther(items, except) {
  const others = items.filter(item => item !== except);
  return others.length ? pick(others) : null;
}
