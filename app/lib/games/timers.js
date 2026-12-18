// Collects timeouts, intervals and animation frames, so that a game can stop everything at once
// when it is cancelled or closed.
export function createTimers() {
  const timeouts = new Set();
  const intervals = new Set();
  const frames = new Set();

  return {
    later(callback, ms) {
      const id = setTimeout(() => { timeouts.delete(id); callback(); }, ms);
      timeouts.add(id);
      return id;
    },
    every(callback, ms) {
      const id = setInterval(callback, ms);
      intervals.add(id);
      return id;
    },
    frame(callback) {
      const id = requestAnimationFrame(timestamp => { frames.delete(id); callback(timestamp); });
      frames.add(id);
      return id;
    },
    // stops one timeout, interval or frame
    cancel(id) {
      if (timeouts.delete(id)) clearTimeout(id);
      if (intervals.delete(id)) clearInterval(id);
      if (frames.delete(id)) cancelAnimationFrame(id);
    },
    clear() {
      timeouts.forEach(id => clearTimeout(id));
      intervals.forEach(id => clearInterval(id));
      frames.forEach(id => cancelAnimationFrame(id));
      timeouts.clear();
      intervals.clear();
      frames.clear();
    }
  };
}
