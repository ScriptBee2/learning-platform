import { showTips } from "../core/mascot.js";

export function mount(_slot, data, ctx) {
  showTips(data.tips, ctx.profile.maskottchen, ctx.t);
  return { close() {} };
}
