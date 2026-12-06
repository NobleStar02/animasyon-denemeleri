import { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { donemBaslangic } from "../veri/zaman";
import { Buyuyen, Kutu, Mat, RENK, Silindir } from "../sahne/ortak";

type V3 = [number, number, number];
type Ogeler = { ad: string; kutu: { min: V3; max: V3 }; baslangicGecikme: number };

const D = 7;

export const YERLESIM_7: Ogeler[] = [
  { ad: "fabrika-tekstil-1", kutu: { min: [10.3, 0, -12.8], max: [13.7, 5, -10.4] }, baslangicGecikme: 0 },
  { ad: "fabrika-celik", kutu: { min: [10.3, 0, -10.0], max: [13.7, 5, -7.6] }, baslangicGecikme: 40 },
  { ad: "fabrika-tekstil-2", kutu: { min: [10.3, 0, -7.2], max: [13.7, 5, -5.0] }, baslangicGecikme: 80 },
  { ad: "hangar", kutu: { min: [10.3, 0, -4.7], max: [13.7, 1.5, -2.3] }, baslangicGecikme: 140 },
  { ad: "ucak", kutu: { min: [10.8, 0, -1.9], max: [12.4, 0.7, -0.2] }, baslangicGecikme: 200 },
  { ad: "radyo-kulesi", kutu: { min: [13.0, 0, -1.1], max: [13.6, 5.2, -0.5] }, baslangicGecikme: 260 },
];

const bul = (ad: string) => {
  const o = YERLESIM_7.find((y) => y.ad === ad)!;
  const { min, max } = o.kutu;
  return { o, cx: (min[0] + max[0]) / 2, cz: (min[2] + max[2]) / 2, w: max[0] - min[0], d: max[2] - min[2] };
};

/** Kafes (kafes kule): taban ve tepe genişliği, katman sayısı. Taban ortası = konum. */
export const Kafes: React.FC<{ konum?: V3; taban: number; tepe: number; yukseklik: number; katman: number; kalin?: number; renk?: string }> = ({
  konum = [0, 0, 0],
  taban,
  tepe,
  yukseklik,
  katman,
  kalin = 0.04,
  renk = RENK.demir,
}) => {
  const seg = yukseklik / katman;
  const gen = (i: number) => taban + (tepe - taban) * (i / katman);
  const parcalar: React.ReactNode[] = [];
  for (let i = 0; i < katman; i++) {
    const w0 = gen(i);
    const w1 = gen(i + 1);
    const wo = (w0 + w1) / 2;
    const y0 = i * seg;
    const egim = Math.atan2((w0 - w1) / 2, seg);
    const uzun = Math.hypot(seg, (w0 - w1) / 2);
    // köşe direkleri (hafif eğimli)
    for (const sx of [-1, 1])
      for (const sz of [-1, 1])
        parcalar.push(
          <mesh key={`d${i}${sx}${sz}`} position={[(sx * wo) / 2, y0 + seg / 2, (sz * wo) / 2]} rotation={[sz * egim, 0, -sx * egim]} castShadow>
            <boxGeometry args={[kalin, uzun, kalin]} />
            <Mat renk={renk} />
          </mesh>
        );
    // yatay halka
    for (const s of [-1, 1]) {
      parcalar.push(
        <mesh key={`hx${i}${s}`} position={[0, y0 + seg, (s * w1) / 2]} castShadow>
          <boxGeometry args={[w1, kalin * 0.8, kalin * 0.8]} />
          <Mat renk={renk} />
        </mesh>,
        <mesh key={`hz${i}${s}`} position={[(s * w1) / 2, y0 + seg, 0]} castShadow>
          <boxGeometry args={[kalin * 0.8, kalin * 0.8, w1]} />
          <Mat renk={renk} />
        </mesh>
      );
    }
    // çapraz (iki görünen yüz)
    const ca = Math.atan2(seg, wo);
    const cu = Math.hypot(seg, wo);
    parcalar.push(
      <mesh key={`cz${i}`} position={[0, y0 + seg / 2, wo / 2]} rotation={[0, 0, ca * (i % 2 ? 1 : -1)]} castShadow>
        <boxGeometry args={[cu, kalin * 0.7, kalin * 0.7]} />
        <Mat renk={renk} />
      </mesh>,
      <mesh key={`cx${i}`} position={[wo / 2, y0 + seg / 2, 0]} rotation={[ca * (i % 2 ? -1 : 1), 0, 0]} castShadow>
        <boxGeometry args={[kalin * 0.7, cu, kalin * 0.7]} />
        <Mat renk={renk} />
      </mesh>
    );
  }
  return <group position={konum}>{parcalar}</group>;
};

/** Testere dişli çatı: x boyunca uzanır, z boyunca adet diş. Konum = taban ortası. */
const Testere: React.FC<{ konum: V3; uzunluk: number; derinlik: number; adet: number; yuk: number; renk: string }> = ({
  konum,
  uzunluk,
  derinlik,
  adet,
  yuk,
  renk,
}) => {
  const p = derinlik / adet;
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(p, 0);
    s.lineTo(p, yuk);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: uzunluk, bevelEnabled: false });
  }, [p, yuk, uzunluk]);
  return (
    <group position={konum}>
      {Array.from({ length: adet }, (_, k) => (
        <group key={k}>
          <mesh geometry={geo} rotation={[0, -Math.PI / 2, 0]} position={[uzunluk / 2, 0, -derinlik / 2 + k * p]} castShadow receiveShadow>
            <Mat renk={renk} />
          </mesh>
          <mesh position={[0, yuk * 0.5, -derinlik / 2 + (k + 1) * p + 0.01]}>
            <boxGeometry args={[uzunluk * 0.96, yuk * 0.8, 0.02]} />
            <Mat renk={RENK.cam} parlak />
          </mesh>
        </group>
      ))}
    </group>
  );
};

