import { coordTex, interceptLetter, planeExplanation, planeStep, pointText } from "./coordinate-plane.js";
import { sceneLines } from "./katex-lines.js";
// Parallel line through a point. Overview: only what is given, f(x) = 2x − 4 (as the flashcard „Parallele Geraden“)
// with its slope triangle and P(1 | 5); the parallel h is asked for. Then the easy task in three steps: keep m, put in
// P (P lies on h, so its numbers fit the equation of h), solve for n: h(x) = 2x + 3; then h is drawn, with the same
// slope triangle. Then one on the level of the grade, parallel to g(x) = 0.5x + 1 through Q(−2 | 3), in the same steps:
// k(x) = 0.5x + 4 (plus times minus, + 1 on both sides). The letter n and points as the language writes them (labels
// "intercept", "point").
// Colors (coordinate-plane.js): the given line (f, g) dark, the parallel (h, k) and its value h(x) purple, m and the
// slope triangles orange, n green, the x-value of the point red (when solving for n: the number that has to go), what
// is done on both sides yellow.
// Steps of rearranging: on top only the task (the piece that has to go red); the first row is the task again with
// the step after the bar („| + 4“, yellow); below it the result, worked out directly (the changed parts yellow); a
// part of the task is worked out on its own row only where needed. The step is never written into both sides.
// The overview and the step that draws the parallel of each task in the layout of the solution stage with the
// plane as its picture (planeStep, rows beside it on the PC, below it on the phone); the other steps are rows only
// (sceneLines). level: x from −2 on, the unit big, so the numbers −2 −1 stand apart.
const SHEETS = {
  pc: {
    easy: { plane: { x: [0, 3], y: [-4, 6], unit: 34, center: [0, 0] }, margin: [0.9, 0.9, 0.9, 1.3], beside: true },
    level: { plane: { x: [-2, 2], y: [0, 5], unit: 36, center: [0, 0] }, margin: [0.9, 0.7, 0.9, 0.7], beside: true }
  },
  phone: {
    easy: { plane: { x: [0, 3], y: [-4, 6], unit: 26, center: [0, 0] }, margin: [0.9, 0.9, 0.9, 1.3], beside: false },
    level: { plane: { x: [-2, 2], y: [0, 5], unit: 36, center: [0, 0] }, margin: [0.9, 0.7, 0.9, 0.7], beside: false }
  }
};
// the given line, the point and the parallel; triangle: x where the slope triangle (one unit wide) starts
const EASY = { m: 2, n: -4, name: "f", point: ["P", 1, 5], parallel: { n: 3, name: "h" }, triangle: [0, 0] };
const LEVEL = { m: 0.5, n: 1, name: "g", point: ["Q", -2, 3], parallel: { n: 4, name: "k" }, triangle: [0, 0] };

