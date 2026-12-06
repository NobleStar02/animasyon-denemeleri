import { useCurrentFrame, random } from "remotion";
import { donemBaslangic } from "../veri/zaman";
import type { Kutu as KutuT } from "../veri/yerlesim";
import { YOL } from "../veri/yerlesim";
import { Buyuyen, Kutu, Silindir, Mat, RENK } from "../sahne/ortak";
import { buyu } from "../sahne/buyume";

const B = donemBaslangic(9);

const kule = (x: number, z: number, w: number, h: number, d: number, gecikme: number, ad: string) => ({
  ad,
  kutu: { min: [x - w / 2, 0, z - d / 2], max: [x + w / 2, h, z + d / 2] } as KutuT,
  baslangicGecikme: gecikme,
});

const KULELER = [
  kule(-1.0, 8.6, 1.2, 6.5, 1.2, 10, "gokdelen1"),
  kule(0.9, 7.2, 1.3, 8.5, 1.3, 40, "gokdelen2"),
  kule(2.4, 9.0, 1.1, 5.2, 1.1, 70, "gokdelen3"),
  kule(-0.6, 6.8, 0.9, 4.2, 0.9, 100, "gokdelen4"),
];

export const YERLESIM_9: { ad: string; kutu: KutuT; baslangicGecikme: number }[] = [
  ...KULELER,
  { ad: "firlatma", kutu: { min: [3.4, 0, 8.8], max: [4.2, 1.4, 9.6] }, baslangicGecikme: 290 },
  { ad: "tunel-agzi", kutu: { min: [6, 0, 11.5], max: [7.5, 2, 13.5] }, baslangicGecikme: 60 },
  { ad: "yol-araclari", kutu: { min: [5, 0, -14], max: [6, 0.6, 5.2] }, baslangicGecikme: 20 },
  { ad: "tren-yolu", kutu: { min: [-14, 0, 12], max: [6, 1, 13] }, baslangicGecikme: 20 },
];

const Gokdelen: React.FC<{ k: (typeof KULELER)[number] }> = ({ k }) => {
  const w = k.kutu.max[0] - k.kutu.min[0];
  const d = k.kutu.max[2] - k.kutu.min[2];
  const h = k.kutu.max[1];
  const x = (k.kutu.min[0] + k.kutu.max[0]) / 2;
  const z = (k.kutu.min[2] + k.kutu.max[2]) / 2;
  const kat = Math.floor(h / 0.7);
  return (
    <Buyuyen baslangic={B} gecikme={k.baslangicGecikme}>
      <Kutu konum={[x, 0, z]} boyut={[w, h, d]} renk={RENK.cam} parlak />
      {Array.from({ length: kat }, (_, i) => (
        <Kutu key={i} konum={[x, 0.6 + i * 0.7, z]} boyut={[w + 0.04, 0.06, d + 0.04]} renk={RENK.beyaz} parlak />
      ))}
      <Kutu konum={[x, h, z]} boyut={[w * 0.6, 0.25, d * 0.6]} renk={RENK.beyaz} parlak />
      <Silindir konum={[x, h + 0.25, z]} yaricap={0.03} boy={0.6} renk={RENK.demir} kenar={5} />
    </Buyuyen>
  );
};

const Araba: React.FC<{ renk: string }> = ({ renk }) => (
  <group>
    <mesh position={[0, 0.17, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.34, 0.14, 0.7]} />
      <Mat renk={renk} parlak />
    </mesh>
    <mesh position={[0, 0.3, -0.04]} castShadow>
      <boxGeometry args={[0.3, 0.13, 0.4]} />
      <Mat renk={RENK.cam} parlak />
    </mesh>
    {([-1, 1] as const).flatMap((sx) =>
      ([-1, 1] as const).map((sz) => (
        <mesh key={`${sx}${sz}`} position={[sx * 0.17, 0.08, sz * 0.22]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.08, 0.08, 0.05, 8]} />
          <Mat renk={RENK.demir} />
        </mesh>
      ))
    )}
  </group>
);

/** Arabaların z aralığı: köprü ayağına (z 5.5) girmeden döner. */
export const ARABA_Z: [number, number] = [-13.6, 4.8];

