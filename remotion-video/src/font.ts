import { continueRender, delayRender, staticFile } from "remotion";

// Outfit yazı tipini projenin public/ klasöründen yükler (internet gerekmez)
export const fontFamily = "Outfit";

const dosyalar = [
  { dosya: "outfit-latin-400-normal.woff2", agirlik: "400" },
  { dosya: "outfit-latin-800-normal.woff2", agirlik: "800" },
  { dosya: "outfit-latin-ext-400-normal.woff2", agirlik: "400" },
  { dosya: "outfit-latin-ext-800-normal.woff2", agirlik: "800" },
];

const bekle = delayRender("Outfit yazı tipi yükleniyor");
Promise.all(
  dosyalar.map(({ dosya, agirlik }) => {
    const f = new FontFace(fontFamily, `url(${staticFile(dosya)}) format("woff2")`, { weight: agirlik });
    return f.load().then((y) => document.fonts.add(y));
  })
)
  .then(() => continueRender(bekle))
  .catch((err) => {
    console.error(err);
    continueRender(bekle);
  });
