// Yapıların yerden "büyüyerek" çıkması için zaman yardımcıları (saf fonksiyonlar)
const clamp = (x: number) => Math.min(1, Math.max(0, x));
export const BUYUME_SURE = 20;

/** 0→1, hafif yaylı (en fazla ~1.08). baslangic + gecikme karesinde başlar, 20 karede oturur. */
export function buyu(frame: number, baslangic: number, gecikme = 0): number {
  const t = clamp((frame - baslangic - gecikme) / BUYUME_SURE);
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  // easeOutBack, overshoot sınırlı
  const c = 1.2;
  const u = t - 1;
  return 1 + (c + 1) * u * u * u + c * u * u;
}

/** 1→0, bitis karesinden önceki 20 karede söner (yapı kaldırılırken). */
export function sonum(frame: number, bitis: number): number {
  return clamp((bitis - frame) / BUYUME_SURE);
}
