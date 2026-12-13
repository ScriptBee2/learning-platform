import { runCustomPage } from "../page/custom.js";
import { createQuiz, VORLAGEN as QUIZ_VORLAGEN } from "../engine/quiz.js";
import { ladeVorlagen } from "../core/vorlagen.js";
import { createLernkarten } from "../engine/lernkarten.js";
import { ELEMENTS, loadElementNames } from "./elements.js";
import { planBond, bondType, createBondFilm, isMain } from "./bindung.js";
import { HANDY } from "../core/handy.js";
import { ICONS } from "../core/panel.js";
import { baueLeiste } from "../page/leiste.js";
import { modal, tippsAntippbar } from "../core/dom.js";

async function startPeriodensystem({ session, modul, content, texts }) {
  const names = await loadElementNames(session.lang);
  const table = document.getElementById("ptable");
  const overlay = document.getElementById("overlay");
  const closeBtn = document.getElementById("closeBtn");
  const elementBlatt = modal(overlay);   // Periodensystem dahinter inert, Fokus zurück auf das Element
  const tippsZu = tippsAntippbar(document.getElementById("detail"));   // Erklärungen im Blatt: ganzer Kasten antippbar

  const AXIS_ROWS = 2, AXIS_COLUMNS = 1;
  const F_BLOCK_FIRST_COLUMN = 4;
  const LANTHANUM_Z = 57, LANTHANOID_ROW = 11;
  const ACTINIUM_Z = 89, ACTINOID_ROW = 12;

  function position(el) {
    if (el.cat === "lanthan" && el.group === 0) {
      return { col: F_BLOCK_FIRST_COLUMN + (el.z - LANTHANUM_Z), row: LANTHANOID_ROW };
    }
    if (el.cat === "actinoid" && el.group === 0) {
      return { col: F_BLOCK_FIRST_COLUMN + (el.z - ACTINIUM_Z), row: ACTINOID_ROW };
    }
    return { col: el.group + AXIS_COLUMNS, row: el.period + AXIS_ROWS };
  }

  const ROMAN_GROUP = {
    1: "I", 2: "II", 3: "III", 4: "IV", 5: "V", 6: "VI", 7: "VII",
    8: "VIII", 9: "VIII", 10: "VIII", 11: "I", 12: "II",
    13: "III", 14: "IV", 15: "V", 16: "VI", 17: "VII", 18: "VIII"
  };
  function buildLewisSVG(el, ve) {
    const C = 70, R = 44, d = 9;
    const sides = [
      { x: C,     y: C - R, axis: "h" },
      { x: C + R, y: C,     axis: "v" },
      { x: C,     y: C + R, axis: "h" },
      { x: C - R, y: C,     axis: "v" }
    ];
    const counts = [0, 0, 0, 0];
    for (let i = 0; i < ve; i++) counts[i % 4]++;

    let dots = "";
    sides.forEach(function (s, i) {
      if (counts[i] === 1) {
        dots += '<circle cx="' + s.x + '" cy="' + s.y + '" r="4"/>';
      } else if (counts[i] === 2) {
        if (s.axis === "h") {
          dots += '<circle cx="' + (s.x - d) + '" cy="' + s.y + '" r="4"/>';
          dots += '<circle cx="' + (s.x + d) + '" cy="' + s.y + '" r="4"/>';
        } else {
          dots += '<circle cx="' + s.x + '" cy="' + (s.y - d) + '" r="4"/>';
          dots += '<circle cx="' + s.x + '" cy="' + (s.y + d) + '" r="4"/>';
        }
      }
    });

    return '<svg viewBox="0 0 140 140" class="lewis__svg">' +
      '<text x="70" y="70" class="lewis__sym">' + el.sym + "</text>" +
      '<g class="lewis__dots">' + dots + "</g>" +
      "</svg>";
  }

  function buildValenceSVG(el, ve) {
    const C = 70, R = 42, L = 13;
    const counts = [0, 0, 0, 0];
    for (let i = 0; i < ve; i++) counts[i % 4]++;

    function dot(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="4"/>'; }
    function lineH(y) { return '<line x1="' + (C - L) + '" y1="' + y + '" x2="' + (C + L) + '" y2="' + y + '"/>'; }
    function lineV(x) { return '<line x1="' + x + '" y1="' + (C - L) + '" x2="' + x + '" y2="' + (C + L) + '"/>'; }

    let marks = "";
    if (counts[0] === 1) marks += dot(C, C - R);
    else if (counts[0] === 2) marks += lineH(C - R);
    if (counts[1] === 1) marks += dot(C + R, C);
    else if (counts[1] === 2) marks += lineV(C + R);
    if (counts[2] === 1) marks += dot(C, C + R);
    else if (counts[2] === 2) marks += lineH(C + R);
    if (counts[3] === 1) marks += dot(C - R, C);
    else if (counts[3] === 2) marks += lineV(C - R);

    return '<svg viewBox="0 0 140 140" class="lewis__svg">' +
      '<text x="70" y="70" class="lewis__sym">' + el.sym + "</text>" +
      '<g class="lewis__marks">' + marks + "</g>" +
      "</svg>";
  }

  function bondCount(el, ve) {
    if (el.cat === "edelgas") return 0;
    if (ve <= 4) return ve;
    return 8 - ve;
  }

  function buildBondSVG(a, b, mode) {
    const n = bondCount(a.el, a.ve);
    if (n === 0) {
      return mode === "lines" ? buildValenceSVG(a.el, a.ve) : buildLewisSVG(a.el, a.ve);
    }

    const LX = 62, RX = 158, CY = 70, R = 30, d = 8, L = 11, BX = 110;
    function dot(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="4"/>'; }
    function lineH(x, y) { return '<line x1="' + (x - L) + '" y1="' + y + '" x2="' + (x + L) + '" y2="' + y + '"/>'; }
    function lineV(x, y) { return '<line x1="' + x + '" y1="' + (y - L) + '" x2="' + x + '" y2="' + (y + L) + '"/>'; }

    function freeMarks(cx, outerX, freePairs) {
      function pairOn(side) {
        if (side === "top")    return mode === "lines" ? lineH(cx, CY - R) : dot(cx - d, CY - R) + dot(cx + d, CY - R);
        if (side === "bottom") return mode === "lines" ? lineH(cx, CY + R) : dot(cx - d, CY + R) + dot(cx + d, CY + R);
        return mode === "lines" ? lineV(outerX, CY) : dot(outerX, CY - d) + dot(outerX, CY + d);
      }
      if (freePairs === 1) return pairOn("outer");
      if (freePairs === 2) return pairOn("top") + pairOn("bottom");
      if (freePairs >= 3) return pairOn("top") + pairOn("bottom") + pairOn("outer");
      return "";
    }

    let bond = "";
    for (let i = 0; i < n; i++) {
      if (mode === "lines") {
        const y = CY + (i - (n - 1) / 2) * 8;
        bond += '<line x1="' + (LX + 22) + '" y1="' + y + '" x2="' + (RX - 22) + '" y2="' + y + '"/>';
      } else {
        const x = BX + (i - (n - 1) / 2) * 14;
        bond += dot(x, CY - d) + dot(x, CY + d);
      }
    }

    const g = mode === "lines" ? "lewis__marks" : "lewis__dots";
    return '<svg viewBox="0 0 220 140" class="lewis__svg lewis__svg--mol">' +
      '<text x="' + LX + '" y="' + CY + '" class="lewis__sym">' + a.el.sym + "</text>" +
      '<text x="' + RX + '" y="' + CY + '" class="lewis__sym">' + b.el.sym + "</text>" +
      '<g class="' + g + '">' +
        freeMarks(LX, LX - R, (a.ve - n) / 2) +
        freeMarks(RX, RX + R, (b.ve - n) / 2) +
        bond + "</g>" +
      "</svg>";
  }

  function buildMoleculeSVG(el, ve, mode) {
    return buildBondSVG({ el: el, ve: ve }, { el: el, ve: ve }, mode);
  }

  // Element-Blatt: Steckbrief mit Schalenmodell (nur Außenelektronen), zum Blättern
  const ORBITALS = [[1, 2], [2, 2], [2, 6], [3, 2], [3, 6], [4, 2], [3, 10], [4, 6], [5, 2], [4, 10], [5, 6], [6, 2], [4, 14], [5, 10], [6, 6], [7, 2], [5, 14], [6, 10], [7, 6]];
  function shellCounts(z) {
    const shells = [];
    let left = z;
    for (const [n, cap] of ORBITALS) {
      if (!left) break;
      const k = Math.min(cap, left);
      shells[n - 1] = (shells[n - 1] || 0) + k;
      left -= k;
    }
    return shells;
  }
  // Nebengruppen: Außenelektronen meist 2; Ausnahmen nach der echten Elektronenkonfiguration
  const OUTER_EXCEPTIONS = { 24: 1, 29: 1, 41: 1, 42: 1, 44: 1, 45: 1, 46: 0, 47: 1, 78: 1, 79: 1, 103: 3 };
  function outerShellSVG(z, rings, outer) {
    const R0 = 30, R1 = 92, step = rings > 1 ? (R1 - R0) / (rings - 1) : 0;
    let g = "";
    for (let i = 0; i < rings; i++) {
      const r = rings === 1 ? 46 : R0 + i * step;
      g += '<circle class="shm__ring" cx="100" cy="100" r="' + r + '"/>';
      if (i === rings - 1) {
        for (let k = 0; k < outer; k++) {
          const a = -Math.PI / 2 + k * 2 * Math.PI / outer;
          g += '<circle class="shm__e" cx="' + (100 + r * Math.cos(a)).toFixed(1) + '" cy="' + (100 + r * Math.sin(a)).toFixed(1) + '" r="5.5"/>';
        }
      }
    }
    return '<svg viewBox="0 0 200 200" class="shm">' + g + '<circle class="shm__core" cx="100" cy="100" r="17"/><text class="shm__z" x="100" y="100">' + z + "+</text></svg>";
  }

  const ELEMENT_BY_Z = {};
  ELEMENTS.forEach(function (el) { ELEMENT_BY_Z[el.z] = el; });
  const CHEVRON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  let detailZ = null;

  function openDetail(el) {
    detailZ = el.z;
    const en = el.en === null ? "—" : el.en.toFixed(2);
    const isMain = el.group !== 0 && (el.group <= 2 || el.group >= 13);
    let gruppe = "—";
    if (el.group !== 0) {
      gruppe = texts(isMain ? "detail.group.main" : "detail.group.sub", { roman: ROMAN_GROUP[el.group] });
    }

    document.getElementById("dNumber").textContent = el.z;
    document.getElementById("dMass").textContent = el.mass;
    document.getElementById("dEN").textContent = en;
    document.getElementById("dSymbol").textContent = el.sym;
    document.getElementById("dShortName").textContent = names.elements[el.sym];
    document.getElementById("dName").textContent = names.elements[el.sym];
    document.getElementById("dCat").textContent = names.categories[el.cat];

    document.getElementById("lMass").textContent = el.mass + " u";
    document.getElementById("lEN").textContent = en;
    document.getElementById("lGroup").textContent = gruppe;
    document.getElementById("lPeriod").textContent = el.period;

    const detail = document.getElementById("detail");
    detail.dataset.cat = el.cat;
    document.getElementById("tcell").dataset.cat = el.cat;

    // Hauptgruppen: ganze Belegung (2 · 8 · 7); Nebengruppen: nur die Zahl der Außenelektronen
    const shellFig = document.getElementById("dShell"), shellText = document.getElementById("dShellText");
    if (isMain || el.z <= 2) {
      const shells = shellCounts(el.z), outer = shells[shells.length - 1];
      shellFig.innerHTML = outerShellSVG(el.z, shells.length, outer);
      shellText.innerHTML = shells.map(function (n, i) { return i === shells.length - 1 ? "<b>" + n + "</b>" : n; }).join(" · ");
    } else {
      const outer = el.z in OUTER_EXCEPTIONS ? OUTER_EXCEPTIONS[el.z] : 2;
      shellFig.innerHTML = outerShellSVG(el.z, el.period, outer);
      shellText.innerHTML = texts("detail.outer", { n: "<b>" + outer + "</b>" });
    }

    [["dPrev", -1], ["dNext", 1]].forEach(function ([id, d]) {
      const next = ELEMENT_BY_Z[el.z + d], btn = document.getElementById(id);
      btn.disabled = !next;
      btn.innerHTML = !next ? "" : d < 0
        ? CHEVRON + "<b>" + next.sym + "</b><small>" + next.z + "</small>"
        : "<small>" + next.z + "</small><b>" + next.sym + "</b>" + CHEVRON;
    });

    tippsZu();
    elementBlatt.oeffnen(closeBtn);
  }

  function stepDetail(d) {
    const next = ELEMENT_BY_Z[detailZ + d];
    if (next) openDetail(next);
  }
  document.getElementById("dPrev").addEventListener("click", function () { stepDetail(-1); });
  document.getElementById("dNext").addEventListener("click", function () { stepDetail(1); });
  document.addEventListener("keydown", function (e) {
    if (overlay.hidden) return;
    if (e.key === "ArrowLeft") stepDetail(-1);
    if (e.key === "ArrowRight") stepDetail(1);
  });

  function closeDetail() {
    elementBlatt.schliessen();
  }

  const ELEMENT_CELLS = [];
  ELEMENTS.forEach(function (el) {
    const pos = position(el);
    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "element" + (isMain(el) ? "" : " element--neben");   // Nebengruppen und f-Block: auf dem Handy erst bei „Alle“
    cell.dataset.cat = el.cat;
    cell.style.gridColumn = pos.col;
    cell.style.gridRow = pos.row;
    cell.innerHTML =
      '<span class="element__z">' + el.z + "</span>" +
      '<span class="element__sym">' + el.sym + "</span>" +
      '<span class="element__name">' + names.elements[el.sym] + "</span>";
    cell.addEventListener("click", function () {
      if (bondMode) selectBondElement(el);
      else openDetail(el);
    });
    table.appendChild(cell);
    ELEMENT_CELLS.push({ el: el, cell: cell });
  });

  const SPANS = [
    { label: texts("table.mainGroup"), start: 2,  span: 2,  kind: "main" },
    { label: texts("table.subGroup"),  start: 4,  span: 10, kind: "sub" },
    { label: texts("table.mainGroup"), start: 14, span: 6,  kind: "main" }
  ];
  SPANS.forEach(function (s) {
    const span = document.createElement("div");
    span.className = "axis axis--span axis--" + s.kind;
    span.style.gridColumn = s.start + " / span " + s.span;
    span.style.gridRow = 1;
    span.textContent = s.label;
    table.appendChild(span);
  });

  // Strichlinie, wo die Nebengruppen stehen (nur auf dem Handy bei „Hauptgruppen“ zu sehen)
  const luecke = document.createElement("div");
  luecke.className = "ptable__luecke";
  luecke.setAttribute("aria-hidden", "true");
  luecke.style.gridColumn = 4;
  luecke.style.gridRow = "2 / span 8";
  table.appendChild(luecke);

  const corner = document.createElement("div");
  corner.className = "axis axis--corner";
  corner.style.gridColumn = 1;
  corner.style.gridRow = "1 / span 2";
  corner.textContent = texts("table.period");
  table.appendChild(corner);

  for (let g = 1; g <= 18; g++) {
    const isMain = g <= 2 || g >= 13;
    const roman = document.createElement("div");
    roman.className = "axis axis--group axis--" + (isMain ? "main" : "sub");
    roman.style.gridColumn = g + 1;
    roman.style.gridRow = 2;
    roman.textContent = ROMAN_GROUP[g];
    table.appendChild(roman);
  }

  for (let p = 1; p <= 7; p++) {
    const head = document.createElement("div");
    head.className = "axis axis--period";
    head.style.gridColumn = 1;
    head.style.gridRow = p + 2;
    head.textContent = p;
    table.appendChild(head);
  }

  // Stoffgruppen als Knöpfe im freien Feld über den Nebengruppen (Perioden 1–3): antippen hebt die Gruppe hervor
  const CATS_MAIN = ["alkali", "erdalkali", "metall", "halbmetall", "nichtmetall", "halogen", "edelgas"];
  const CATS_SUB = ["uebergang", "lanthan", "actinoid"];
  const catBox = document.createElement("div");
  catBox.className = "catbox";
  catBox.style.gridColumn = "4 / span 10";
  catBox.style.gridRow = "3 / span 3";
  catBox.innerHTML = '<span class="catbox__title">' + texts("table.categories") + "</span>" +
    '<div class="catbox__chips">' +
      CATS_MAIN.concat(CATS_SUB).map(function (key) {
        return '<button type="button" class="catchip' + (CATS_SUB.includes(key) ? " catchip--sub" : "") + '" data-cat="' + key + '" aria-pressed="false">' +
          '<span class="catchip__dot"></span>' + names.categories[key] + "</button>";
      }).join("") +
    "</div>";
  catBox.addEventListener("click", function (e) {
    const chip = e.target.closest(".catchip");
    if (!chip) return;
    setFilter(chip.getAttribute("aria-pressed") === "true" ? null : chip.dataset.cat);
  });
  // Am PC liegen die Stoffgruppen im freien Feld der Tafel, auf dem Handy über der Tafel (sie wischt bei „Alle“ seitlich)
  const werkzeug = document.getElementById("psWerkzeug");
  const catBoxPlatz = () => (HANDY.matches ? werkzeug : table).appendChild(catBox);
  catBoxPlatz();
  HANDY.addEventListener("change", catBoxPlatz);

  // Handy: nur die Hauptgruppen (groß, mit Namen) oder die ganze Tafel (kleine Kästchen, seitlich wischen)
  werkzeug.querySelector(".ps-modus").addEventListener("click", function (e) {
    const knopf = e.target.closest("[data-modus]");
    if (!knopf) return;
    table.dataset.modus = knopf.dataset.modus;
    werkzeug.querySelectorAll("[data-modus]").forEach(function (b) { b.setAttribute("aria-pressed", String(b === knopf)); });
    table.scrollLeft = 0;
  });

  function setFilter(cat) {
    catBox.querySelectorAll(".catchip").forEach(function (chip) { chip.setAttribute("aria-pressed", String(chip.dataset.cat === cat)); });
    ELEMENT_CELLS.forEach(function (entry) { entry.cell.classList.toggle("element--faded", !!cat && entry.el.cat !== cat); });
  }

  closeBtn.addEventListener("click", closeDetail);
  overlay.addEventListener("click", function (e) {
    if (e.target === overlay) closeDetail();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !overlay.hidden) closeDetail();
  });

  function explainButton(explainId) {
    return '<button type="button" class="btn btn--primary btn--block" data-explain="' + explainId + '">' + session.t("lernkarten.explain") + "</button>";
  }

  function exampleItem(svg, captionKey) {
    return '<div class="card-example__item">' + svg + '<span class="card-example__cap">' + texts(captionKey) + "</span></div>";
  }

  function factRow(badgeKey, textKey, exampleKey) {
    return '<div class="psefact__row">' +
      '<span class="psefact__badge">' + texts(badgeKey) + "</span>" +
      '<div class="psefact__text">' + texts(textKey) +
      '<span class="psefact__ex">' + texts(exampleKey) + "</span></div>" +
      "</div>";
  }

  // Schalenmodell mit allen Elektronen; die äußere Schale ist hervorgehoben
  function shellSVG(z, shells) {
    const n = shells.length, R0 = 26, R1 = 86, step = n > 1 ? (R1 - R0) / (n - 1) : 0;
    let g = "";
    shells.forEach(function (count, i) {
      const r = R0 + i * step, outer = i === n - 1;
      g += '<circle class="shell__ring' + (outer ? " shell__ring--out" : "") + '" cx="100" cy="100" r="' + r + '"/>';
      for (let k = 0; k < count; k++) {
        const a = -Math.PI / 2 + k * 2 * Math.PI / count;
        g += '<circle class="shell__e' + (outer ? " shell__e--out" : "") + '" cx="' + (100 + r * Math.cos(a)).toFixed(1) + '" cy="' + (100 + r * Math.sin(a)).toFixed(1) + '" r="' + (outer ? 6 : 5) + '"/>';
      }
    });
    return '<svg viewBox="0 0 200 200" class="shell">' + g +
      '<circle class="shell__core" cx="100" cy="100" r="16"/><text class="shell__z" x="100" y="100">' + z + "+</text></svg>";
  }

  function cardList(keys) {
    return '<ul class="card-list">' + keys.map(function (key) { return "<li>" + texts(key) + "</li>"; }).join("") + "</ul>";
  }

  const FLASHCARDS = [
    {
      front: texts("cards.periods.front"), cat: "uebergang",
      back:
        '<div class="psefact">' +
          factRow("cards.periods.rowBadge", "cards.periods.rowText", "cards.periods.rowExample") +
          factRow("cards.periods.columnBadge", "cards.periods.columnText", "cards.periods.columnExample") +
        "</div>" +
        explainButton("perioden")
    },
    {
      front: texts("cards.shell.front"), cat: "alkali",
      back:
        '<p class="merksatz">' + texts("cards.shell.rule") + "</p>" +
        cardList(["cards.shell.count", "cards.shell.fill", "cards.shell.rest"]) +
        explainButton("schalenmodell") +
        '<div class="card-example">' +
          exampleItem(shellSVG(11, [2, 8, 1]), "cards.shell.sodium") +
          exampleItem(shellSVG(17, [2, 8, 7]), "cards.shell.chlorine") +
        "</div>"
    },
    {
      front: texts("lewis.title"), cat: "halbmetall",
      back:
        '<p class="merksatz">' + texts("cards.lewis.rule") + "</p>" +
        cardList(["cards.lewis.order", "cards.lewis.singleDot"]) +
        '<div class="card-example">' +
          exampleItem(buildLewisSVG({ sym: "N" }, 5), "cards.lewis.nitrogen") +
          exampleItem(buildMoleculeSVG({ sym: "Cl", cat: "halogen" }, 7, "dots"), "cards.lewis.chlorine") +
        "</div>" +
        explainButton("lewis")
    },
    {
      front: texts("cards.octet.front"), cat: "edelgas",
      back:
        '<p class="merksatz">' + texts("cards.octet.rule") + "</p>" +
        cardList(["cards.octet.give", "cards.octet.take", "cards.octet.share"]) +
        explainButton("oktettregel") +
        '<div class="card-example">' +
          exampleItem(buildMoleculeSVG({ sym: "O", cat: "nichtmetall" }, 6, "dots"), "cards.octet.oxygen") +
          exampleItem(buildMoleculeSVG({ sym: "N", cat: "nichtmetall" }, 5, "dots"), "cards.octet.nitrogen") +
        "</div>"
    }
  ];

  // Lernkarten: gemeinsame Engine; die Rückseiten baut die Seite selbst (Legende, Lewis-Formeln)
  const cards = createLernkarten(document.getElementById("cards"),
    FLASHCARDS.map(c => ({ front: c.front, body: c.back, style: element => { element.dataset.cat = c.cat; } })), { t: session.t, size: "sm" });

  // Bindung bauen: 1–2 Elemente anklicken (nichts ausgegraut), „Los“ startet einen Film nach der Oktettregel
  let bondMode = false;
  let picked = [];
  let film = null;
  const $ = id => document.getElementById(id);
  const bondbar = $("bondbar"), bondPicked = $("bondPicked"), bondGo = $("bondGo");
  const bondOverlay = $("bondOverlay"), bondBody = $("bondBody"), bondStop = $("bondStop");
  const bondCap = $("bondCap"), bondEnd = $("bondEnd");
  const elementName = sym => names.elements[sym];

  function paintBondbar() {
    bondPicked.innerHTML = picked.length
      ? picked.map(function (el) {
          return '<button type="button" class="bondpick" data-cat="' + el.cat + '" data-sym="' + el.sym + '" aria-label="' + texts("bond.remove", { el: elementName(el.sym) }) + '">' +
            "<b>" + el.sym + "</b><i>×</i></button>";
        }).join('<span class="bondbar__plus">+</span>')
      : '<span class="bondbar__hint">' + texts("bond.hint") + "</span>";
    bondGo.disabled = !picked.length;
    ELEMENT_CELLS.forEach(function (item) { item.cell.classList.toggle("element--selected", picked.includes(item.el)); });
  }

  // Nebengruppen kann man nicht wählen: ausgegraut, solange „Bindung bauen“ läuft
  function lockSubgroups(on) {
    ELEMENT_CELLS.forEach(function (item) { item.cell.classList.toggle("element--locked", on && !isMain(item.el)); });
  }

  function selectBondElement(el) {
    if (!isMain(el)) return;
    // Dasselbe Element darf zweimal gewählt werden (Cl + Cl → Cl₂); abwählen geht über das ✕ am Chip
    if (picked.length >= 2) picked = [picked[1], el];
    else picked.push(el);
    paintBondbar();
  }

  function enterBondMode() {
    bondMode = true;
    setFilter(null);
    lockSubgroups(true);
    picked = [];
    bondbar.hidden = false;
    paintBondbar();
  }
  function exitBondMode() {
    closeBondFilm();
    bondMode = false;
    lockSubgroups(false);
    picked = [];
    bondbar.hidden = true;
    paintBondbar();
  }

  function openBondFilm() {
    const same = picked.length === 2 && picked[0] === picked[1];
    const plan = planBond(same ? [picked[0]] : picked, texts, elementName);
    $("bondChip").textContent = picked.map(function (el) { return el.sym; }).join(" + ");
    bondOverlay.hidden = false;
    const stopped = plan.kind === "stop";
    bondBody.hidden = stopped;
    bondStop.hidden = !stopped;
    if (stopped) {
      $("bondStopTitle").textContent = plan.title;
      $("bondStopText").textContent = plan.text;
      $("bondStopBtn").focus();
      return;
    }
    $("bondFormula").textContent = plan.formula;
    $("bondName").textContent = plan.name;
    $("bondType").textContent = bondType(plan, texts);
    film = createBondFilm($("bondStage"), plan, {
      tx: texts, name: elementName,
      say: function (html) { bondCap.innerHTML = html; bondCap.classList.remove("is-in"); void bondCap.offsetWidth; bondCap.classList.add("is-in"); },
      done: function () { bondEnd.classList.add("is-shown"); }
    });
    playBondFilm();
    $("bondClose").focus();
  }
  function playBondFilm() {
    bondEnd.classList.remove("is-shown");
    bondCap.innerHTML = "";
    film.play();
  }
  function closeBondFilm() {
    if (film) film.stop();
    film = null;
    bondOverlay.hidden = true;
  }
  // Zurück zur Auswahl: das Gewählte bleibt stehen, damit man nur eins austauschen kann
  function backToPick() {
    closeBondFilm();
    paintBondbar();
  }

  bondPicked.addEventListener("click", function (e) {
    const chip = e.target.closest(".bondpick");
    if (!chip) return;
    const i = Array.prototype.indexOf.call(bondPicked.querySelectorAll(".bondpick"), chip);
    picked = picked.filter(function (_, k) { return k !== i; });
    paintBondbar();
  });
  bondGo.addEventListener("click", openBondFilm);
  $("bondBtn").addEventListener("click", enterBondMode);
  $("bondCancel").addEventListener("click", exitBondMode);
  $("bondClose").addEventListener("click", backToPick);
  bondOverlay.querySelector(".bondfilm__beenden").addEventListener("click", backToPick);   // Handy: statt ×
  $("bondOther").addEventListener("click", backToPick);
  $("bondStopBtn").addEventListener("click", backToPick);
  $("bondAgain").addEventListener("click", playBondFilm);
  bondOverlay.addEventListener("click", function (e) {
    if (e.target === bondOverlay) backToPick();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !bondOverlay.hidden) backToPick();
  });

  // Quiz: gemeinsame Engine wie in allen Modulen
  await ladeVorlagen(QUIZ_VORLAGEN);
  const quiz = createQuiz(content.quiz, {
    t: session.t, mascot: session.mascot, title: modul.titel ? session.text(modul.titel) : "", storeKey: modul.id
  });
  document.getElementById("quizBtn").addEventListener("click", quiz.open);

  function close() {
    closeDetail();
    cards.close();
    quiz.close();
    closeBondFilm();
  }

  // Handy: untere Leiste PSE · Lernkarten · Quiz · Bindung (wie auf der Themenseite). Wechselt man die Ansicht,
  // schließt alles, auch „Bindung bauen“.
  baueLeiste({
    t: session.t, sidebar: document.getElementById("sidebar"), accent: "yellow",
    start: { name: texts("leiste.tabelle"), icon: ICONS.tabelle },
    schliesseFenster: function () { close(); exitBondMode(); }
  });

  session.mascot.showTips(content.tipps.tips);
  return { close };
}

await runCustomPage("chemie-sek2-periodensystem", startPeriodensystem);
