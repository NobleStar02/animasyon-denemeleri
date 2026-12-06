// Dizel motorun saf hesapları: piston konumu, zaman evresi, ateşleme sırası, hız.
// Dört zamanlı motorda bir çevrim krankın 2 turudur (720°).
export const ATESLEME_SIRASI = [1, 3, 4, 2];
// Silindirin ateşleme ÜÖN'sine geldiği krank açısı (her 180°'de bir ateşleme)
export const FAZ = { 1: 0, 3: 180, 4: 360, 2: 540 };
export const DEVIR_MIN = 800;
export const DEVIR_MAX = 4500;

const sar = (a) => ((a % 720) + 720) % 720;

/** Pistonun ÜÖN'den aşağı uzaklığı (m). aci = silindirin kendi çevrim açısı. */
export function pistonKonumu(aci, strok = 0.08, biyel = 0.135) {
  const r = strok / 2;
  const t = (aci * Math.PI) / 180;
  const s = r * Math.sin(t);
  const x = r * (1 - Math.cos(t)) + biyel - Math.sqrt(biyel * biyel - s * s);
  return Math.min(strok, Math.max(0, x));
}

/** Silindirin çevrim içindeki açısı (0–720), faz 0 = ateşleme. */
export function cevrimAcisi(silindir, krankAci) {
  return sar(krankAci - FAZ[silindir]);
}

const EVRELER = ["is", "egzoz", "emme", "sikistirma"];

/** 'is' (yanma/iş) | 'egzoz' | 'emme' | 'sikistirma' */
export function evre(silindir, krankAci) {
  return EVRELER[Math.floor(cevrimAcisi(silindir, krankAci) / 180) % 4];
}

/** Bulunulan zamanın içinde ne kadar ilerlendi (0–1). */
export function evreIlerleme(silindir, krankAci) {
  return (cevrimAcisi(silindir, krankAci) % 180) / 180;
}

/** 4 silindir, 4 zaman: krank turu başına 2 ateşleme → ateşleme/sn. */
export function atesHizi(devir) {
  return (devir / 60) * 2;
}

/** Devri 800–4500 d/d aralığına sınırlar. */
export function sinirla(devir) {
  if (!Number.isFinite(devir)) return DEVIR_MIN;
  return Math.min(DEVIR_MAX, Math.max(DEVIR_MIN, devir));
}

/** dt saniyede krankın döndüğü açı (derece). hiz: 0 = dur, 1 = gerçek hız. */
export function aciAdimi(devir, dt, hiz = 1) {
  return (devir / 60) * 360 * dt * hiz;
}
