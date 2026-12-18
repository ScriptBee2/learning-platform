import { deadline, WAIT_MS } from "./browser.js";

// Controllable time for browser tests, without our own replacement of setTimeout and Date: DevTools "virtual time".
// clock.install(page) stops the page's time (call it only after loading: before, it would stop the loading itself).
// clock.advance(ms) lets exactly this much time pass, at once; timers, animation frames, Date.now and performance.now move with it.
// Loading over the network during advancing is waited for (pauseIfNetworkFetchesPending).
// While the clock stands, even 0 ms timers run only with advance: tests with the clock advance after every step.
export async function install(page) {
  if (!page.clockInstalled) {
    page.on(message => { if (message.method === "Emulation.virtualTimeBudgetExpired") page.clockWaiting?.(); });
    page.clockInstalled = true;
  }
  await page.send("Emulation.setVirtualTimePolicy", { policy: "pause" });
  // Animation frames do not run by themselves in DevTools time (no screen, no frame): while the clock stands,
  // every frame comes after 16 ms through a timer that runs with the clock (cancelling to match)
  await page.evaluate(`window.requestAnimationFrame = callback => setTimeout(() => callback(performance.now()), 16);
    window.cancelAnimationFrame = id => clearTimeout(id)`);
}

// Gives up after WAIT_MS of real time (e.g. a request that never answers keeps the clock waiting)
export function advance(page, ms) {
  const done = new Promise((resolve, reject) => {
    page.clockWaiting = () => { page.clockWaiting = null; resolve(); };
    page.send("Emulation.setVirtualTimePolicy", { policy: "pauseIfNetworkFetchesPending", budget: ms }).catch(reject);
  });
  return deadline(done, WAIT_MS, () => `clock: ${ms} ms did not pass\nPage errors: ${page.errors.join(" | ") || "none"}`);
}

// Lets the clock run again; needed before loading a new page, otherwise loading waits for the stopped time.
// Careful: from now on the time of this tab runs as fast as possible, not in real time (virtual time cannot be
// switched off). A test with the clock therefore uses a tab of its own (withApp in app.js) and closes it afterwards.
export async function uninstall(page) {
  if (page.clockInstalled) await page.send("Emulation.setVirtualTimePolicy", { policy: "advance" });
}