function scenes(M) {
  const n = D => `\\st{green}{${interceptLetter(D)}}`;
  const point = (D, name, x, y) => coordTex(name + pointText(D, x, y));
  // the point with its x-value red and its y-value purple
  const colored = (D, name, x, y) => point(D, name, `\\st{red}{${x}}`, `\\st{purple}{${y}}`);
  // the given line with its slope triangle and the point; with the parallel when it has come out
  const draw = async (D, plane, task, { parallel = false, ms = 0 } = {}) => {
    const [name, x, y] = task.point;
    const run = task.m < 1 ? 2 : 1;   // 0.5: two units wide, so the triangle ends on the grid
    plane.line(task.m, task.n, { tone: "dark", name: task.name });
    plane.triangle(task.triangle[0], task.m, task.n, { run });
    plane.point(x, y);
    plane.label(x, y, name, { anchor: "start", dx: 0.3, dy: -0.35 });   // below the parallel, which rises through the point
    if (!parallel) return;
    await D.wait(300);
    await plane.line(task.m, task.parallel.n, { tone: "purple", name: task.parallel.name, ms });
    await plane.triangle(task.triangle[1], task.m, task.parallel.n, { run, ms });
  };

  return [
    {
      // overview: only what is given, f with its slope triangle and P; the parallel h is asked for
      run: async function (D) {
        const plane = planeStep(D, M.easy, {
          top: [`f(x) = 2x - 4,\\;\\; ${point(D, "P", 1, 5)}`],
          result: [`\\st{purple}{h}(x) = \\st{orange}{m}x + ${n(D)}`]
        });
        draw(D, plane, EASY);
      }
    },
    {
      // keep m: parallel means equally steep
      run: async function (D) {
        sceneLines(D, {
          top: [`f(x) = \\st{orange}{2}x - 4,\\;\\; ${point(D, "P", 1, 5)}`],
          lines: [["\\st{orange}{m}", "=", "\\st{orange}{2}"]],
          result: [`h(x) = \\st{orange}{2}x + ${n(D)}`]
        }, { grey: true });
      }
    },
    {
      // put in P: P lies on h, its x for x, its y for h(x)
      run: async function (D) {
        sceneLines(D, {
          top: [`\\st{purple}{h(x)} = 2\\st{red}{x} + ${n(D)},\\;\\; ${colored(D, "P", 1, 5)}`],
          lines: [["\\st{purple}{5}", "=", `2 · \\st{red}{1} + ${n(D)}`]],
          result: [`5 = 2 + ${n(D)}`]
        }, { grey: true });
      }
    },
    {
      // solve for n: − 2 on both sides, sides swapped; the equation of h
      run: async function (D) {
        sceneLines(D, {
          top: [`5 = \\st{red}{2} + ${n(D)}`],
          lines: [["5", "=", `\\st{red}{2} + ${n(D)} \\quad \\mid \\st{yellow}{- 2}`], ["\\st{yellow}{3}", "=", n(D)],
            [n(D), "=", "\\st{green}{3}"]],
          final: ["h(x) = 2x + 3"]
        }, { grey: true });
      }
    },
    {
      // draw h: through P, the same slope triangle as f
      run: async function (D) {
        const plane = planeStep(D, M.easy, { top: ["\\st{purple}{h(x) = 2x + 3}"] });
        await draw(D, plane, EASY, { parallel: true, ms: 1200 });
        D.cheer();
      }
    },
    {
      // the task on the level of the grade: keep m = 0.5
      run: async function (D) {
        sceneLines(D, {
          top: [`g(x) = \\st{orange}{0\\komma 5}x + 1,\\;\\; ${point(D, "Q", -2, 3)}`],
          lines: [["\\st{orange}{m}", "=", "\\st{orange}{0\\komma 5}"]],
          result: [`k(x) = \\st{orange}{0\\komma 5}x + ${n(D)}`]
        }, { grey: true });
      }
    },
    {
      // put in Q: −2 in brackets, plus times minus is minus
      run: async function (D) {
        sceneLines(D, {
          top: [`\\st{purple}{k(x)} = 0\\komma 5\\st{red}{x} + ${n(D)},\\;\\; ${colored(D, "Q", -2, 3)}`],
          lines: [["\\st{purple}{3}", "=", `0\\komma 5 · (\\st{red}{-2}) + ${n(D)}`]],
          result: [`3 = -1 + ${n(D)}`]
        }, { grey: true });
      }
    },
    {
      // solve for n: + 1 on both sides, sides swapped; the equation of k
      run: async function (D) {
        sceneLines(D, {
          top: [`3 = \\st{red}{-1} + ${n(D)}`],
          lines: [["3", "=", `\\st{red}{-1} + ${n(D)} \\quad \\mid \\st{yellow}{+ 1}`], ["\\st{yellow}{4}", "=", n(D)],
            [n(D), "=", "\\st{green}{4}"]],
          final: ["k(x) = 0\\komma 5x + 4"]
        }, { grey: true });
      }
    },
    {
      // draw k: through Q, the same slope triangle as g
      run: async function (D) {
        const plane = planeStep(D, M.level, { top: ["\\st{purple}{k(x) = 0\\komma 5x + 4}"] });
        await draw(D, plane, LEVEL, { parallel: true, ms: 1200 });
        D.cheer();
      }
    }
  ];
}

export default planeExplanation(scenes, SHEETS);
