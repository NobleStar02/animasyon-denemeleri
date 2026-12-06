import { useCurrentFrame, random } from "remotion";
import { donemBaslangic } from "../veri/zaman";

const N = 90;
const PARCACIKLAR = Array.from({ length: N }, (_, i) => ({
  x: (random(`kx${i}`) - 0.5) * 26,
  z: (random(`kz${i}`) - 0.5) * 26,
  y0: random(`ky${i}`) * 14,
  hiz: 0.012 + random(`kh${i}`) * 0.02,
  boy: 0.08 + random(`kb${i}`) * 0.12,
  faz: random(`kf${i}`) * 6.28,
}));

export const Kapanis: React.FC = () => {
  const f = useCurrentFrame();
  const t = f - donemBaslangic(10);
  const giris = Math.min(1, Math.max(0, t / 60));
  if (giris <= 0) return null;
  return (
    <group>
      {PARCACIKLAR.map((p, i) => {
        const y = 0.5 + ((p.y0 + Math.max(0, t) * p.hiz * 2) % 14);
        const sol = Math.sin(y * 0.5 + p.faz);
        const olcek = p.boy * giris * Math.min(1, y / 2) * Math.min(1, (14 - y) / 3) * (1 + 0.3 * sol);
        return (
          <mesh key={i} position={[p.x + Math.sin(t * 0.02 + p.faz) * 0.3, y, p.z]} scale={olcek}>
            <octahedronGeometry args={[1, 0]} />
            <meshBasicMaterial color={i % 3 ? "#ffd86b" : "#fff1b8"} />
          </mesh>
        );
      })}
    </group>
  );
};
