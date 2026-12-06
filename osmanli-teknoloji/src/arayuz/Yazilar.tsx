import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BASLIK_FONT, METIN_FONT } from "../font";
import { DONEMLER } from "../veri/donemler";
import { aktifDonem } from "../veri/zaman";
import { arayuzOpaklik } from "./opaklik";

export { arayuzOpaklik } from "./opaklik";

export const Yazilar: React.FC = () => {
  const frame = useCurrentFrame();
  const no = aktifDonem(frame);
  if (no < 1 || no > 9) return null;
  const d = DONEMLER[no - 1];
  const o = arayuzOpaklik(no, frame);
  if (o <= 0.001) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: 80,
          top: 70,
          maxWidth: 640,
          padding: "30px 38px 34px",
          background: "rgba(20,16,12,.62)",
          backdropFilter: "blur(10px)",
          borderRadius: 18,
          boxShadow: "0 12px 40px rgba(0,0,0,.28)",
          opacity: o,
          transform: `translateX(${(o - 1) * 70}px)`,
        }}
      >
        <div style={{ fontFamily: BASLIK_FONT, fontWeight: 700, fontSize: 104, lineHeight: 1.05, color: "#f2c66d" }}>{d.yil}</div>
        <div style={{ fontFamily: METIN_FONT, fontWeight: 600, fontSize: 42, color: "#fff", margin: "10px 0 14px" }}>{d.baslik}</div>
        <div style={{ fontFamily: METIN_FONT, fontWeight: 400, fontSize: 28, lineHeight: 1.45, color: "#f3eee6" }}>{d.metin}</div>
      </div>
    </AbsoluteFill>
  );
};
