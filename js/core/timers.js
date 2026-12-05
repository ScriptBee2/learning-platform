// Sammelt Timeouts, Intervalle und Animation-Frames, damit ein Spiel beim
// Abbrechen oder Schließen alles auf einmal stoppen kann.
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
    cancel(id) {
      if (timeouts.delete(id)) clearTimeout(id);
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
