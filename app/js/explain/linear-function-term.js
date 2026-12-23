import { coordTex, interceptLetter, planeExplanation, planeStep, pointText } from "./coordinate-plane.js";
// Drawing the graph of f(x) = mx + n. First an easy task, f(x) = 2x + 1 (as the rule-card picture linear-m-n), then
// one on the level of the grade, g(x) = 1.4x − 2, in the same steps: n on the y-axis (x = 0, only n is left), the
// slope as a fraction (2 = 2/1; 1.4 = 14/10, cancelled: 7/5), the second point (from (0 | n): the denominator to the
// right, the numerator up), the line through both points. The overview shows only what is given (no line yet).
// The letter n and points as the language writes them (labels "intercept", "point").
// Colors (coordinate-plane.js): m, the fraction and the slope triangle orange, n and its point green, the line of the
// task blue (f, then g: one line per task), the factor of cancelling red.
// Every scene in the layout of the solution stage (planeStep): the plane is the picture of the step, the rows stand
// beside it (PC) or below it (phone). One layout sheet per task and stage.
const MARGIN = { easy: [0.9, 0.9, 0.9, 0.9], level: [0.9, 0.9, 0.9, 1.3] };   // level: x from 0 on, the numbers of the y-axis outside
const SHEETS = {
  pc: {
    easy: { plane: { x: [-1, 3], y: [0, 5], unit: 36, center: [0, 0] }, margin: MARGIN.easy, beside: true },
    level: { plane: { x: [0, 6], y: [-3, 6], unit: 26, center: [0, 0] }, margin: MARGIN.level, beside: true }
  },
  phone: {
    easy: { plane: { x: [-1, 3], y: [0, 5], unit: 30, center: [0, 0] }, margin: MARGIN.easy, beside: false },
    level: { plane: { x: [0, 6], y: [-3, 6], unit: 24, center: [0, 0] }, margin: MARGIN.level, beside: false }
  }
};

const EASY = { m: 2, n: 1, run: 1 };
const LEVEL = { m: 1.4, n: -2, run: 5 };

