import { fontFamily } from "./font";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const RENKLER = ["#ff5e8a", "#ffb547", "#5ee6c8", "#6c8bff", "#c77dff"];

type Props = { baslik: string; altBaslik: string };

// Ana video: sahneleri zaman çizelgesine (kare numarasına) göre dizer
export const Intro: React.FC<Props> = ({ baslik, altBaslik }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // Son 20 karede her şey hafifçe büyüyüp kararır (çıkış)
  const cikis = interpolate(frame, [durationInFrames - 20, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ fontFamily, backgroundColor: "#0b0d1f" }}>
      <ArkaPlan />
      <AbsoluteFill style={{ opacity: cikis, transform: `scale(${2 - cikis})` }}>
        <Patlama />
        <Sequence from={20} layout="none">
          <Baslik metin={baslik} />
        </Sequence>
        <Sequence from={95} layout="none">
          <AltBaslik metin={altBaslik} />
        </Sequence>
        <Sequence from={160} layout="none">
          <Etiketler />
        </Sequence>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Yavaşça dönen renkli degrade arka plan
const ArkaPlan: React.FC = () => {
  const frame = useCurrentFrame();
  const aci = frame * 0.6;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at ${50 + Math.sin(frame / 40) * 20}% ${
          50 + Math.cos(frame / 50) * 20
        }%, #2a1f5c 0%, #0b0d1f 60%)`,
      }}
    >
      <AbsoluteFill
        style={{
          background: `conic-gradient(from ${aci}deg at 50% 50%, #ff5e8a22, #6c8bff22, #5ee6c822, #ff5e8a22)`,
        }}
      />
    </AbsoluteFill>
  );
};

// Ortadan dışarı fırlayan renkli daireler
const Patlama: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const adet = 24;
  return (
    <AbsoluteFill>
      {Array.from({ length: adet }).map((_, i) => {
        const gecikme = (i % 6) * 2;
        const ilerleme = spring({ frame: frame - gecikme, fps, config: { damping: 14, mass: 0.8 } });
        const aci = (i / adet) * Math.PI * 2;
        const mesafe = 380 + (i % 3) * 170;
        const salinim = Math.sin((frame + i * 10) / 25) * 18;
        const x = Math.cos(aci) * (mesafe + salinim) * ilerleme;
        const y = Math.sin(aci) * (mesafe + salinim) * ilerleme * 0.6;
        const boy = 26 + (i % 4) * 18;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: boy,
              height: boy,
              marginLeft: -boy / 2,
              marginTop: -boy / 2,
              borderRadius: i % 5 === 0 ? 8 : "50%",
              backgroundColor: RENKLER[i % RENKLER.length],
              transform: `translate(${x}px, ${y}px) rotate(${frame * 2 + i * 15}deg) scale(${ilerleme})`,
              boxShadow: `0 0 40px ${RENKLER[i % RENKLER.length]}88`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// Harf harf yaylanarak düşen başlık
const Baslik: React.FC<{ metin: string }> = ({ metin }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", top: -60 }}>
      <div style={{ display: "flex", whiteSpace: "pre" }}>
        {metin.split("").map((harf, i) => {
          const s = spring({ frame: frame - i * 2.5, fps, config: { damping: 10, stiffness: 120 } });
          const y = interpolate(s, [0, 1], [-260, 0]);
          const don = interpolate(s, [0, 1], [-40, 0]);
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                fontSize: 128,
                fontWeight: 800,
                color: "white",
                opacity: s,
                transform: `translateY(${y}px) rotate(${don}deg)`,
                textShadow: `0 8px 0 ${RENKLER[i % RENKLER.length]}`,
              }}
            >
              {harf}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// Alttan kayan alt başlık ve uzayan çizgi
const AltBaslik: React.FC<{ metin: string }> = ({ metin }) => {
  const frame = useCurrentFrame();
  const giris = interpolate(frame, [0, 25], [0, 1], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const cizgi = interpolate(frame, [10, 45], [0, 520], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", top: 110 }}>
      <div
        style={{
          fontSize: 56,
          fontWeight: 400,
          color: "#d9dcff",
          opacity: giris,
          transform: `translateY(${(1 - giris) * 50}px)`,
        }}
      >
        {metin}
      </div>
      <div
        style={{
          marginTop: 24,
          width: cizgi,
          height: 8,
          borderRadius: 4,
          background: `linear-gradient(90deg, ${RENKLER.join(", ")})`,
        }}
      />
    </AbsoluteFill>
  );
};

// Sırayla beliren üç etiket
const Etiketler: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const etiketler = ["three.js", "Remotion", "Claude Code"];
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 140 }}>
      <div style={{ display: "flex", gap: 36 }}>
        {etiketler.map((e, i) => {
          const s = spring({ frame: frame - i * 8, fps, config: { damping: 12 } });
          return (
            <div
              key={e}
              style={{
                padding: "18px 40px",
                borderRadius: 999,
                fontSize: 40,
                fontWeight: 800,
                color: "#0b0d1f",
                backgroundColor: RENKLER[(i * 2) % RENKLER.length],
                transform: `scale(${s}) translateY(${(1 - s) * 80}px)`,
              }}
            >
              {e}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
