import { coordTex, planeExplanation, planeStep, pointText } from "./coordinate-plane.js";
// Slope from two points with the difference quotient: height over width of the slope triangle from P1 to P2.
// First an easy task, P1(1 | −2) and P2(4 | 4) (as the flashcard „Anstieg“): width 3, height 6 (minus minus is
// plus), m = 6/3 = 2. Then one on the level of the grade, P1(−3 | 5) and P2(1 | 2), in the same steps: width 4
// (minus minus again), height −3 (the line falls), m = −3/4 stays a fraction (4 to the right, 3 down). Points as the
// language writes them (label "point").
// Colors (coordinate-plane.js): m, the slope triangle, its width and height orange; P1 and its numbers (x1, y1) blue,
// P2 and its numbers (x2, y2) green: which number comes from which point. The box of the end shows no colors.
// level: the unit is big (40), so the numbers of the axes (−3 −2 −1) and the width of the triangle stand apart.
// Every scene in the layout of the solution stage (planeStep): the plane is the picture of the step, the rows stand
// beside it (PC) or below it (phone). One layout sheet per task and stage.
const MARGIN = { easy: [0.8, 0.8, 0.4, 1.2], level: [0.9, 0.8, 0.9, 0.8] };   // easy: x from 0 on
const SHEETS = {
  pc: {
    easy: { plane: { x: [0, 5], y: [-3, 5], unit: 28, center: [0, 0] }, margin: MARGIN.easy, beside: true },
    level: { plane: { x: [-3, 2], y: [0, 6], unit: 40, center: [0, 0] }, margin: MARGIN.level, beside: true }
  },
  phone: {
    easy: { plane: { x: [0, 5], y: [-3, 5], unit: 26, center: [0, 0] }, margin: MARGIN.easy, beside: false },
    level: { plane: { x: [-3, 2], y: [0, 6], unit: 40, center: [0, 0] }, margin: MARGIN.level, beside: false }
  }
};

// right: the name of P2 right of it (away from the y-axis)
const EASY = { p1: [1, -2], p2: [4, 4], right: false };
const LEVEL = { p1: [-3, 5], p2: [1, 2], right: true };

function scenes(M) {
  const both = (D, task) => [["blue", "P_1", ...task.p1], ["green", "P_2", ...task.p2]]
    .map(([tone, name, x, y]) => `\\st{${tone}}{${coordTex(name + pointText(D, x, y))}}`).join(",\\;\\; ");
  const one = "\\st{blue}", two = "\\st{green}";
  const quotient = `\\st{orange}{m} = \\dfrac{${two}{y_2} - ${one}{y_1}}{${two}{x_2} - ${one}{x_1}}`;
  // the points with their names (P1 below it, P2 above it), the slope triangle from P1 to P2 (with or without
  // its width and height)
  const points = (plane, task) => {
    plane.point(...task.p1, { tone: "blue" });
    plane.label(...task.p1, "P_1", { tone: "blue", dy: -0.6 });
    plane.point(...task.p2, { tone: "green" });
    plane.label(...task.p2, "P_2", { tone: "green", anchor: task.right ? "start" : "end", dx: task.right ? 0.3 : -0.3, dy: 0.4 });
  };
  const triangle = (plane, task, { labels = true, ms = 0 } = {}) => {
    const [[x1, y1], [x2, y2]] = [task.p1, task.p2];
    const m = (y2 - y1) / (x2 - x1);
    return plane.triangle(x1, m, y1 - m * x1,
      { run: x2 - x1, labels: labels ? { run: String(x2 - x1), rise: String(y2 - y1) } : {}, ms });
  };
  // the rows of the width and the height: both times P2 minus P1 (x, y: the numbers of P2, then of P1)
  // a negative number of P1 in brackets: minus minus
  const minus = value => (value < 0 ? `(${value})` : value);
  const sides = ([x2, x1], [y2, y1]) => [
    [`${two}{x_2} - ${one}{x_1}`, "=", `${two}{${x2}} - ${one}{${minus(x1)}}`], [`= \\st{orange}{${x2 - x1}}`],
    [`${two}{y_2} - ${one}{y_1}`, "=", `${two}{${y2}} - ${one}{${minus(y1)}}`], [`= \\st{orange}{${y2 - y1}}`]
  ];

  return [
    {
      // overview: the slope is height over width of the slope triangle from P1 to P2
      run: async function (D) {
        const plane = planeStep(D, M.easy, { top: [both(D, EASY)], result: [quotient] });
        points(plane, EASY);
        await D.wait(300);
        await triangle(plane, EASY, { labels: false, ms: 2000 });
      }
    },
    {
      // width and height, both times P2 minus P1
      run: async function (D) {
        const plane = planeStep(D, M.easy, { top: [both(D, EASY)], lines: sides([4, 1], [4, -2]) });
        points(plane, EASY);
        await D.wait(300);
        await triangle(plane, EASY, { ms: 1600 });
      }
    },
    {
      // the difference quotient: height over width
      run: async function (D) {
        const plane = planeStep(D, M.easy, {
          top: [quotient],
          lines: [["\\st{orange}{m}", "=", "\\dfrac{\\st{orange}{6}}{\\st{orange}{3}}"], ["= \\st{orange}{2}"]],
          final: ["m = 2"]
        }, { grey: true });
        points(plane, EASY);
        triangle(plane, EASY);
        D.cheer();
      }
    },
    {
      // the task on the level of the grade: width and height, both times P2 minus P1
      run: async function (D) {
        const plane = planeStep(D, M.level, { top: [both(D, LEVEL)], lines: sides([1, -3], [2, 5]) });
        points(plane, LEVEL);
        await D.wait(300);
        await triangle(plane, LEVEL, { ms: 1600 });
      }
    },
    {
      // the difference quotient: −3/4 stays a fraction, the minus in front of it
      run: async function (D) {
        const plane = planeStep(D, M.level, {
          top: [quotient],
          lines: [["\\st{orange}{m}", "=", "\\dfrac{\\st{orange}{-3}}{\\st{orange}{4}}"], ["= \\st{orange}{-\\dfrac{3}{4}}"]],
          final: ["m = -\\dfrac{3}{4}"]
        }, { grey: true });
        points(plane, LEVEL);
        triangle(plane, LEVEL);
        D.cheer();
      }
    }
  ];
}

export default planeExplanation(scenes, SHEETS);
