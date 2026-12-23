// Stage of the explanation player (design/player.md):
// loads the description of an explanation (js/explain/<id>.js, export default), builds the toolbox D,
// plays one scene into the SVG and stops it when the player turns the page.
// Only this file asks whether the page is a phone; the explanation files never do.
import { url } from "../core/paths.js";
import { inlineSvg, translateDom } from "../core/dom.js";
import { PHONE } from "../core/phone.js";
import { STAGE_SIZE, viewBoxOf } from "./stage-size.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const PC_VIEWBOX = viewBoxOf(STAGE_SIZE.pc);   // landscape stage; a phone version brings its own
// reduced motion (DESIGN.md, „Formen, Schatten, Ebenen, Bewegung“): every movement jumps to its end, the reading pauses stay real time
const MOTION_REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)");
const FIELDS = ["accent", "scenes", "phone", "tools", "wide", "prepare", "zoom"];
// zoom: how long the finished picture stays large before the stage turns to the rows (design/player.md,
// „Bild und Rechnung umschalten“); a reading pause, real time also with reduced motion
const ZOOM_DELAY = 1500;

const easeInOut = t => 0.5 - Math.cos(Math.PI * t) / 2;
const easeBack = t => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

function polar(r, deg) {
  const a = deg * Math.PI / 180;
  return [r * Math.cos(a), r * Math.sin(a)];
}

// the labels of the explanation (data/explain/<id>.json, already resolved): D.t("key", { n })
function labelTranslator(labels = {}) {
  return (key, params = {}) => {
    if (!Object.hasOwn(labels, key)) {
      console.warn(`label missing in explanation: ${key}`);
      return key;
    }
    return String(labels[key]).replace(/\{(\w+)\}/g, (match, name) => params[name] ?? match);
  };
}

// stored crops of the stage, one per scene { viewBox?, phoneViewBox? } (written by
// tools/fit-drawings.js, design/player.md); a value that is not "x y width height" is left out with a warning
const CROP = /^-?\d+(\.\d+)? -?\d+(\.\d+)? \d+(\.\d+)? \d+(\.\d+)?$/;
export function cropsOf(id, scenes) {
  const valid = value => {
    if (value === undefined) return null;
    if (typeof value === "string" && CROP.test(value) && value.split(" ").slice(2).every(size => Number(size) > 0)) return value;
    console.warn(`explanation ${id}: crop is not "x y width height": ${value}`);
    return null;
  };
  return (Array.isArray(scenes) ? scenes : []).map(scene => ({ viewBox: valid(scene?.viewBox), phoneViewBox: valid(scene?.phoneViewBox) }));
}

// loadStage(id, ctx, crops): ctx.t (page translator), ctx.labels (labels of the explanation), ctx.narrator() (or null);
// crops from cropsOf (none: the whole stage)
export async function loadStage(id, ctx, crops = []) {
  const module = await import(url(`js/explain/${id}.js`));
  return makeStage(id, module.default, ctx, crops);
}

// Picture and rows of a step with a picture and rows (sceneLines in js/explain/katex-lines.js) (design/player.md,
// „Bild und Rechnung umschalten“): the stage shows the picture large ("picture") or the rows large ("calc"), as
// data-view on div.expl-stage; the button .expl-zoom in the same cell of the player and a tap on the picture switch.
// PC (expl-stage--zoom): the picture beside its rows glides; phone (expl-stage--flip): only one of both is shown.
// host: div.expl-stage; t: page translator. Listeners on the dialog only (they go with it).
// A stage outside the player (without the button) still switches by itself and by a tap on the picture.
function stageZoom(host, t) {
  const button = host.parentElement?.querySelector(":scope > .expl-zoom") ?? null;
  let touched = false;   // the child has switched in this step: no switch of its own any more
  const show = view => {
    host.dataset.view = view;
    button?.setAttribute("aria-label", t(view === "picture" ? "explainer.show-calc" : "explainer.show-picture"));
  };
  const toggle = () => {
    if (!host.dataset.view) return;
    touched = true;
    show(host.dataset.view === "picture" ? "calc" : "picture");
  };
  button?.addEventListener("click", toggle);
  host.addEventListener("click", event => {
    if (event.target.closest(".expl-lines__image")) toggle();
  });
  return {
    // a new step (also ↻): mode "zoom" (PC, the explanation has zoom), "flip" (phone) or null; the step starts with
    // the picture large
    start(mode) {
      touched = false;
      host.classList.toggle("expl-stage--zoom", mode === "zoom");
      host.classList.toggle("expl-stage--flip", mode === "flip");
      this.update();
    },
    // only a step with a picture and rows can switch (PC: the picture beside its rows); called at the start and at
    // the end of the scene
    update() {
      const image = host.querySelector(":scope > .expl-lines > .expl-lines__image");
      const lines = image?.parentElement;
      const picture = Boolean(image) && (
        (host.classList.contains("expl-stage--zoom") && lines.classList.contains("expl-lines--beside")) ||
        (host.classList.contains("expl-stage--flip") && Boolean(lines.querySelector(":scope > .expl-lines__calc"))));
      if (button) button.hidden = !picture;
      if (!picture) delete host.dataset.view;
      else if (!host.dataset.view) show("picture");
    },
    // the drawing is done: after the pause the rows large, unless the child has switched
    done() {
      if (!touched && host.dataset.view === "picture") show("calc");
    },
  };
}

