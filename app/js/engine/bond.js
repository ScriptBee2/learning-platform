// Panel „Bindung bauen“ (design/periodic-table.md, Bindungsleiste and Bindungsfilm): the bond mode on the table
// of the main part (ctx.main from js/engine/periodic-table.js), the bond bar at the bottom of the page and the
// bond film as a dialog (on the phone always a view). Plan and film come from the lib.
import { cloneTemplate, translateDom, setAccent } from "../core/dom.js";
import { MathTex, setMath } from "../core/math.js";
import { openOverlay } from "../core/dialog.js";
import { iconSvg } from "../core/icons.js";
import { PHONE } from "../core/phone.js";
import { pauseTips } from "../core/mascot.js";
import { panelStart } from "../core/learning-round.js";
import { elementName } from "./elements.js";
import { isMainGroup, categoryClass } from "../../lib/periodic-table/periodic-table.js";
import { planBond, bondKind } from "../../lib/periodic-table/bond.js";
import { createBondFilm } from "../../lib/periodic-table/bond-film.js";
import { libTexts } from "./periodic-table.js";

const TEXT = "chemistry.periodic-table.text.";
export const PANEL = {
  key: "bond",
  title: `${TEXT}bond.title`,
  icon: "bond",
  accent: "cyan",
  start: `${TEXT}bond.title`,
  bottombarLabel: `${TEXT}bond.heading`,
};
const MOTION_REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)");

export function mount(slot, data, ctx) {
  if (!ctx.main?.pick) throw new Error("bond: no periodic table on this page");
  const libT = libTexts(ctx.t);
  const name = symbol => elementName(symbol, ctx.t);
  const molecules = data?.molecules ?? [];
  const anions = data?.anions ?? [];
  panelStart(slot, ctx.t(PANEL.start), PANEL.key, ctx);

  let bar = null;
  let picks = [];   // symbols, at most two, oldest first
  let film = null;  // { entry } of the open film dialog
  let done = null;
  let barSize = null;   // ResizeObserver of the bar: --bond-bar-h, the room the table keeps free below

  const elementOf = symbol => ctx.main.elements.find(element => element.symbol === symbol);

  function showPicks() {
    const picked = bar.querySelector(".bond-bar__picked");
    picked.replaceChildren();
    if (picks.length === 0) {
      const hint = cloneTemplate("bond-bar-hint");
      translateDom(hint, ctx.t);
      picked.append(hint);
    }
    picks.forEach((symbol, i) => {
      if (i > 0) {
        picked.append(cloneTemplate("bond-plus"));
      }
      const chip = cloneTemplate("bond-pick").firstElementChild;
      chip.dataset.category = categoryClass(elementOf(symbol).category);
      chip.querySelector(".bond-pick__symbol").textContent = symbol;
      chip.setAttribute("aria-label", libT("bond.remove", { el: name(symbol) }));
      chip.addEventListener("click", () => {
        picks.splice(i, 1);
        update();
      });
      picked.append(chip);
    });
    bar.querySelector(".bond-bar__go").disabled = picks.length === 0;
  }
  function update() {
    ctx.main.table.setSelected(picks);
    showPicks();
  }
  function onPick(element) {
    picks.push(element.symbol);
    if (picks.length > 2) picks.shift();
    update();
  }

  function closeFilm() {
    film?.entry.close();
  }
  function openFilm() {
    const plan = planBond(picks.map(elementOf), { molecules, anions, t: libT, name });
    const dialog = cloneTemplate("bond-film").firstElementChild;
    translateDom(dialog, ctx.t);
    setAccent(dialog, PANEL.accent);   // title bar and × on the accent (--cyan)
    const label = dialog.querySelector(".bond-film__title > span");
    label.innerHTML = iconSvg("bond");
    label.append(ctx.t(`${TEXT}bond.heading`));
    const plus = cloneTemplate("bond-plus").firstElementChild.textContent;
    dialog.querySelector(".bond-film__chip").textContent = picks.join(` ${plus} `);
    const close = dialog.querySelector(".close");
    const quit = dialog.querySelector(".bond-film__quit");
    const body = dialog.querySelector(".bond-film__body");
    const stopView = dialog.querySelector(".bond-film__stop");
    const caption = dialog.querySelector(".bond-film__caption");
    const end = dialog.querySelector(".bond-film__end");
    const [again, other] = dialog.querySelectorAll(".bond-film__buttons .btn");

    let player = null;
    let focus = PHONE.matches ? quit : close;   // × hidden on the phone: the first button gets the focus
    if (plan.kind === "none") {
      body.hidden = true;
      stopView.hidden = false;
      stopView.querySelector(".bond-film__stop-title").textContent = plan.title;
      setMath(stopView.querySelector("p"), MathTex.html(plan.text), ctx.t);
      focus = stopView.querySelector(".btn");
    } else {
      dialog.querySelector(".bond-film__formula").textContent = plan.formula;
      dialog.querySelector(".bond-film__name").textContent = plan.name ?? "";
      dialog.querySelector(".bond-film__type").textContent = bondKind(plan, libT).label;
      player = createBondFilm(dialog.querySelector(".bond-film__stage svg"), plan, {
        t: libT,
        name,
        reducedMotion: MOTION_REDUCED.matches,
        follow: PHONE,
        say: html => {
          setMath(caption, MathTex.html(html), ctx.t);
          caption.classList.remove("is-in");
          void caption.offsetWidth;   // restart the entrance
          caption.classList.add("is-in");
        },
        done: () => end.classList.add("is-shown"),
      });
    }

    const entry = openOverlay(dialog, {
      view: "fixed",
      focus,
      onClose: () => {
        player?.stop();
        film = null;
        if (bar) bar.hidden = false;
      },
    });
    film = { entry };
    if (PHONE.matches) bar.hidden = true;   // phone: the film takes the place of the bar
    for (const button of [close, quit, other, stopView.querySelector(".btn")]) button.addEventListener("click", closeFilm);
    again.addEventListener("click", () => {
      end.classList.remove("is-shown");
      caption.replaceChildren();
      player.stop();
      player.play();
    });
    player?.play();
  }

  function finish() {
    closeFilm();
    ctx.main.unpick();
    barSize?.disconnect();
    barSize = null;
    document.documentElement.style.removeProperty("--bond-bar-h");
    bar?.remove();
    bar = null;
    picks = [];
    pauseTips(ctx.tips, false);
  }

  return {
    // open(done): the bond mode on the table (tab „Bindung“ or the start button); returns its closer
    open(onDone) {
      finish();
      done = onDone;
      bar = cloneTemplate("bond-bar").firstElementChild;
      translateDom(bar, ctx.t);
      bar.querySelector(".bond-bar__go").addEventListener("click", openFilm);
      bar.querySelector(".bond-bar__finish").addEventListener("click", () => {
        finish();
        const after = done;
        done = null;
        after?.();
      });
      document.querySelector("main.container").after(bar);   // a child of body, after the main part
      barSize = new ResizeObserver(() => {
        document.documentElement.style.setProperty("--bond-bar-h", `${bar.offsetHeight}px`);
      });
      barSize.observe(bar);
      ctx.main.pick({ pickable: isMainGroup, onPick });
      update();
      pauseTips(ctx.tips, PHONE.matches);   // phone: hint and tip mascot give way to the bar
      return () => {
        done = null;
        finish();
      };
    },
  };
}
