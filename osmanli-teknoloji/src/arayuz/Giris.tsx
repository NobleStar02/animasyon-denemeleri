import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { BASLIK_FONT, METIN_FONT } from "../font";

const kelepce = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const Giris: React.FC = () => {
  const frame = useCurrentFrame();
  const gi = interpolate(frame, [0, 45], [0, 1], kelepce);
  const go = interpolate(frame, [140, 175], [1, 0], kelepce);
  const girisO = Math.min(gi, go);
  const olcek = interpolate(frame, [0, 60], [0.94, 1], kelepce);
  const altO = interpolate(frame, [25, 70], [0, 1], kelepce) * go;
  const kapO = interpolate(frame, [4520, 4580], [0, 1], kelepce);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", alignItems: "center", justifyContent: "center" }}>
      {frame < 180 && (
        <div
          style={{
            position: "absolute",
            top: 90,
            textAlign: "center",
            opacity: girisO,
            transform: `scale(${olcek})`,
            padding: "30px 64px 34px",
            borderRadius: 28,
            background: "rgba(252,244,226,.86)",
            boxShadow: "0 18px 50px rgba(80,50,20,.18)",
          }}
        >
          <div
            style={{
              fontFamily: BASLIK_FONT,
              fontWeight: 700,
              fontSize: 96,
              color: "#2b2118",
              textShadow: "0 2px 18px rgba(255,248,230,.8)",
            }}
          >
            Osmanlı'dan Günümüze Teknoloji
          </div>
          <div
            style={{
              opacity: altO,
              marginTop: 24,
              fontFamily: METIN_FONT,
              fontWeight: 600,
              fontSize: 40,
              letterSpacing: "0.2em",
              color: "#7a5a2e",
              textShadow: "0 1px 10px rgba(255,248,230,.8)",
            }}
          >
            1299 – 2026
          </div>
        </div>
      )}
      {frame >= 4520 && (
        <div
          style={{
            opacity: kapO,
            fontFamily: BASLIK_FONT,
            fontWeight: 700,
            fontSize: 84,
            color: "#fff",
            textShadow: "0 4px 24px rgba(0,0,0,.6), 0 1px 4px rgba(0,0,0,.5)",
          }}
        >
          Geçmişten geleceğe…
        </div>
      )}
    </AbsoluteFill>
  );
};