function scenes(M) {
  const n = D => interceptLetter(D);
  const point = (D, x, y) => coordTex(pointText(D, x, y));
  // the point (0 | n) on the y-axis, the slope triangle from it and the second point at its end
  const start = (plane, task, ms = 0) => plane.point(0, task.n, { tone: "green", ms });
  const triangle = (plane, task, ms = 0) => plane.triangle(0, task.m, task.n,
    { run: task.run, labels: { run: String(task.run), rise: String(Math.round(task.m * task.run)) }, ms });
  const second = (plane, task, ms = 0) => plane.point(task.run, task.m * task.run + task.n, { ms });
  // the second point worked out: x of the start + the denominator, y of the start + the numerator
  const sum = (D, start, step) => D.t("point", { x: `\\st{green}{${start[0]}} + \\st{orange}{${step[0]}}`,
    y: `\\st{green}{${start[1]}} + \\st{orange}{${step[1]}}` });

  return [
    {
      // overview: m and n in the equation; only what is given, the line is drawn in the steps
      run: async function (D) {
        planeStep(D, M.easy, {
          top: ["\\st{blue}{f}(x) = \\st{orange}{2}x + \\st{green}{1}"],
          result: [`\\st{blue}{f}(x) = \\st{orange}{m}x + \\st{green}{${n(D)}}`]
        });
      }
    },
    {
      // n on the y-axis: there x = 0, only n is left
      run: async function (D) {
        const plane = planeStep(D, M.easy, {
          top: ["f(x) = 2x + \\st{green}{1}"],
          lines: [["f(0)", "=", "2 · 0 + \\st{green}{1}"], ["= \\st{green}{1}"]],
          result: [`\\st{green}{${point(D, 0, 1)}}`]
        }, { grey: true });
        await D.wait(300);
        await start(plane, EASY, 400);
      }
    },
    {
      // the slope as a fraction: 2 = 2/1 (numerator: height, denominator: width)
      run: async function (D) {
        const plane = planeStep(D, M.easy, {
          top: ["f(x) = \\st{orange}{2}x + 1"],
          lines: [["\\st{orange}{m}", "=", "\\st{orange}{2}"], ["= \\dfrac{\\st{orange}{2}}{\\st{orange}{1}}"]],
          result: ["\\dfrac{\\st{orange}{2}}{\\st{orange}{1}}"]
        }, { grey: true });
        start(plane, EASY);
      }
    },
    {
      // the second point: from (0 | 1) 1 to the right, 2 up
      run: async function (D) {
        const plane = planeStep(D, M.easy, {
          top: ["f(x) = \\st{orange}{2}x + \\st{green}{1}"],
          lines: [[coordTex(sum(D, [0, 1], [1, 2]))]],
          result: [point(D, 1, 3)]
        }, { grey: true });
        start(plane, EASY);
        await D.wait(300);
        await triangle(plane, EASY, 1600);
        await second(plane, EASY, 400);
      }
    },
    {
      // the line through both points; the slope triangle fits everywhere on it
      run: async function (D) {
        const plane = planeStep(D, M.easy, { top: ["\\st{blue}{f(x) = 2x + 1}"] }, { grey: true });
        start(plane, EASY);
        triangle(plane, EASY);
        second(plane, EASY);
        await D.wait(300);
        await plane.line(EASY.m, EASY.n, { name: "f", ms: 1400 });
        await plane.triangle(1, EASY.m, EASY.n, { ms: 1200 });
        D.cheer();
      }
    },
    {
      // the task on the level of the grade: n on the y-axis, with its minus
      run: async function (D) {
        const plane = planeStep(D, M.level, {
          top: ["g(x) = 1\\komma 4x \\st{green}{- 2}"],
          lines: [["g(0)", "=", "1\\komma 4 · 0 \\st{green}{- 2}"], ["= \\st{green}{-2}"]],
          result: [`\\st{green}{${point(D, 0, -2)}}`]
        }, { grey: true });
        await D.wait(300);
        await start(plane, LEVEL, 400);
      }
    },
    {
      // the slope as a fraction: 1.4 = 14 tenths
      run: async function (D) {
        const plane = planeStep(D, M.level, {
          top: ["g(x) = \\st{orange}{1\\komma 4}x - 2"],
          lines: [["\\st{orange}{m}", "=", "\\st{orange}{1\\komma 4}"], ["= \\dfrac{\\st{orange}{14}}{\\st{orange}{10}}"]],
          result: ["\\dfrac{\\st{orange}{14}}{\\st{orange}{10}}"]
        }, { grey: true });
        start(plane, LEVEL);
      }
    },
    {
      // cancelling by 2: 7/5, the smaller triangle
      run: async function (D) {
        const plane = planeStep(D, M.level, {
          top: ["\\dfrac{\\st{orange}{14}}{\\st{orange}{10}}"],
          lines: [
            ["\\dfrac{\\st{orange}{14}}{\\st{orange}{10}}", "=", "\\dfrac{\\st{orange}{14} \\st{red}{: 2}}{\\st{orange}{10} \\st{red}{: 2}}"],
            ["= \\dfrac{\\st{orange}{7}}{\\st{orange}{5}}"]
          ],
          result: ["\\dfrac{\\st{orange}{7}}{\\st{orange}{5}}"]
        });
        start(plane, LEVEL);
      }
    },
    {
      // the second point: from (0 | −2) 5 to the right, 7 up
      run: async function (D) {
        const plane = planeStep(D, M.level, {
          top: ["g(x) = \\st{orange}{1\\komma 4}x \\st{green}{- 2}"],
          lines: [[coordTex(sum(D, [0, "-2"], [5, 7]))]],
          result: [point(D, 5, 5)]
        }, { grey: true });
        start(plane, LEVEL);
        await D.wait(300);
        await triangle(plane, LEVEL, 1800);
        await second(plane, LEVEL, 400);
      }
    },
    {
      // the line through both points
      run: async function (D) {
        const plane = planeStep(D, M.level, { top: ["\\st{blue}{g(x) = 1\\komma 4x - 2}"] }, { grey: true });
        start(plane, LEVEL);
        triangle(plane, LEVEL);
        second(plane, LEVEL);
        await D.wait(300);
        await plane.line(LEVEL.m, LEVEL.n, { name: "g", ms: 1400 });
        D.cheer();
      }
    }
  ];
}

export default planeExplanation(scenes, SHEETS);
