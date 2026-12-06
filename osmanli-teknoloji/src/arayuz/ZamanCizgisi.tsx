import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { METIN_FONT } from "../font";
import { DONEMLER } from "../veri/donemler";
import { aktifDonem, donemBaslangic } from "../veri/zaman";

const ALTIN = "#f2c66d";

export const ZamanCizgisi: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [150, 190, 4530, 4560], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  if (o <= 0) return null;
  const aktif = aktifDonem(frame);
  // Sürekli ilerleme: nokta i (0..8) konumu i/8; dönem n -> n-1'den n'e doğru
  const yer = interpolate(frame, [donemBaslangic(1), donemBaslangic(10)], [0, 8], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const yuzde = (yer / 8) * 100;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: o }}>
      <div
        style={{
          position: "absolute",
          left: 120,
          right: 120,
          bottom: 54,
          height: 86,
          borderRadius: 43,
          background: "rgba(20,16,12,.55)",
          backdropFilter: "blur(8px)",
          boxShadow: "0 8px 28px rgba(0,0,0,.22)",
        }}
      >
        <div style={{ position: "absolute", left: 60, right: 60, top: 0, bottom: 0 }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 30, height: 4, borderRadius: 2, background: "rgba(255,255,255,.28)" }} />
          <div style={{ position: "absolute", left: 0, width: `${yuzde}%`, top: 30, height: 4, borderRadius: 2, background: ALTIN }} />
          {DONEMLER.map((d, i) => {
            const gecti = yer >= i - 0.001;
            const buAktif = aktif === d.no;
            const boy = buAktif ? 26 : 16;
            return (
              <div key={d.no} style={{ position: "absolute", left: `${(i / 8) * 100}%`, top: 32 }}>
                <div
                  style={{
                    position: "absolute",
                    width: boy,
                    height: boy,
                    left: -boy / 2,
                    top: -boy / 2,
                    borderRadius: "50%",
                    background: gecti ? ALTIN : "rgba(60,48,36,.9)",
                    border: `2px solid ${gecti ? "#fff4d6" : "rgba(255,255,255,.55)"}`,
                    boxShadow: buAktif ? "0 0 18px 6px rgba(242,198,109,.65)" : "none",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    top: 22,
                    left: -70,
                    width: 140, whiteSpace: "nowrap",
                    textAlign: "center",
                    fontFamily: METIN_FONT,
                    fontWeight: 600,
                    fontSize: 20,
                    color: buAktif ? ALTIN : "rgba(255,255,255,.8)",
                  }}
                >
                  {d.yil}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
