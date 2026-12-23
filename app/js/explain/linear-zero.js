import { coordTex, planeExplanation, planeStep, pointText } from "./coordinate-plane.js";
import { sceneLines, textTex } from "./katex-lines.js";
// Zero of a linear function: where the line crosses the x-axis, the point N(x0 | 0). Worked out with the same scheme
// every time: set f(x) = 0, the number without x to the other side, divide by the number in front of x. First an easy
// task, f(x) = 2x − 4 (as the flashcard „Nullstelle“), then one on the level of the grade, g(x) = 0.5x − 2 (dividing by
// 0.5 = 1/2 is multiplying by the reciprocal 2), in the same steps; at the end the special case h(x) = 3 (no x, slope
// 0): 3 = 0 is false for every x, no zero. The overview shows only what is given (the line and the x-axis, not N). Points as the language writes them (label "point"), the words of the box (label "none").
// Colors: the line of the task blue (f, g, h: one line per task), the zero, y = 0 and the x-axis green, the number
// that has to go (without x, then in front of x) red, what is done on both sides yellow.
// Steps of rearranging: on top only the task (the piece that has to go red); the first row is the task again with
// the step after the bar („| + 4“, yellow); below it the result, worked out directly (the changed parts yellow); a
// part of the task is worked out on its own row only where needed. The step is never written into both sides.
// Steps with a picture in the layout of the solution stage (planeStep): the overview and setting f(x) = 0 (the plane,
// the rows beside it on the PC, below it on the phone); the steps of rearranging are rows only (sceneLines).
const MARGIN = { right: [0.9, 0.9, 0.9, 1.3] };   // x from 0 on: the numbers of the y-axis outside the grid, off the lines
const SHEETS = {
  pc: {
    easy: { plane: { x: [0, 3], y: [-4, 2], unit: 34, center: [0, 0] }, margin: MARGIN.right, beside: true },
    level: { plane: { x: [0, 5], y: [-3, 1], unit: 30, center: [0, 0] }, margin: MARGIN.right, beside: true },
    none: { plane: { x: [0, 3], y: [0, 4], unit: 32, center: [0, 0] }, margin: MARGIN.right, beside: true }
  },
  phone: {
    easy: { plane: { x: [0, 3], y: [-4, 2], unit: 30, center: [0, 0] }, margin: MARGIN.right, beside: false },
    level: { plane: { x: [0, 5], y: [-3, 1], unit: 30, center: [0, 0] }, margin: MARGIN.right, beside: false },
    none: { plane: { x: [0, 3], y: [0, 4], unit: 30, center: [0, 0] }, margin: MARGIN.right, beside: false }
  }
};

const EASY = { m: 2, n: -4 };
const LEVEL = { m: 0.5, n: -2 };
const NONE = { m: 0, n: 3 };