const Arabalar: React.FC = () => {
  const f = useCurrentFrame();
  const s = buyu(f, B, 20);
  if (s <= 0.01) return null;
  const t = Math.max(0, f - B - 20);
  const L = (ARABA_Z[1] - ARABA_Z[0]) / 0.98; // yol boyunca tek tur
  const arabalar = [
    { renk: RENK.beyaz, hiz: 0.11, faz: 0, serit: 5.72, yon: 1 },
    { renk: RENK.kirmizi, hiz: 0.09, faz: 14, serit: 5.28, yon: -1 },
    { renk: RENK.altin, hiz: 0.13, faz: 7, serit: 5.72, yon: 1 },
  ];
  return (
    <group scale={[1, s, 1]}>
      {arabalar.map((a, i) => {
        const p = (((t * a.hiz + a.faz) % L) + L) % L;
        const z = a.yon > 0 ? ARABA_Z[0] + p * 0.98 : ARABA_Z[1] - p * 0.98;
        return (
          <group key={i} position={[a.serit, 0, z]} rotation={[0, a.yon > 0 ? 0 : Math.PI, 0]}>
            <Araba renk={a.renk} />
          </group>
        );
      })}
    </group>
  );
};

const YolCizgi: React.FC = () => (
  <Buyuyen baslangic={B} gecikme={20}>
    <Kutu konum={[5.5, 0, (YOL.z[0] + YOL.z[1]) / 2]} boyut={[1, 0.04, YOL.z[1] - YOL.z[0]]} renk={RENK.yol} />
    {Array.from({ length: 9 }, (_, i) => (
      <Kutu key={i} konum={[5.5, 0.04, -13 + i * 2]} boyut={[0.05, 0.01, 0.8]} renk={RENK.beyaz} />
    ))}
  </Buyuyen>
);

