import { AbsoluteFill, Audio, getStaticFiles, interpolate, staticFile, useCurrentFrame } from "remotion";
import "./font";
import { Giris } from "./arayuz/Giris";
import { Yazilar } from "./arayuz/Yazilar";
import { ZamanCizgisi } from "./arayuz/ZamanCizgisi";
import { Donem1 } from "./modeller/donem1";
import { Donem2 } from "./modeller/donem2";
import { Donem3 } from "./modeller/donem3";
import { Donem4 } from "./modeller/donem4";
import { Donem5 } from "./modeller/donem5";
import { Donem6 } from "./modeller/donem6";
import { Donem7 } from "./modeller/donem7";
import { Donem8 } from "./modeller/donem8";
import { Donem9 } from "./modeller/donem9";
import { Kapanis } from "./modeller/kapanis";
import { IzometrikSahne } from "./sahne/IzometrikSahne";
import { TOPLAM, donemBaslangic } from "./veri/zaman";

// Gökyüzü: eski dönemlerde sıcak parşömen tonu, günümüze doğru berrak mavi
const GOK = [
  ["#f6e7c8", "#e9c99a"],
  ["#dcebf2", "#a9cde0"],
  ["#cfe6f7", "#7fb6e0"],
];

export const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [donemBaslangic(1), donemBaslangic(5), donemBaslangic(9)], [0, 1, 2], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const i = Math.min(1, Math.floor(t));
  const k = t - i;
  const karis = (a: string, b: string) => `color-mix(in srgb, ${a} ${Math.round((1 - k) * 100)}%, ${b})`;
  const ust = karis(GOK[i][0], GOK[i + 1][0]);
  const alt = karis(GOK[i][1], GOK[i + 1][1]);
  const kararma = interpolate(frame, [0, 12, TOPLAM - 25, TOPLAM - 1], [1, 0, 0, 1]);
  const muzikVar = getStaticFiles().some((f) => f.name === "muzik.wav");
  return (
    <AbsoluteFill style={{ background: `linear-gradient(to bottom, ${ust}, ${alt})` }}>
      <IzometrikSahne>
        <Donem1 />
        <Donem2 />
        <Donem3 />
        <Donem4 />
        <Donem5 />
        <Donem6 />
        <Donem7 />
        <Donem8 />
        <Donem9 />
        <Kapanis />
      </IzometrikSahne>
      <Yazilar />
      <ZamanCizgisi />
      <Giris />
      <AbsoluteFill style={{ backgroundColor: "black", opacity: kararma }} />
      {muzikVar && <Audio src={staticFile("muzik.wav")} />}
    </AbsoluteFill>
  );
};
