import { coordTex, planeExplanation, planeStep, pointText } from "./coordinate-plane.js";
// Points and the line: the point test (Punktprobe). A point lies on the line when its y-value is the function value
// of its x-value. First an easy task, f(x) = 2x − 4 (as the flashcard „Punkte“) with P(3 | 2) on the line and
// Q(1 | 1) beside it; then one on the level of the grade, g(x) = −0.5x + 3, with R(−2 | 4) on the line (minus
// times minus) and S(2 | 3) beside it, in the same steps. Points as the language writes them (label "point").
// Colors: the x-value red, the y-value of the point green, the function value purple (also its point on the line,
// when the test fails); the point and the line dark: four cards would not fit beside the stage (the card column
// does not scroll on the PC), the line needs none.
// The overview shows only what is given: the line and the points of the easy task, not yet which one lies on it.
// The point on top; the rows begin with the function, then its value at the x of the point.
// Every scene in the layout of the solution stage (planeStep): the plane is the picture of the step, the rows stand
// beside it (PC) or below it (phone). One layout sheet per task and stage.
// level: the rows are wide (−0.5 · (−2)), so the grid is narrow, with a big unit: the numbers −2 and −1 apart
const MARGIN = { easy: [0.9, 0.9, 0.9, 1.3], level: [0.9, 0.7, 0.9, 0.7] };
const SHEETS = {
  pc: {
    easy: { plane: { x: [0, 4], y: [-3, 4], unit: 30, center: [0, 0] }, margin: MARGIN.easy, beside: true },
    level: { plane: { x: [-2, 2], y: [0, 5], unit: 40, center: [0, 0] }, margin: MARGIN.level, beside: true }
  },
  phone: {
    easy: { plane: { x: [0, 4], y: [-3, 4], unit: 28, center: [0, 0] }, margin: MARGIN.easy, beside: false },
    level: { plane: { x: [-2, 2], y: [0, 5], unit: 36, center: [0, 0] }, margin: MARGIN.level, beside: false }
  }
};

// name: where the letter of the line stands (the upper end of g is the point R: its letter goes below the line)
const EASY = { m: 2, n: -4, name: "f" };
const LEVEL = { m: -0.5, n: 3, name: "g", at: [1.4, 1.5] };

function scenes(M) {
  // the point with its x-value red and its y-value green, as the language writes points
  const point = (D, name, x, y) => coordTex(name + pointText(D, `\\st{red}{${x}}`, `\\st{green}{${y}}`));
  const line = (plane, task, { tone = "dark", ms = 0 } = {}) => {
    if (task.at) plane.label(...task.at, task.name, { tone });
    return plane.line(task.m, task.n, { tone, name: task.at ? undefined : task.name, ms });
  };
  // the point with its name, left above it (right above it on the left edge of the grid)
  const named = (plane, name, x, y, { right = false } = {}) => Promise.all([
    plane.point(x, y, { ms: 400 }),
    plane.label(x, y, name, { anchor: right ? "start" : "end", dx: right ? 0.3 : -0.3, dy: 0.4 })
  ]);
  // the point test beside the line: the dashed way from the point to the line, the point of the line purple (the function value)
  const miss = async (plane, task, x, y) => {
    const value = task.m * x + task.n;
    await plane.guide([x, y], [x, value], 700);
    await plane.point(x, value, { tone: "purple", ms: 400 });
  };

  return [
    {
      // overview: the line f and the points P and Q; a point of the line has the function value as its y-value
      run: async function (D) {
        const plane = planeStep(D, M.easy, {
          top: ["f(x) = 2x - 4"],
          lines: [[point(D, "P", 3, 2)], [point(D, "Q", 1, 1)]],
          result: [coordTex(pointText(D, "\\st{red}{x}", "\\st{purple}{f(x)}"))]
        });
        await D.wait(300);
        await line(plane, EASY, { ms: 1200 });
        named(plane, "P", 3, 2);
        await named(plane, "Q", 1, 1);
      }
    },
    {
      // point test with P(3 | 2): x = 3 put in gives 2, the y-value of P
      run: async function (D) {
        const plane = planeStep(D, M.easy, {
          top: [`f(x) = 2x - 4,\\;\\; ${point(D, "P", 3, 2)}`],
          lines: [["f(\\st{red}{3})", "=", "2 · \\st{red}{3} - 4"], ["= \\st{purple}{2}"]],
          result: ["\\st{purple}{2} = \\st{green}{2} ✓"]
        }, { grey: true });
        line(plane, EASY);
        await D.wait(300);
        await named(plane, "P", 3, 2);
      }
    },
    {
      // point test with Q(1 | 1): x = 1 put in gives −2, not 1
      run: async function (D) {
        const plane = planeStep(D, M.easy, {
          top: [`f(x) = 2x - 4,\\;\\; ${point(D, "Q", 1, 1)}`],
          lines: [["f(\\st{red}{1})", "=", "2 · \\st{red}{1} - 4"], ["= \\st{purple}{-2}"]],
          result: ["\\st{purple}{-2} \\neq \\st{green}{1}"]
        }, { grey: true });
        line(plane, EASY);
        await D.wait(300);
        await named(plane, "Q", 1, 1);
        await miss(plane, EASY, 1, 1);
      }
    },
    {
      // the task on the level of the grade: R(−2 | 4), −2 in brackets, minus times minus is plus
      run: async function (D) {
        const plane = planeStep(D, M.level, {
          top: [`g(x) = -0\\komma 5x + 3,\\;\\; ${point(D, "R", -2, 4)}`],
          lines: [
            ["g(\\st{red}{-2})", "=", "-0\\komma 5 · (\\st{red}{-2}) + 3"],
            ["=", "0\\komma 5 · 2 + 3"],
            ["=", "1 + 3"],
            ["= \\st{purple}{4}"]
          ],
          result: ["\\st{purple}{4} = \\st{green}{4} ✓"]
        }, { grey: true });
        line(plane, LEVEL);
        await D.wait(300);
        await named(plane, "R", -2, 4, { right: true });
      }
    },
    {
      // point test with S(2 | 3): x = 2 put in gives 2, not 3
      run: async function (D) {
        const plane = planeStep(D, M.level, {
          top: [`g(x) = -0\\komma 5x + 3,\\;\\; ${point(D, "S", 2, 3)}`],
          lines: [
            ["g(\\st{red}{2})", "=", "-0\\komma 5 · \\st{red}{2} + 3"],
            ["=", "-1 + 3"],
            ["= \\st{purple}{2}"]
          ],
          final: ["2 \\neq 3"]
        }, { grey: true });
        line(plane, LEVEL);
        await D.wait(300);
        await named(plane, "S", 2, 3);
        await miss(plane, LEVEL, 2, 3);
        D.cheer();
      }
    }
  ];
}

export default planeExplanation(scenes, SHEETS);