const Duman: React.FC<{ konum: V3 }> = ({ konum }) => {
  const frame = useCurrentFrame();
  return (
    <group position={konum}>
      {[0, 1, 2, 3].map((i) => {
        const f = (((frame + i * 25) % 100) + 100) % 100 / 100;
        return (
          <mesh key={i} position={[-f * 0.4, f * 1.4, 0]} scale={0.14 + f * 0.26}>
            <sphereGeometry args={[1, 8, 6]} />
            <meshStandardMaterial color={RENK.duman} flatShading transparent opacity={0.75 * (1 - f)} />
          </mesh>
        );
      })}
    </group>
  );
};

const Baca: React.FC<{ konum: V3; boy: number }> = ({ konum, boy }) => (
  <group position={konum}>
    <Silindir yaricap={0.2} ustYaricap={0.14} boy={boy} renk={RENK.kiremit} kenar={10} />
    <Silindir konum={[0, boy, 0]} yaricap={0.15} ustYaricap={0.15} boy={0.1} renk={RENK.demir} kenar={10} />
    <Duman konum={[0, boy + 0.1, 0]} />
  </group>
);

const Fabrika: React.FC<{ ad: string; govde: string; bacalar: [number, number][]; yuk: number }> = ({ ad, govde, bacalar, yuk }) => {
  const { o, cx, cz, w, d } = bul(ad);
  return (
    <Buyuyen baslangic={donemBaslangic(D)} gecikme={o.baslangicGecikme} konum={[cx, 0, cz]}>
      <Kutu boyut={[w - 0.2, yuk, d - 0.1]} renk={govde} />
      <Kutu boyut={[w - 0.1, 0.1, d]} renk={RENK.tasKoyu} />
      <Testere konum={[0, yuk, 0]} uzunluk={w - 0.3} derinlik={d - 0.2} adet={3} yuk={0.4} renk={RENK.kursun} />
      {bacalar.map(([bx, boy], i) => (
        <Baca key={i} konum={[bx, yuk, -d / 2 + 0.35 + i * 0.05]} boy={boy} />
      ))}
      {/* kapı */}
      <Kutu konum={[0, 0, d / 2 - 0.04]} boyut={[0.6, 0.55, 0.1]} renk={RENK.ahsapKoyu} />
    </Buyuyen>
  );
};