const Tren: React.FC = () => {
  const f = useCurrentFrame();
  if (f < B + 60) return null;
  const t = f - B - 60;
  const cevrim = 56;
  const bas = -16 + ((t * 0.6) % cevrim);
  const vagon = 2.2;
  const parcalar = [0, 1, 2, 3];
  return (
    <group>
      {parcalar.map((i) => {
        const x = bas - i * (vagon + 0.08);
        if (x < -13 || x > 5.6) return null;
        return (
          <group key={i} position={[x, 0.2, 12.5]}>
            <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
              <boxGeometry args={[vagon, 0.6, 0.62]} />
              <Mat renk={RENK.beyaz} parlak />
            </mesh>
            <mesh position={[0, 0.4, 0]}>
              <boxGeometry args={[vagon - 0.1, 0.12, 0.64]} />
              <Mat renk={RENK.cam} parlak />
            </mesh>
            <mesh position={[0, 0.12, 0]}>
              <boxGeometry args={[vagon - 0.1, 0.07, 0.64]} />
              <Mat renk={RENK.kirmizi} />
            </mesh>
            {i === 0 && (
              <mesh position={[vagon / 2 + 0.3, 0.27, 0]} rotation={[0, 0, -Math.PI / 2]} scale={[1, 1, 0.5]} castShadow>
                <coneGeometry args={[0.31, 0.6, 12]} />
                <Mat renk={RENK.beyaz} parlak />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
};

const Tunel: React.FC = () => (
  <Buyuyen baslangic={B} gecikme={60}>
    <Kutu konum={[6.75, -0.3, 12.5]} boyut={[1.5, 2.2, 2]} renk={RENK.tasKoyu} />
    <Kutu konum={[6.45, 0, 12.5]} boyut={[0.2, 1.2, 1.3]} renk={RENK.demir} />
    <Kutu konum={[6.3, 0, 11.7]} boyut={[0.2, 1.3, 0.2]} renk={RENK.tas} />
    <Kutu konum={[6.3, 0, 13.3]} boyut={[0.2, 1.3, 0.2]} renk={RENK.tas} />
    <Kutu konum={[6.3, 1.3, 12.5]} boyut={[0.2, 0.2, 1.8]} renk={RENK.tas} />
  </Buyuyen>
);

const Iha: React.FC = () => {
  const f = useCurrentFrame();
  const s = buyu(f, B, 120);
  if (s <= 0.01) return null;
  const a = (f - B) * 0.012;
  const x = 1 + Math.cos(a) * 9;
  const z = 4 + Math.sin(a) * 9;
  const rot = -a + Math.PI; // teğet yönü
  return (
    <group position={[x, 9.5 + Math.sin(a * 3) * 0.6, z]} rotation={[0, rot, 0]} scale={s}>
      <mesh castShadow rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.1, 0.07, 1.4, 8]} />
        <Mat renk={RENK.beyaz} parlak />
      </mesh>
      <mesh position={[0.75, 0, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
        <coneGeometry args={[0.1, 0.25, 8]} />
        <Mat renk={RENK.beyaz} parlak />
      </mesh>
      <mesh castShadow position={[0.1, 0.04, 0]}>
        <boxGeometry args={[0.35, 0.03, 3.4]} />
        <Mat renk={RENK.tas} />
      </mesh>
      {([-1, 1] as const).map((sd) => (
        <mesh key={sd} castShadow position={[-0.65, 0.18, sd * 0.2]} rotation={[sd * 0.5, 0, 0]}>
          <boxGeometry args={[0.28, 0.03, 0.5]} />
          <Mat renk={RENK.tas} />
        </mesh>
      ))}
    </group>
  );
};

const Uydu: React.FC = () => {
  const f = useCurrentFrame();
  const s = buyu(f, B, 200);
  if (s <= 0.01) return null;
  const a = (f - B) * 0.02;
  return (
    <group position={[Math.cos(a) * 10, 15 + Math.sin(a * 2) * 0.8, Math.sin(a) * 10]} rotation={[0, -a, 0.3]} scale={s}>
      <mesh castShadow>
        <boxGeometry args={[0.6, 0.6, 0.6]} />
        <Mat renk={RENK.altin} parlak />
      </mesh>
      {([-1, 1] as const).map((sd) => (
        <mesh key={sd} castShadow position={[0, 0, sd * 1.3]}>
          <boxGeometry args={[0.7, 0.04, 1.6]} />
          <Mat renk="#2c4f8a" parlak />
        </mesh>
      ))}
      <mesh position={[0.4, 0.3, 0]}>
        <sphereGeometry args={[0.18, 8, 6]} />
        <Mat renk={RENK.beyaz} parlak />
      </mesh>
    </group>
  );
};

const FIRLATMA = 4300;
const Roket: React.FC = () => {
  const f = useCurrentFrame();
  const s = buyu(f, FIRLATMA - 40, 0);
  if (s <= 0.01) return null;
  const a = Math.max(0, f - FIRLATMA - 10);
  const y = 0.00018 * a * a + (a > 0 ? 0.02 * a : 0);
  const yanma = a > 0;
  const duman = yanma
    ? Array.from({ length: 14 }, (_, i) => {
        const yas = i * 4;
        const gec = Math.max(0, a - yas);
        const yy = 0.00018 * gec * gec + 0.02 * gec;
        const bu = 0.2 + yas * 0.012;
        return (
          <mesh key={i} position={[random(`d${i}`) * 0.1 - 0.05, yy - 0.2 + (i % 3) * 0.02 - y, (random(`e${i}`) - 0.5) * 0.1]} scale={bu}>
            <sphereGeometry args={[0.5, 6, 5]} />
            <meshStandardMaterial color={RENK.duman} transparent opacity={Math.max(0, 0.7 - i * 0.05)} flatShading />
          </mesh>
        );
      })
    : null;
  return (
    <group position={[3.8, 0, 9.2]}>
      <Kutu konum={[0, 0, 0]} boyut={[0.7, 0.12, 0.7]} renk={RENK.tasKoyu} />
      <Kutu konum={[0.3, 0.1, 0]} boyut={[0.06, 1.2, 0.06]} renk={RENK.demir} />
      <group position={[0, 0.12 + y, 0]} scale={[1, s, 1]}>
        <Silindir yaricap={0.14} boy={1.0} renk={RENK.beyaz} parlak kenar={10} />
        <mesh position={[0, 1.2, 0]} castShadow>
          <coneGeometry args={[0.14, 0.4, 10]} />
          <Mat renk={RENK.kirmizi} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[Math.cos((i * Math.PI * 2) / 3) * 0.17, 0.2, Math.sin((i * Math.PI * 2) / 3) * 0.17]} castShadow>
            <boxGeometry args={[0.04, 0.4, 0.04]} />
            <Mat renk={RENK.kirmizi} />
          </mesh>
        ))}
        {yanma && (
          <>
            <mesh position={[0, -0.25, 0]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.12, 0.6 + (a % 4) * 0.08, 8]} />
              <meshBasicMaterial color="#ffb02e" />
            </mesh>
            <mesh position={[0, -0.15, 0]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.07, 0.4, 8]} />
              <meshBasicMaterial color="#fff3a0" />
            </mesh>
            <group position={[0, -y, 0]}>{duman}</group>
          </>
        )}
      </group>
    </group>
  );
};

export const Donem9: React.FC = () => (
  <group>
    {KULELER.map((k) => (
      <Gokdelen key={k.ad} k={k} />
    ))}
    <YolCizgi />
    <Arabalar />
    <Tunel />
    <Tren />
    <Iha />
    <Uydu />
    <Roket />
  </group>
);

