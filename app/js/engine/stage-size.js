// The whole drawing area of the explanation stage (design/player.md), in viewBox units: PC landscape, phone portrait.
// Without DOM, so the tools (tools/stage-crop.js) read the same values as the page.
export const STAGE_SIZE = {
  pc: { width: 600, height: 340 },
  phone: { width: 260, height: 270 },
};
export const viewBoxOf = ({ width, height }) => `0 0 ${width} ${height}`;
