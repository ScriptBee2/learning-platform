// Chance: what is random takes random = Math.random as its last parameter (testable).

export function shuffle(list, random = Math.random) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// a random item; null for an empty list
export function pick(list, random = Math.random) {
  return list.length ? list[Math.floor(random() * list.length)] : null;
}

// a random item other than except; null if there is no other
export function pickOther(list, except, random = Math.random) {
  const others = list.filter(item => item !== except);
  return others.length ? pick(others, random) : null;
}
