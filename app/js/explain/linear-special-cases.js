import { planeExplanation, planeStep } from "./coordinate-plane.js";
// Special cases of f(x) = mx + n: what is missing in the term is 0. f(x) = 2x: no number without x, n = 0, the line
// goes through the origin (0 | 0). g(x) = 3: no x, m = 0, the line is level at height 3. h(x) = 0: neither, m = 0 and
// n = 0, the line lies on the x-axis. One plane for all steps, so the three lines can be compared.
// Colors (coordinate-plane.js, as the flashcard „Funktionsgleichung“): m orange, n and its point green, the line of
// the task blue (f, g, h: one line per task).
// Every scene in the layout of the solution stage (planeStep): the plane is the picture of the step, the rows stand
// beside it (PC) or below it (phone).
const MARGIN = [0.9, 0.9, 0.9, 0.9];
const SHEETS = {
  pc: { all: { plane: { x: [-2, 3], y: [-2, 4], unit: 32, center: [0, 0] }, margin: MARGIN, beside: true } },
  phone: { all: { plane: { x: [-2, 3], y: [-2, 4], unit: 30, center: [0, 0] }, margin: MARGIN, beside: false } }
};

const term = "f(x) = \\st{orange}{m}x + \\st{green}{n}";

function scenes(M) {
  return [
    {
      // overview: the general term, m and n not 0, its line as the usual case
      run: async function (D) {
        const plane = planeStep(D, M.all, { top: [term], result: ["\\st{orange}{m} \\neq 0 \\quad \\st{green}{n} \\neq 0"] });
        await D.wait(300);
        await plane.line(1, 1, { name: "f", ms: 1200 });
      }
    },
    {
      // n = 0: no number without x, the line goes through the origin
      run: async function (D) {
        const plane = planeStep(D, M.all, {
          top: ["\\st{blue}{f}(x) = 2x"],
          lines: [["\\st{blue}{f}(x)", "=", "\\st{orange}{2}x + \\st{green}{0}"]],
          result: ["\\st{green}{n = 0}"]
        });
        await D.wait(300);
        await plane.line(2, 0, { name: "f", ms: 1200 });
        plane.point(0, 0, { tone: "green" });
        D.cheer();
      }
    },
    {
      // m = 0: no x, slope 0, the line is level at height 3
      run: async function (D) {
        const plane = planeStep(D, M.all, {
          top: ["\\st{blue}{g}(x) = 3"],
          lines: [["\\st{blue}{g}(x)", "=", "\\st{orange}{0}x + \\st{green}{3}"]],
          result: ["\\st{orange}{m = 0}"]
        });
        await D.wait(300);
        await plane.line(0, 3, { name: "g", ms: 1200 });
        plane.point(0, 3, { tone: "green" });
        D.cheer();
      }
    },
    {
      // m = 0 and n = 0: the line lies on the x-axis
      run: async function (D) {
        const plane = planeStep(D, M.all, {
          top: ["\\st{blue}{h}(x) = 0"],
          lines: [["\\st{blue}{h}(x)", "=", "\\st{orange}{0}x + \\st{green}{0}"]],
          final: ["m = 0, \\; n = 0"]
        });
        await D.wait(300);
        await plane.line(0, 0, { name: "h", ms: 1200 });
        plane.point(0, 0, { tone: "green" });
        D.cheer();
      }
    }
  ];
}

export default planeExplanation(scenes, SHEETS);