const Hangar: React.FC = () => {
  const { o, cx, cz, w, d } = bul("hangar");
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.absellipse(0, 0, (w - 0.2) / 2, 1.3, 0, Math.PI, false, 0);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 14 });
  }, [w, d]);
  return (
    <Buyuyen baslangic={donemBaslangic(D)} gecikme={o.baslangicGecikme} konum={[cx, 0, cz]}>
      <mesh geometry={geo} position={[0, 0, -d / 2]} castShadow receiveShadow>
        <Mat renk={RENK.kursun} />
      </mesh>
      {/* geniş kapı */}
      <mesh position={[0, 0.6, d / 2 + 0.01]}>
        <boxGeometry args={[w - 0.9, 1.2, 0.04]} />
        <Mat renk={RENK.demir} />
      </mesh>
      {[-0.9, 0, 0.9].map((x) => (
        <mesh key={x} position={[x, 0.6, d / 2 + 0.04]}>
          <boxGeometry args={[0.04, 1.2, 0.02]} />
          <Mat renk={RENK.tasKoyu} />
        </mesh>
      ))}
      {/* kaburga yayları */}
      <Kutu konum={[0, 0, 0]} boyut={[w - 0.2, 0.06, d]} renk={RENK.tasKoyu} />
    </Buyuyen>
  );
};

const Ucak: React.FC = () => {
  const { o, cx, cz } = bul("ucak");
  return (
    <Buyuyen baslangic={donemBaslangic(D)} gecikme={o.baslangicGecikme} konum={[cx, 0, cz]} donme={[0, 0.25, 0]}>
      <Kutu konum={[0, 0.2, 0]} boyut={[0.24, 0.24, 1.3]} renk={RENK.beyaz} />
      <Kutu konum={[0, 0.2, 0.7]} boyut={[0.14, 0.14, 0.12]} renk={RENK.kirmizi} />
      <Kutu konum={[0, 0.38, 0.1]} boyut={[0.16, 0.1, 0.35]} renk={RENK.cam} />
      <Kutu konum={[0, 0.3, 0.15]} boyut={[1.5, 0.04, 0.34]} renk={RENK.altin} />
      <Kutu konum={[0, 0.25, -0.62]} boyut={[0.6, 0.03, 0.2]} renk={RENK.altin} />
      <Kutu konum={[0, 0.3, -0.62]} boyut={[0.03, 0.26, 0.2]} renk={RENK.kirmizi} />
      <Kutu konum={[0, 0.1, 0.78]} boyut={[0.04, 0.5, 0.03]} renk={RENK.demir} />
      {[-0.3, 0.3].map((x) => (
        <Silindir key={x} konum={[x, 0.07, 0.15]} donme={[0, 0, Math.PI / 2]} yaricap={0.07} boy={0.05} renk={RENK.demir} kenar={8} />
      ))}
    </Buyuyen>
  );
};

const Radyo: React.FC = () => {
  const frame = useCurrentFrame();
  const { o, cx, cz } = bul("radyo-kulesi");
  const acik = Math.floor(frame / 15) % 2 === 0;
  return (
    <Buyuyen baslangic={donemBaslangic(D)} gecikme={o.baslangicGecikme} konum={[cx, 0, cz]}>
      <Kafes taban={0.5} tepe={0.1} yukseklik={4.8} katman={8} />
      <mesh position={[0, 4.95, 0]}>
        <sphereGeometry args={[0.1, 10, 8]} />
        <meshStandardMaterial color={acik ? "#ff2a2a" : "#601515"} emissive="#ff0000" emissiveIntensity={acik ? 2.5 : 0.1} />
      </mesh>
      {acik && <pointLight position={[0, 5, 0]} color="#ff3030" intensity={2} distance={2} />}
    </Buyuyen>
  );
};

export const Donem7: React.FC = () => (
  <group>
    <Fabrika ad="fabrika-tekstil-1" govde={RENK.kiremit} bacalar={[[1.3, 3.0]]} yuk={0.9} />
    <Fabrika ad="fabrika-celik" govde={RENK.tasKoyu} bacalar={[[1.3, 3.5], [0.5, 2.8]]} yuk={1.1} />
    <Fabrika ad="fabrika-tekstil-2" govde={RENK.toprak} bacalar={[[1.3, 3.1]]} yuk={0.9} />
    <Hangar />
    <Ucak />
    <Radyo />
  </group>
);
