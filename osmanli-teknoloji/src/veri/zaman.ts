// Videonun zaman çizelgesi: hangi karede hangi dönem, kamera nereye bakar.
export const FPS = 30;
export const GIRIS = 180;
export const DONEM_SURE = 480;
export const KAPANIS = 240;
export const TOPLAM = GIRIS + 9 * DONEM_SURE + KAPANIS; // 4740

type V3 = [number, number, number];

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const yumusat = (t: number) => (1 - Math.cos(Math.PI * clamp(t))) / 2;

/** N. dönemin (1..9) ilk karesi. 10 = kapanış başlangıcı. */
export function donemBaslangic(no: number): number {
  return GIRIS + (no - 1) * DONEM_SURE;
}

/** 0 = giriş, 1..9 = dönem, 10 = kapanış. */
export function aktifDonem(frame: number): number {
  if (frame < GIRIS) return 0;
  return Math.min(10, 1 + Math.floor((frame - GIRIS) / DONEM_SURE));
}

/** N. dönemin içinde ne kadar ilerlendi (0–1). */
export function donemIlerleme(no: number, frame: number): number {
  return clamp((frame - donemBaslangic(no)) / DONEM_SURE);
}

// Her dönemde kameranın odaklandığı nokta ve yakınlık (zoom)
const ODAK: { hedef: V3; zoom: number }[] = [
  { hedef: [0, 0, 0], zoom: 34 }, // giriş: tüm ada
  { hedef: [-8, 0, 6], zoom: 62 },
  { hedef: [-8, 0, -9], zoom: 60 },
  { hedef: [1, 0, -9], zoom: 62 },
  { hedef: [0, 0, 2.5], zoom: 66 },
  { hedef: [-3, 0, 4], zoom: 44 },
  { hedef: [2, 1, -3], zoom: 52 },
  { hedef: [11, 0, -6], zoom: 56 },
  { hedef: [9, 0, 6], zoom: 54 },
  { hedef: [2, 1, 4], zoom: 48 },
  { hedef: [0, 0, 0], zoom: 33 }, // kapanış: tüm ada
];
const GECIS = 120; // iki odak arası geçiş (kare), sınırın 60 kare öncesinden başlar

/** Kamera: bakılan nokta, ortografik zoom ve ada etrafında dönüş açısı (radyan). */
export function kamera(frame: number): { hedef: V3; zoom: number; aci: number } {
  let hedef: V3 = [...ODAK[0].hedef];
  let zoom = ODAK[0].zoom;
  for (let no = 1; no <= 10; no++) {
    const t = yumusat((frame - (donemBaslangic(no) - GECIS / 2)) / GECIS);
    if (t <= 0) break;
    const s = ODAK[no];
    hedef = hedef.map((v, i) => v + (s.hedef[i] - v) * t) as V3;
    zoom += (s.zoom - zoom) * t;
  }
  // girişte hafif yaklaşma, sürekli yavaş salınım, kapanışta yarım tur
  zoom *= 0.92 + 0.08 * yumusat(frame / GIRIS);
  const kapanis = yumusat((frame - donemBaslangic(10)) / KAPANIS);
  const aci = 0.18 * Math.sin(frame / 380) + kapanis * Math.PI * 0.5;
  return { hedef, zoom, aci };
}
