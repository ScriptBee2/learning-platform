import { coordTex, planeExplanation, planeStep, pointText } from "./coordinate-plane.js";
import { sceneLines } from "./katex-lines.js";
// Intersection of two lines with one task, f(x) = 2x − 4 and g(x) = −x + 5 (as the flashcard „Schnittpunkt“): at S
// both lines have the same y, so the terms are set equal; then solved for x with the scheme of the zero (all x to
// the left, the number without x to the other side, divide by the number in front of x), y worked out with f and
// checked with g: S(3 | 2), written as the language writes points (label "point").
// Colors: f blue, g orange, the point S and its coordinates green, the piece that has to go red, what is done on
// both sides yellow.
// Steps of rearranging: on top only the task (the piece that has to go red); the first row is the task again with
// the step after the bar („| + 4“, yellow); below it the result, worked out directly (the changed parts yellow); a
// part of the task is worked out on its own row only where needed. The step is never written into both sides.
// The overview shows only what is given (the two equations, rows only: in a picture S could be read off before it is
// worked out); the last step, where S comes out, in the layout of the solution stage with the plane as its picture
// (planeStep, beside it on the PC, below it on the phone); the steps of rearranging are rows only (sceneLines).
const PLANE = { x: [0, 5], y: [-4, 5], center: [0, 0] };
const MARGIN = [0.9, 0.9, 0.9, 1.3];   // x from 0 on: the numbers of the y-axis outside the grid
const SHEETS = {
  pc: { point: { plane: { ...PLANE, unit: 26 }, margin: MARGIN, beside: true } },
  phone: { point: { plane: { ...PLANE, unit: 24 }, margin: MARGIN, beside: false } }
};

const S = [3, 2];

function scenes(M) {
  // the name of g beside the line at x = 1 (at its upper end it would sit on the numbers of the y-axis)
  const both = (plane, ms = 0) => Promise.all([
    plane.line(2, -4, { name: "f", ms }),
    plane.line(-1, 5, { tone: "orange", ms }),
    plane.label(1, 4, "g", { tone: "orange", anchor: "start", dx: 0.3, dy: 0.35 })
  ]);
  const point = (plane, ms = 0) => Promise.all([
    plane.point(...S, { tone: "green", ms }),
    plane.label(...S, "S", { tone: "green", anchor: "start", dx: 0.35, dy: 0.15 })
  ]);

  return [
    {
      // overview: two different slopes, so the lines cross in a point S; only what is given
      run: async function (D) {
        sceneLines(D, {
          top: ["\\st{blue}{f}(x) = 2x - 4,\\;\\; \\st{orange}{g}(x) = -x + 5"],
          lines: [["\\st{blue}{m_f}", "=", "\\st{blue}{2}"], ["\\st{orange}{m_g}", "=", "\\st{orange}{-1}"]],
          result: [coordTex("S" + pointText(D, "x", "y"))]
        });
      }
    },
    {
      // set equal: at S, f(x) and g(x) are the same y
      run: async function (D) {
        sceneLines(D, {
          top: ["\\st{blue}{f(x) = 2x - 4},\\;\\; \\st{orange}{g(x) = -x + 5}"],
          lines: [["\\st{blue}{f(x)}", "=", "\\st{orange}{g(x)}"]],
          result: ["\\st{blue}{2x - 4} = \\st{orange}{-x + 5}"]
        }, { grey: true });
      }
    },
    {
      // all x to the left (2x is there already): + x on both sides; first −x + x = 0 on the right, then 2x + x = 3x
      run: async function (D) {
        sceneLines(D, {
          top: ["2x - 4 = \\st{red}{-x} + 5"],
          lines: [
            ["2x - 4", "=", "\\st{red}{-x} + 5 \\quad \\mid \\st{yellow}{+ x}"]
          ],
          result: ["\\st{yellow}{3x} - 4 = \\st{yellow}{5}"]
        }, { grey: true });
      }
    },
    {
      // the number without x to the other side: + 4 on both sides
      run: async function (D) {
        sceneLines(D, {
          top: ["3x \\st{red}{- 4} = 5"],
          lines: [["3x \\st{red}{- 4}", "=", "5 \\quad \\mid \\st{yellow}{+ 4}"]],
          result: ["3x = \\st{yellow}{9}"]
        }, { grey: true });
      }
    },
    {
      // divide by the number in front of x: divided by 3 on both sides; x = 3 is the x of S
      run: async function (D) {
        sceneLines(D, {
          top: ["\\st{red}{3}x = 9"],
          lines: [["\\st{red}{3}x", "=", "9 \\quad \\mid \\st{yellow}{: 3}"]],
          result: ["\\st{green}{x} = \\st{green}{3}"]
        }, { grey: true });
      }
    },
    {
      // y: put x = 3 into f, check with g; S(3 | 2)
      run: async function (D) {
        const plane = planeStep(D, M.point, {
          top: ["\\st{green}{x = 3}"],
          lines: [
            ["\\st{blue}{f}(\\st{green}{3})", "=", "2 · \\st{green}{3} - 4"],
            ["= \\st{green}{2}"],
            ["\\st{orange}{g}(\\st{green}{3})", "=", "-\\st{green}{3} + 5"],
            ["= \\st{green}{2} ✓"]
          ],
          final: [coordTex("S" + pointText(D, 3, 2))]
        }, { grey: true });
        both(plane);
        await D.wait(300);
        await point(plane, 500);
        D.cheer();
      }
    }
  ];
}

export default planeExplanation(scenes, SHEETS);