function scenes(M) {
  const point = (D, x) => coordTex("N" + pointText(D, x, 0));

  return [
    {
      // overview: the zero is where the line crosses the x-axis, N(x0 | 0); only the line and the x-axis, N is asked for
      run: async function (D) {
        const plane = planeStep(D, M.easy, {
          top: ["\\st{blue}{f}(x) = 2x - 4"],
          result: [`\\st{green}{${coordTex("N" + pointText(D, "x_0", 0))}}`]
        });
        plane.line(EASY.m, EASY.n, { name: "f" });
        await D.wait(300);
        await plane.line(0, 0, { tone: "green", ms: 900 });
      }
    },
    {
      // set f(x) = 0: on the x-axis y = 0
      run: async function (D) {
        const plane = planeStep(D, M.easy, {
          top: ["\\st{blue}{f(x) = 2x - 4}"],
          lines: [["\\st{blue}{f(x)}", "=", "\\st{green}{0}"]],
          result: ["\\st{blue}{2x - 4} = \\st{green}{0}"]
        }, { grey: true });
        plane.line(EASY.m, EASY.n, { name: "f" });
        await D.wait(300);
        await plane.line(0, 0, { tone: "green", ms: 900 });
      }
    },
    {
      // the number without x to the other side: + 4 on both sides
      run: async function (D) {
        sceneLines(D, {
          top: ["2x \\st{red}{- 4} = 0"],
          lines: [["2x \\st{red}{- 4}", "=", "0 \\quad \\mid \\st{yellow}{+ 4}"]],
          result: ["2x = \\st{yellow}{4}"]
        }, { grey: true });
      }
    },
    {
      // divide by the number in front of x: divided by 2 on both sides; x0 = 2, N(2 | 0)
      run: async function (D) {
        sceneLines(D, {
          top: ["\\st{red}{2}x = 4"],
          lines: [
            ["\\st{red}{2}x", "=", "4 \\quad \\mid \\st{yellow}{: 2}"],
            ["\\st{green}{x}", "=", "\\st{green}{2}"]
          ],
          final: [point(D, 2)]
        }, { grey: true });
        D.cheer();
      }
    },
    {
      // the task on the level of the grade: set g(x) = 0
      run: async function (D) {
        const plane = planeStep(D, M.level, {
          top: ["\\st{blue}{g(x) = 0\\komma 5x - 2}"],
          lines: [["\\st{blue}{g(x)}", "=", "\\st{green}{0}"]],
          result: ["\\st{blue}{0\\komma 5x - 2} = \\st{green}{0}"]
        }, { grey: true });
        // the name of g below the line (at its upper end it would sit on the name of the x-axis)
        plane.line(LEVEL.m, LEVEL.n);
        plane.label(1, -1.5, "g", { tone: "blue", anchor: "start", dx: 0.2, dy: -0.6 });
        await D.wait(300);
        await plane.line(0, 0, { tone: "green", ms: 900 });
      }
    },
    {
      // the number without x to the other side: + 2 on both sides
      run: async function (D) {
        sceneLines(D, {
          top: ["0\\komma 5x \\st{red}{- 2} = 0"],
          lines: [["0\\komma 5x \\st{red}{- 2}", "=", "0 \\quad \\mid \\st{yellow}{+ 2}"]],
          result: ["0\\komma 5x = \\st{yellow}{2}"]
        }, { grey: true });
      }
    },
    {
      // divide by the number in front of x: divided by 0.5 is times 2; x0 = 4, N(4 | 0)
      run: async function (D) {
        sceneLines(D, {
          top: ["\\st{red}{0\\komma 5}x = 2"],
          lines: [
            ["\\st{red}{0\\komma 5}x", "=", "2 \\quad \\mid \\st{yellow}{: 0\\komma 5}"],
            ["\\st{yellow}{2 : 0\\komma 5}", "=", "\\st{yellow}{2 : \\tfrac{1}{2}}"],
            ["=", "\\st{yellow}{2 · 2}"],
            ["=", "\\st{yellow}{4}"],
            ["\\st{green}{x}", "=", "\\st{green}{4}"]
          ],
          final: [point(D, 4)]
        }, { grey: true });
        D.cheer();
      }
    },
    {
      // the special case h(x) = 3: no x, slope 0; 3 = 0 is false for every x, the line never meets the x-axis
      run: async function (D) {
        const plane = planeStep(D, M.none, {
          top: ["\\st{blue}{h(x) = 3}"],
          lines: [
            ["\\st{blue}{h(x)}", "=", "\\st{green}{0}"],
            ["\\st{blue}{3}", "=", "\\st{green}{0}"]
          ],
          final: [textTex(D.t("none"))]
        });
        plane.line(0, 0, { tone: "green" });
        await D.wait(300);
        await plane.line(NONE.m, NONE.n, { name: "h", ms: 1200 });
        D.cheer();
      }
    }
  ];
}

export default planeExplanation(scenes, SHEETS);
