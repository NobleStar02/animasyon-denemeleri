const clamp = (x: number) => Math.min(1, Math.max(0, x));
const yumusat = (t: number) => (1 - Math.cos(Math.PI * clamp(t))) / 2;

/** Dönem yazı panelinin opaklığı: 40 karede açılır, dönem sonunda 50 karede kapanır. */
export function arayuzOpaklik(no: number, frame: number): number {
  const s = 180 + (no - 1) * 480;
  return yumusat((frame - s) / 40) * (1 - yumusat((frame - (s + 420)) / 50));
}
