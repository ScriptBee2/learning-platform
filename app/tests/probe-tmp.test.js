import { test } from "node:test";
import { withApp, waitForRole, settled } from "./harness/app.js";
test("probe", () => withApp({}, async app => {
  await app.page.viewport(390, 844);
  await app.open("html/page.html?view=topic&module=math-sec-2-basics&id=aaaaaa");
  await waitForRole(app.page, "heading");
  await settled(app.page);
  console.log(await app.page.evaluate(`JSON.stringify([...document.querySelectorAll("button")].filter(b => /Punkt vor Strich/.test(b.textContent)).map(b => { let e = b, why = []; while (e) { const s = getComputedStyle(e); if (s.display === "none" || s.visibility === "hidden" || e.hidden || s.contentVisibility === "hidden") why.push(e.className + ":" + s.display + "/" + s.visibility + "/" + e.hidden); e = e.parentElement; } return [b.className, why]; }))`));
}));
