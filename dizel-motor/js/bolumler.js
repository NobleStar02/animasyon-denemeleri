// Görev 7'de doldurulacak: bölümlerin metinleri, kamera ayarları ve etkileşimleri.
// Şimdilik iskeletin çalışması için en basit hâli.
const bos = { gir() {}, cik() {}, guncelle() {} };
const tum = ["arac", "motor", "yakit", "turbo", "aktarma"];

export const BOLUMLER = [
  { no: 0, ad: "Giriş", baslik: "Dizel Motor Nasıl Çalışır", metin: "Bu sayfada dizel bir aracın motorunu parça parça keşfedeceksin.", dene: "", kamera: { mod: "3d", hedef: [0, 0.9, 0], uzaklik: 8 }, gorunur: tum, vurgu: [], kontroller: [], ...bos },
  { no: 1, ad: "Montaj", baslik: "Montaj", metin: "Hazırlanıyor.", dene: "", kamera: { mod: "izometrik", hedef: [0, 0.9, 0], uzaklik: 8 }, gorunur: tum, vurgu: [], kontroller: [], ...bos },
  { no: 2, ad: "Yakıt", baslik: "Yakıtın yolu", metin: "Hazırlanıyor.", dene: "", kamera: { mod: "3d", hedef: [0.6, 0.6, 0], uzaklik: 6 }, gorunur: tum, vurgu: [], kontroller: [], ...bos },
  { no: 3, ad: "4 Zaman", baslik: "Dört zaman", metin: "Hazırlanıyor.", dene: "", kamera: { mod: "3d", hedef: [0, 1.2, 5], uzaklik: 3.2 }, gorunur: ["kesit"], vurgu: [], kontroller: [], ...bos },
  { no: 4, ad: "4 Silindir", baslik: "Dört silindir", metin: "Hazırlanıyor.", dene: "", kamera: { mod: "3d", hedef: [1.62, 0.8, 0], uzaklik: 2.6 }, gorunur: tum, vurgu: [], kontroller: [], ...bos },
  { no: 5, ad: "Turbo", baslik: "Turbo", metin: "Hazırlanıyor.", dene: "", kamera: { mod: "3d", hedef: [1.3, 0.8, 0], uzaklik: 2.8 }, gorunur: tum, vurgu: [], kontroller: [], ...bos },
  { no: 6, ad: "Tekerlek", baslik: "Güç tekerleğe", metin: "Hazırlanıyor.", dene: "", kamera: { mod: "izometrik", hedef: [0, 0.6, 0], uzaklik: 9 }, gorunur: tum, vurgu: [], kontroller: [], ...bos },
];
