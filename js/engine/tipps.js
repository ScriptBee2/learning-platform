export function mount(_slot, data, ctx) {
  ctx.mascot.showTips(data.tips);
  return { close() {} };
}
