import { continueRender, delayRender, staticFile } from "remotion";

// Yazı tipleri public/fonts içinden yüklenir (render tarayıcısı internete çıkamaz)
export const BASLIK_FONT = "Playfair Display";
export const METIN_FONT = "Inter";

const dosyalar = [
  { aile: BASLIK_FONT, dosya: "playfair-display-latin-700-normal", agirlik: "700" },
  { aile: BASLIK_FONT, dosya: "playfair-display-latin-ext-700-normal", agirlik: "700" },
  { aile: METIN_FONT, dosya: "inter-latin-400-normal", agirlik: "400" },
  { aile: METIN_FONT, dosya: "inter-latin-ext-400-normal", agirlik: "400" },
  { aile: METIN_FONT, dosya: "inter-latin-600-normal", agirlik: "600" },
  { aile: METIN_FONT, dosya: "inter-latin-ext-600-normal", agirlik: "600" },
];

const bekle = delayRender("Yazı tipleri yükleniyor");
Promise.all(
  dosyalar.map(({ aile, dosya, agirlik }) =>
    new FontFace(aile, `url(${staticFile(`fonts/${dosya}.woff2`)}) format("woff2")`, { weight: agirlik })
      .load()
      .then((f) => document.fonts.add(f))
  )
)
  .then(() => continueRender(bekle))
  .catch((e) => {
    console.error(e);
    continueRender(bekle);
  });