// the stage of one explanation; id only names it in warnings
async function makeStage(id, description, ctx, crops = []) {
  if (!description || !Array.isArray(description.scenes)) throw new Error(`explanation ${id}: no scenes`);
  for (const key of Object.keys(description)) {
    if (!FIELDS.includes(key)) console.warn(`explanation ${id}: unknown field ${key}`);
  }
  const { scenes, phone, tools, prepare } = description;
  if (phone && phone.scenes?.length !== scenes.length) {
    throw new Error(`explanation ${id}: ${phone.scenes?.length} phone scenes for ${scenes.length} scenes`);
  }
  const prepared = prepare ? await prepare(ctx.t) : {};
  const t = labelTranslator(ctx.labels);
  let token = 0;   // a scene stops as soon as the token changes (next scene, close)
  let zoom = null;   // stageZoom of the dialog, made at the first scene that needs it

  function play(svg, index) {
    const myToken = ++token;
    // the stage box; a step in the layout of the solution stage (sceneLines in js/explain/katex-lines.js) has hidden
    // the SVG or moved it into its frame as the picture: the SVG goes back, the frame goes
    const host = svg.closest(".expl-stage") ?? svg.parentElement;
    host.querySelector(":scope > .expl-lines")?.remove();
    if (svg.parentElement !== host) host.prepend(svg);
    svg.removeAttribute("hidden");
    svg.style.removeProperty("--expl-lines-image-width");
    svg.replaceChildren();
    const onPhone = PHONE.matches && Boolean(phone);
    const crop = crops[index] ?? {};
    svg.setAttribute("viewBox", onPhone ? (crop.phoneViewBox ?? phone.viewBox) : (crop.viewBox ?? PC_VIEWBOX));
    // data-scene: the scene now playing (its index); data-scene-done once it has finished (tools/stage-crop.js
    // measures a scene from its start to its end)
    svg.dataset.scene = String(index);
    delete svg.dataset.sceneDone;
    host.classList.toggle("expl-stage--tall", onPhone);
    // switch picture | rows: on the PC if the explanation has zoom, on the phone always
    const mode = onPhone ? "flip" : description.zoom ? "zoom" : null;
    if (mode) zoom ??= stageZoom(host, ctx.t);
    delete host.dataset.view;   // every step starts with the picture large
    zoom?.start(mode);

    const el = (tag, attrs = {}, parent = svg) => {
      const node = document.createElementNS(SVG_NS, tag);
      for (const key in attrs) node.setAttribute(key, attrs[key]);
      parent.appendChild(node);
      return node;
    };
    const txt = (text, attrs, parent) => {
      const node = el("text", attrs, parent);
      node.textContent = text;
      return node;
    };
    // time from now on, frame by frame; ends silently when the player turns the page
    const run = (ms, step) => new Promise(resolve => {
      const t0 = performance.now();
      (function frame(now) {
        if (myToken !== token) return;
        const progress = ms > 0 ? Math.min(1, (now - t0) / ms) : 1;
        step(progress);
        if (progress < 1) requestAnimationFrame(frame); else resolve();
      })(t0);
    });
    const tween = (ms, step, ease = easeInOut) => {
      if (!MOTION_REDUCED.matches) return run(ms, progress => step(ease(progress)));
      if (myToken !== token) return new Promise(() => {});   // stopped: never goes on, like run
      step(ease(1));
      return Promise.resolve();
    };
    const wait = ms => run(ms, () => {});
    const fadeIn = (node, ms = 400) => tween(ms, k => node.setAttribute("opacity", k));
    const fadeOut = (node, ms = 400) => tween(ms, k => node.setAttribute("opacity", 1 - k));
    const sparkle = (x, y, rad) => {
      for (let i = 0; i < 6; i++) {
        const p = polar(rad + 8, i * 60 + 15);
        const star = el("path", { d: "M0 -7 Q1 -1 7 0 Q1 1 0 7 Q-1 1 -7 0 Q-1 -1 0 -7Z", class: "spark",
          transform: `translate(${x + p[0]} ${y + p[1]}) scale(0)` });
        tween(900, k => star.setAttribute("transform", `translate(${x + p[0]} ${y + p[1]}) scale(${Math.sin(Math.PI * k)})`));
      }
    };
    const cheer = () => ctx.narrator?.()?.cheer?.();
    const calm = () => ctx.narrator?.()?.calm?.();
    // a picture of assets/ on the stage, its texts translated with the page translator
    const image = async path => {
      const picture = await inlineSvg(path);
      if (picture) translateDom(picture, ctx.t);
      return picture;
    };

    const base = { svg, stage: host, ease: { io: easeInOut, back: easeBack },
      el, txt, tween, wait, fadeIn, fadeOut, polar, sparkle, cheer, calm, image, t, ...prepared };
    const D = tools ? { ...base, ...tools(base) } : base;
    const scene = (onPhone ? phone.scenes : scenes)[index];
    const running = Promise.resolve(scene.run(D));
    zoom?.update();   // the scene has laid out its step (sceneLines runs before its first wait)
    running.then(() => {
      if (myToken !== token) return;
      svg.dataset.sceneDone = "";
      if (!zoom) return;
      zoom.update();
      wait(ZOOM_DELAY).then(() => zoom.done());   // never goes on once the player turns the page
    }, error => {
      if (myToken === token) console.warn(`explanation ${id}, scene ${index + 1}:`, error);
    });
  }

  return {
    count: scenes.length,
    wide: Boolean(description.wide),
    accent: description.accent,
    play,
    stop() { token++; },
  };
}
