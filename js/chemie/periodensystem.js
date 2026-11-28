import { runCustomPage } from "../page/custom.js";
import { showTips, showResult } from "../core/mascot.js";
import { shuffle } from "../core/random.js";
import { ELEMENTS, loadElementNames } from "./elements.js";

async function startPeriodensystem({ session, content, texts }) {
  const names = await loadElementNames(session.lang);
  const table = document.getElementById("ptable");
  const overlay = document.getElementById("overlay");
  const closeBtn = document.getElementById("closeBtn");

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
  const HELIUM_Z = 2;

  function valenceElectrons(el) {
    if (el.z === HELIUM_Z) return 2;
    const g = el.group;
    if (g === 1) return 1;
    if (g === 2) return 2;
    if (g >= 13) return g - 10;
    return null;
  }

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

  function openDetail(el) {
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
    document.getElementById("dName").textContent = names.elements[el.sym];

    document.getElementById("lMass").textContent = el.mass + " u";
    document.getElementById("lEN").textContent = en;
    document.getElementById("lGroup").textContent = gruppe;
    document.getElementById("lPeriod").textContent = el.period;
    document.getElementById("lCat").textContent = names.categories[el.cat];

    const detail = document.getElementById("detail");
    detail.dataset.cat = el.cat;
    document.getElementById("tcell").dataset.cat = el.cat;

    const ve = valenceElectrons(el);
    const lewisBox = document.getElementById("lewisBox");
    const lewisFig = document.getElementById("lewisFig");
    const valenceFig = document.getElementById("valenceFig");
    if (ve === null) {
      lewisBox.hidden = true;
      lewisFig.innerHTML = "";
      valenceFig.innerHTML = "";
    } else {
      lewisBox.hidden = false;
      valenceFig.innerHTML = buildMoleculeSVG(el, ve, "lines");
      lewisFig.innerHTML = buildMoleculeSVG(el, ve, "dots");
    }

    overlay.hidden = false;
    closeBtn.focus();
  }

  function closeDetail() {
    overlay.hidden = true;
  }

  const ELEMENT_CELLS = [];
  ELEMENTS.forEach(function (el) {
    const pos = position(el);
    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "element";
    cell.dataset.cat = el.cat;
    cell.style.gridColumn = pos.col;
    cell.style.gridRow = pos.row;
    cell.innerHTML =
      '<span class="element__z">' + el.z + "</span>" +
      '<span class="element__sym">' + el.sym + "</span>" +
      '<span class="element__name">' + names.elements[el.sym] + "</span>";
    cell.addEventListener("click", function () {
      if (bondMode) selectBondElement(el, cell);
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

  function legendHTML() {
    const groups = [
      ["alkali", "erdalkali", "uebergang", "metall"],
      ["halbmetall", "nichtmetall", "halogen"],
      ["edelgas"],
      ["lanthan", "actinoid"]
    ];
    let html = '<div class="legend">';
    groups.forEach(function (group, i) {
      if (i > 0) html += '<span class="legend__sep"></span>';
      group.forEach(function (key) {
        html += '<span class="legend__item" data-cat="' + key + '">' +
          '<span class="legend__swatch"></span>' + names.categories[key] + "</span>";
      });
    });
    return html + "</div>";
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

  function cardList(keys) {
    return '<ul class="card-list">' + keys.map(function (key) { return "<li>" + texts(key) + "</li>"; }).join("") + "</ul>";
  }

  const FLASHCARDS = [
    { front: texts("cards.groups.front"), cat: "nichtmetall", back: legendHTML() },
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

  const cardOverlay = document.getElementById("cardOverlay");
  const bigcard = document.getElementById("bigcard");
  const cardTitle = document.getElementById("cardTitle");
  const cardBody = document.getElementById("cardBody");
  const cardClose = document.getElementById("cardClose");

  function openCard(i) {
    const c = FLASHCARDS[i];
    bigcard.dataset.cat = c.cat;
    cardTitle.textContent = c.front;
    cardBody.innerHTML = c.back;
    cardOverlay.hidden = false;
    cardClose.focus();
  }
  function closeCard() { cardOverlay.hidden = true; }

  const cardsBox = document.getElementById("cards");
  FLASHCARDS.forEach(function (c, i) {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "card-chip";
    chip.dataset.cat = c.cat;
    chip.textContent = c.front;
    chip.addEventListener("click", function () { openCard(i); });
    cardsBox.appendChild(chip);
  });

  cardClose.addEventListener("click", closeCard);
  cardOverlay.addEventListener("click", function (e) {
    if (e.target === cardOverlay) closeCard();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !cardOverlay.hidden) closeCard();
  });

  let bondMode = false;
  let bondFirst = null;

  const bondbar = document.getElementById("bondbar");
  const bondbarText = document.getElementById("bondbarText");
  const bondOverlay = document.getElementById("bondOverlay");
  const bondTitle = document.getElementById("bondTitle");
  const bondType = document.getElementById("bondType");
  const bondFigs = document.getElementById("bondFigs");
  const bondExplain = document.getElementById("bondExplain");

  function isNonmetalAtom(el) {
    return el.sym === "H" || el.cat === "nichtmetall" || el.cat === "halogen";
  }
  function isChalkogen(el) { return el.group === 16 && el.cat === "nichtmetall"; }

  function bondBetween(a, b) {
    const va = valenceElectrons(a), vb = valenceElectrons(b);
    if (va === null || vb === null) return null;

    if (isNonmetalAtom(a) && isNonmetalAtom(b)) {
      const ba = bondCount(a, va), bb = bondCount(b, vb);
      if (ba === bb && ba >= 1 && ba <= 3) return { type: "kovalent" };
    }
    function ionic(m, n) {
      if (m.cat === "alkali" && n.cat === "halogen") return { type: "ionisch", metal: m, nonmetal: n, q: 1 };
      if (m.cat === "erdalkali" && isChalkogen(n)) return { type: "ionisch", metal: m, nonmetal: n, q: 2 };
      return null;
    }
    return ionic(a, b) || ionic(b, a);
  }

  function canStart(el) {
    const ve = valenceElectrons(el);
    if (ve === null) return false;
    if (isNonmetalAtom(el)) { const b = bondCount(el, ve); return b >= 1 && b <= 3; }
    return el.cat === "alkali" || el.cat === "erdalkali";
  }

  function buildIonicSVG(metal, nonmetal, q) {
    const sup = q === 2 ? { p: "²⁺", m: "²⁻" } : { p: "⁺", m: "⁻" };
    const MX = 70, NX = 175, CY = 70, R = 30, d = 7;
    function dot(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="4"/>'; }
    const octet =
      dot(NX - d, CY - R) + dot(NX + d, CY - R) +
      dot(NX - d, CY + R) + dot(NX + d, CY + R) +
      dot(NX - R, CY - d) + dot(NX - R, CY + d) +
      dot(NX + R, CY - d) + dot(NX + R, CY + d);
    return '<svg viewBox="0 0 240 140" class="lewis__svg lewis__svg--mol">' +
      '<text x="' + MX + '" y="' + CY + '" class="lewis__sym">' + metal.sym + "</text>" +
      '<text x="' + (MX + 28) + '" y="' + (CY - 24) + '" class="ion__charge">' + sup.p + "</text>" +
      '<text x="' + NX + '" y="' + CY + '" class="lewis__sym">' + nonmetal.sym + "</text>" +
      '<text x="' + (NX + 40) + '" y="' + (CY - 24) + '" class="ion__charge">' + sup.m + "</text>" +
      '<g class="lewis__dots">' + octet + "</g>" +
      "</svg>";
  }

  function updateBondSelectable() {
    ELEMENT_CELLS.forEach(function (item) {
      let ok;
      if (!bondFirst) ok = canStart(item.el);
      else if (item.cell === bondFirst.cell) ok = true;
      else ok = !!bondBetween(bondFirst.el, item.el);
      item.cell.classList.toggle("element--disabled", !ok);
      item.cell.classList.toggle("element--selected", !!bondFirst && item.cell === bondFirst.cell);
    });
  }

  function enterBondMode() {
    bondMode = true;
    bondFirst = null;
    bondbar.hidden = false;
    bondbarText.textContent = texts("bond.pickFirst");
    updateBondSelectable();
  }
  function exitBondMode() {
    bondMode = false;
    bondFirst = null;
    bondbar.hidden = true;
    bondOverlay.hidden = true;
    ELEMENT_CELLS.forEach(function (item) {
      item.cell.classList.remove("element--disabled", "element--selected");
    });
  }

  function showBond(a, b) {
    const info = bondBetween(a, b);
    if (!info) return;
    if (info.type === "ionisch") {
      const m = info.metal, n = info.nonmetal, q = info.q;
      bondTitle.textContent = m.sym + " + " + n.sym;
      bondType.textContent = texts("bond.ionic");
      bondFigs.innerHTML = '<div class="ionpair">' + buildIonicSVG(m, n, q) + "</div>";
      bondExplain.innerHTML = texts(q > 1 ? "bond.ionic.explainMany" : "bond.ionic.explainOne", {
        metal: names.elements[m.sym], nonmetal: names.elements[n.sym], count: q
      });
    } else {
      const hi = a.en >= b.en ? a : b;
      bondTitle.textContent = a.sym + " – " + b.sym;
      bondType.textContent = texts("bond.covalent");
      bondFigs.innerHTML =
        '<div class="lewis">' +
          '<div class="lewis__col"><h3 class="lewis__title">' + texts("lewis.title") + "</h3>" +
            '<div class="lewis__fig">' + buildBondSVG({ el: a, ve: valenceElectrons(a) }, { el: b, ve: valenceElectrons(b) }, "dots") + "</div></div>" +
          '<div class="lewis__col"><h3 class="lewis__title">' + texts("valence.title") + "</h3>" +
            '<div class="lewis__fig">' + buildBondSVG({ el: a, ve: valenceElectrons(a) }, { el: b, ve: valenceElectrons(b) }, "lines") + "</div></div>" +
        "</div>";
      bondExplain.innerHTML = (a.sym === b.sym)
        ? texts("bond.covalent.nonpolar")
        : texts("bond.covalent.polar", { element: names.elements[hi.sym] });
    }
    bondOverlay.hidden = false;
  }

  function selectBondElement(el, cell) {
    if (cell.classList.contains("element--disabled")) return;
    if (bondFirst && cell === bondFirst.cell) {
      bondFirst = null;
      bondbarText.textContent = texts("bond.pickFirst");
      updateBondSelectable();
    } else if (!bondFirst) {
      bondFirst = { el: el, cell: cell };
      bondbarText.textContent = texts("bond.pickSecond");
      updateBondSelectable();
    } else {
      showBond(bondFirst.el, el);
    }
  }

  function resetBondPick() {
    bondFirst = null;
    bondOverlay.hidden = true;
    bondbarText.textContent = texts("bond.pickFirst");
    updateBondSelectable();
  }

  document.getElementById("bondBtn").addEventListener("click", enterBondMode);
  document.getElementById("bondCancel").addEventListener("click", exitBondMode);
  document.getElementById("bondClose").addEventListener("click", resetBondPick);
  document.getElementById("bondAgain").addEventListener("click", resetBondPick);
  bondOverlay.addEventListener("click", function (e) {
    if (e.target === bondOverlay) bondOverlay.hidden = true;
  });
  const QUIZ_LEN = 10;
  let ALL_QUESTIONS = [];

  const quizOverlay = document.getElementById("quizOverlay");
  const quizCounter = document.getElementById("quizCounter");
  const quizStage = document.getElementById("quizStage");
  const quizPrompt = document.getElementById("quizPrompt");
  const quizOptions = document.getElementById("quizOptions");
  const quizFeedback = document.getElementById("quizFeedback");
  const quizNext = document.getElementById("quizNext");
  const quizResult = document.getElementById("quizResult");
  const quizScore = document.getElementById("quizScore");

  let quizSet = [], qIdx = 0, quizPts = 0, quizAnswered = false;


  function startQuiz() {
    quizSet = shuffle(ALL_QUESTIONS).slice(0, QUIZ_LEN);
    qIdx = 0; quizPts = 0;
    quizResult.hidden = true;
    quizStage.hidden = false;
    quizOverlay.hidden = false;
    renderQuestion();
  }

  function renderQuestion() {
    quizAnswered = false;
    const item = quizSet[qIdx];
    quizCounter.textContent = texts("quiz.counter", { n: qIdx + 1, total: quizSet.length, points: quizPts });
    quizPrompt.innerHTML = item.prompt;
    quizFeedback.textContent = "";
    quizFeedback.className = "quiz__feedback";
    quizNext.hidden = true;
    quizOptions.innerHTML = "";
    const opts = shuffle([item.answer].concat(item.wrongs));
    opts.forEach(function (opt) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz__opt";
      btn.textContent = opt;
      btn.addEventListener("click", function () { answerQuiz(opt, btn); });
      quizOptions.appendChild(btn);
    });
  }

  function answerQuiz(opt, btn) {
    if (quizAnswered) return;
    quizAnswered = true;
    const item = quizSet[qIdx];
    const correct = String(item.answer);
    quizOptions.querySelectorAll(".quiz__opt").forEach(function (o) {
      o.classList.add("quiz__opt--locked");
      if (o.textContent === correct) o.classList.add("quiz__opt--correct");
    });
    if (opt === correct) {
      quizPts++;
      quizFeedback.textContent = texts("quiz.correct", { note: item.note });
      quizFeedback.classList.add("quiz__feedback--ok");
    } else {
      btn.classList.add("quiz__opt--wrong");
      quizFeedback.textContent = texts("quiz.wrong", { answer: correct, note: item.note });
      quizFeedback.classList.add("quiz__feedback--no");
    }
    quizCounter.textContent = texts("quiz.counter", { n: qIdx + 1, total: quizSet.length, points: quizPts });
    quizNext.hidden = false;
    quizNext.textContent = (qIdx + 1 < quizSet.length) ? texts("quiz.next") : session.t("uebungen.result");
  }

  function nextQuiz() {
    if (qIdx + 1 < quizSet.length) { qIdx++; renderQuestion(); }
    else {
      quizStage.hidden = true;
      quizResult.hidden = false;
      quizScore.textContent = texts("quiz.score", { points: quizPts, total: quizSet.length });
      showResult(document.getElementById("hamsterContainer"), quizPts, quizSet.length, session.t);
    }
  }
  function closeQuiz() { quizOverlay.hidden = true; }

  ALL_QUESTIONS = content.quiz.questions;

  document.getElementById("quizBtn").addEventListener("click", startQuiz);
  document.getElementById("quizRestart").addEventListener("click", startQuiz);
  quizNext.addEventListener("click", nextQuiz);
  document.getElementById("quizClose").addEventListener("click", closeQuiz);
  quizOverlay.addEventListener("click", function (e) { if (e.target === quizOverlay) closeQuiz(); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !quizOverlay.hidden) closeQuiz();
    if (e.key === "Escape" && !bondOverlay.hidden) resetBondPick();
  });

  showTips(content.tipps.tips, session.profile.maskottchen, session.t);
  return {
    close() {
      closeDetail();
      closeCard();
      closeQuiz();
      bondOverlay.hidden = true;
    }
  };
}

await runCustomPage("chemie-sek2-periodensystem", startPeriodensystem);
