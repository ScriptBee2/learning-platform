// Stage of the explanation player (design/player.md):
// loads the description of an explanation (js/explain/<id>.js, export default), builds the toolbox D,
// plays one scene into the SVG and stops it when the player turns the page.
// Only this file asks whether the page is a phone; the explanation files never do.
import { url } from "../core/paths.js";
import { inlineSvg, translateDom } from "../core/dom.js";
import { PHONE } from "../core/phone.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const PC_VIEWBOX = "0 0 600 340";   // landscape stage; a phone version brings its own
// reduced motion (DESIGN.md, „Formen, Schatten, Ebenen, Bewegung“): every movement jumps to its end, the reading pauses stay real time
const MOTION_REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)");
const FIELDS = ["accent", "scenes", "phone", "viewBoxes", "tools", "wide", "prepare"];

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

// loadStage(id, ctx): ctx.t (page translator), ctx.labels (labels of the explanation), ctx.narrator() (or null)
export async function loadStage(id, ctx) {
  const module = await import(url(`js/explain/${id}.js`));
  const description = module.default;
  if (!description || !Array.isArray(description.scenes)) throw new Error(`explanation ${id}: no scenes`);
  for (const key of Object.keys(description)) {
    if (!FIELDS.includes(key)) console.warn(`explanation ${id}: unknown field ${key}`);
  }
  const { scenes, phone, viewBoxes = [], tools, prepare } = description;
  if (phone && phone.scenes?.length !== scenes.length) {
    throw new Error(`explanation ${id}: ${phone.scenes?.length} phone scenes for ${scenes.length} scenes`);
  }
  const prepared = prepare ? await prepare(ctx.t) : {};
  const t = labelTranslator(ctx.labels);
  let token = 0;   // a scene stops as soon as the token changes (next scene, close)

  function play(svg, index) {
    const myToken = ++token;
    svg.replaceChildren();
    const onPhone = PHONE.matches && Boolean(phone);
    svg.setAttribute("viewBox", onPhone ? phone.viewBox : (viewBoxes[index] ?? PC_VIEWBOX));
    svg.parentElement.classList.toggle("expl-stage--tall", onPhone);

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

    const base = { svg, ease: { io: easeInOut, back: easeBack },
      el, txt, tween, wait, fadeIn, fadeOut, polar, sparkle, cheer, calm, image, t, ...prepared };
    const D = tools ? { ...base, ...tools(base) } : base;
    const scene = (onPhone ? phone.scenes : scenes)[index];
    Promise.resolve(scene.run(D)).catch(error => {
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
