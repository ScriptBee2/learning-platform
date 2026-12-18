// Periodic table (design/periodic-table.md, "Tafel"): axes, 118 tiles, gap line, category filter, view switch.
// Library: no app imports, no fetch, no texts (only t(key, params)), no colours (CSS via data-category).

const AXIS_ROWS = 2;
const AXIS_COLUMNS = 1;
const F_BLOCK_FIRST_COLUMN = 4;
const LANTHANUM = 57;
const ACTINIUM = 89;
const LANTHANOID_ROW = 11;
const ACTINOID_ROW = 12;
const GROUPS = 18;
const PERIODS = 7;
const SUB_CATEGORIES = ["transitionMetal", "lanthanoid", "actinoid"];

export const ROMAN_GROUP = [null, "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "VIII", "VIII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

const isMainGroupNumber = group => (group >= 1 && group <= 2) || (group >= 13 && group <= 18);

/** Main group element: group 1–2 or 13–18 (f-block has group 0). */
export const isMainGroup = element => isMainGroupNumber(element.group);

/** nobleGas → noble-gas (value of data-category). */
export const categoryClass = key => key.replace(/[A-Z]/g, letter => "-" + letter.toLowerCase());

function position(element) {
  if (element.group === 0 && element.category === "lanthanoid") {
    return { column: F_BLOCK_FIRST_COLUMN + element.number - LANTHANUM, row: LANTHANOID_ROW };
  }
  if (element.group === 0 && element.category === "actinoid") {
    return { column: F_BLOCK_FIRST_COLUMN + element.number - ACTINIUM, row: ACTINOID_ROW };
  }
  return { column: element.group + AXIS_COLUMNS, row: element.period + AXIS_ROWS };
}

function make(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function place(node, column, row) {
  node.style.gridColumn = String(column);
  node.style.gridRow = String(row);
  return node;
}

export function createPeriodicTable(container, { elements, categories, t, phone, onSelect }) {
  const root = make("div", "periodic-table");

  // tools (phone only): view switch, category filter on the phone
  const tools = make("div", "periodic-table__tools");
  const viewSwitch = make("div", "view-switch");
  viewSwitch.setAttribute("role", "group");
  viewSwitch.setAttribute("aria-label", t("table.view"));
  const viewOptions = [["main", "table.mode-main"], ["all", "table.mode-all"]].map(([view, key]) => {
    const option = make("button", "view-switch__option", t(key));
    option.type = "button";
    option.dataset.view = view;
    option.setAttribute("aria-pressed", String(view === "main"));
    viewSwitch.append(option);
    return option;
  });
  tools.append(viewSwitch);

  const grid = make("div", "periodic-table__grid");
  grid.dataset.view = "main";

  // axes
  const corner = place(make("div", "table-axis table-axis--corner", t("table.period")), AXIS_COLUMNS, `1 / span ${AXIS_ROWS}`);
  grid.append(corner);
  [
    { key: "table.main-group", start: 2, span: 2, kind: "main" },
    { key: "table.sub-group", start: 4, span: 10, kind: "sub" },
    { key: "table.main-group", start: 14, span: 6, kind: "main" },
  ].forEach(band => {
    grid.append(place(make("div", `table-axis table-axis--span table-axis--${band.kind}`, t(band.key)), `${band.start} / span ${band.span}`, 1));
  });
  for (let group = 1; group <= GROUPS; group++) {
    const kind = isMainGroupNumber(group) ? "main" : "sub";
    grid.append(place(make("div", `table-axis table-axis--group table-axis--${kind}`, ROMAN_GROUP[group]), group + AXIS_COLUMNS, 2));
  }
  for (let period = 1; period <= PERIODS; period++) {
    grid.append(place(make("div", "table-axis table-axis--period", String(period)), AXIS_COLUMNS, period + AXIS_ROWS));
  }

  // gap line where the sub groups stand (phone, view "main")
  const gap = place(make("div", "periodic-table__gap"), F_BLOCK_FIRST_COLUMN, "2 / span 8");
  gap.setAttribute("aria-hidden", "true");
  grid.append(gap);

  // tiles
  const tiles = new Map();
  for (const element of elements) {
    const { column, row } = position(element);
    const tile = place(make("button", "element-tile" + (isMainGroup(element) ? "" : " element-tile--sub")), column, row);
    tile.type = "button";
    tile.dataset.category = categoryClass(element.category);
    tile.dataset.symbol = element.symbol;
    tile.append(
      make("span", "element-tile__number", String(element.number)),
      make("span", "element-tile__symbol", element.symbol),
      make("span", "element-tile__name", t(`element.${element.symbol}`)),
    );
    tiles.set(element.symbol, { tile, element });
    grid.append(tile);
  }

  // category filter (PC: free field of the grid; phone: in the tools)
  const filter = place(make("div", "category-filter"), `${F_BLOCK_FIRST_COLUMN} / span 10`, "3 / span 3");
  const chips = make("div", "category-filter__chips");
  const chipButtons = categories.map(key => {
    const chip = make("button", "category-chip" + (SUB_CATEGORIES.includes(key) ? " category-chip--sub" : ""));
    chip.type = "button";
    chip.dataset.category = categoryClass(key);
    chip.dataset.key = key;
    chip.setAttribute("aria-pressed", "false");
    chip.append(make("span", "category-chip__dot"), t(`category.${key}`));
    chips.append(chip);
    return chip;
  });
  filter.append(make("span", "category-filter__title", t("table.categories")), chips);

  // hint under the table (phone, only „Hauptgruppen“ and without the bond bar: CSS)
  const notice = make("p", "periodic-table__notice", t("page.hint"));
  root.append(tools, grid, notice);
  container.append(root);

  const placeFilter = () => {
    if (phone.matches) tools.append(filter);
    else grid.append(filter);
  };
  placeFilter();

  // behaviour
  let filterKey = null;

  function setFilter(category) {
    filterKey = category || null;
    chipButtons.forEach(chip => chip.setAttribute("aria-pressed", String(chip.dataset.key === filterKey)));
    tiles.forEach(({ tile, element }) => tile.classList.toggle("element-tile--faded", !!filterKey && element.category !== filterKey));
  }

  function setPickable(predicate) {
    if (predicate) setFilter(null);
    root.classList.toggle("periodic-table--picking", !!predicate);   // bond mode: hint off, room for the bar (CSS)
    tiles.forEach(({ tile, element }) => {
      const locked = !!predicate && !predicate(element);
      tile.classList.toggle("element-tile--locked", locked);
      tile.disabled = locked;
    });
  }

  function setSelected(symbols) {
    const chosen = new Set(symbols || []);
    tiles.forEach(({ tile }, symbol) => tile.classList.toggle("element-tile--selected", chosen.has(symbol)));
  }

  const onGridClick = event => {
    const tile = event.target.closest(".element-tile");
    if (!tile || !grid.contains(tile)) return;
    onSelect?.(tiles.get(tile.dataset.symbol).element);
  };
  const onChipClick = event => {
    const chip = event.target.closest(".category-chip");
    if (!chip) return;
    setFilter(chip.getAttribute("aria-pressed") === "true" ? null : chip.dataset.key);
  };
  const onViewClick = event => {
    const option = event.target.closest(".view-switch__option");
    if (!option) return;
    grid.dataset.view = option.dataset.view;
    viewOptions.forEach(button => button.setAttribute("aria-pressed", String(button === option)));
    grid.scrollLeft = 0;
  };

  grid.addEventListener("click", onGridClick);
  filter.addEventListener("click", onChipClick);
  viewSwitch.addEventListener("click", onViewClick);
  phone.addEventListener("change", placeFilter);

  return {
    setFilter,
    setPickable,
    setSelected,
    cell: symbol => tiles.get(symbol)?.tile || null,
    destroy() {
      grid.removeEventListener("click", onGridClick);
      filter.removeEventListener("click", onChipClick);
      viewSwitch.removeEventListener("click", onViewClick);
      phone.removeEventListener("change", placeFilter);
      root.remove();
    },
  };
}
