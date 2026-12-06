import React from "react";
import { useCurrentFrame } from "remotion";
import { donemBaslangic } from "../veri/zaman";
import type { Kutu as KutuT } from "../veri/yerlesim";
import { Buyuyen, Cati, Kutu, RENK, Silindir, Mat } from "../sahne/ortak";

const k = (x0: number, x1: number, z0: number, z1: number, h = 2): KutuT => ({ min: [x0, 0, z0], max: [x1, h, z1] });

export const YERLESIM_2: { ad: string; kutu: KutuT; baslangicGecikme: number }[] = [
  { ad: "kule1", kutu: k(-12.9, -11.1, -12.9, -11.1, 3), baslangicGecikme: 0 },
  { ad: "kule2", kutu: k(-5.0, -3.2, -12.9, -11.1, 3), baslangicGecikme: 20 },
  { ad: "kule3", kutu: k(-12.95, -11.25, -8.05, -6.35, 3), baslangicGecikme: 40 },
  { ad: "arka duvar", kutu: k(-11.1, -5.0, -12.7, -11.9, 1.6), baslangicGecikme: 10 },
  { ad: "batı duvar", kutu: k(-12.8, -12.0, -11.1, -8.05, 1.6), baslangicGecikme: 30 },
  { ad: "doğu duvar", kutu: k(-4.5, -3.7, -11.1, -8.0, 1.6), baslangicGecikme: 50 },
  { ad: "şahi topu", kutu: k(-10.3, -7.0, -9.4, -7.6, 1.2), baslangicGecikme: 90 },
  { ad: "gülle yığını", kutu: k(-6.2, -5.2, -8.6, -7.6, 0.8), baslangicGecikme: 130 },
];

const kutuOf = (ad: string) => YERLESIM_2.find((o) => o.ad === ad)!.kutu;
const mrk = (b: KutuT): [number, number] => [(b.min[0] + b.max[0]) / 2, (b.min[2] + b.max[2]) / 2];
const boy = (b: KutuT): [number, number] => [b.max[0] - b.min[0], b.max[2] - b.min[2]];

const Kule: React.FC<{ ad: string }> = ({ ad }) => {
  const b = kutuOf(ad);
  const [cx, cz] = mrk(b);
  const r = (b.max[0] - b.min[0]) / 2;
  return (
    <group position={[cx, 0, cz]}>
      <Silindir yaricap={r} ustYaricap={r * 0.92} boy={2.6} renk={RENK.tas} kenar={14} />
      <Silindir yaricap={r * 1.06} ustYaricap={r * 1.06} boy={0.2} konum={[0, 2.4, 0]} renk={RENK.tasKoyu} kenar={14} />
      <mesh position={[0, 2.6 + 0.55, 0]} castShadow receiveShadow>
        <coneGeometry args={[r * 1.1, 1.1, 14]} />
        <Mat renk={RENK.kursun} />
      </mesh>
      {[0.45, 1.3].map((y) => (
        <Kutu key={y} boyut={[0.1, 0.25, 0.1]} konum={[r * 0.95, y + 0.6, 0]} renk={RENK.tasKoyu} />
      ))}
    </group>
  );
};

const Duvar: React.FC<{ ad: string }> = ({ ad }) => {
  const b = kutuOf(ad);
  const [cx, cz] = mrk(b);
  const [w, d] = boy(b);
  const x = w > d;
  const n = Math.floor((x ? w : d) / 0.6);
  return (
    <group position={[cx, 0, cz]}>
      <Kutu boyut={[w, 1.4, d]} renk={RENK.tas} />
      {Array.from({ length: n }).map((_, i) => {
        const t = -((x ? w : d) / 2) + ((i + 0.5) * (x ? w : d)) / n;
        return (
          <Kutu key={i} boyut={x ? [0.3, 0.2, d] : [w, 0.2, 0.3]} konum={x ? [t, 1.4, 0] : [0, 1.4, t]} renk={RENK.tasKoyu} />
        );
      })}
    </group>
  );
};

const ATES = 100; // atış aralığı
const ILK = 70;

const Sahi: React.FC = () => {
  const f = useCurrentFrame();
  const bas = donemBaslangic(2);
  const bit = donemBaslangic(3);
  const g = f - bas;
  const [cx, cz] = mrk(kutuOf("şahi topu"));
  const aktif = f >= bas && f < bit;
  const t = aktif && g >= ILK ? (g - ILK) % ATES : 999; // atıştan beri kare
  const geri = t < 12 ? 0.25 * (1 - t / 12) : 0; // geri tepme
  const flas = t < 8 ? 1 - t / 8 : 0;
  const duman = t < 70 ? t / 70 : -1;
  const namlu: [number, number, number] = [1.45, 0.62, 0];
  return (
    <group position={[cx, 0, cz]}>
      {/* ahşap yatak */}
      <group position={[-geri, 0, 0]}>
        <Kutu boyut={[2.0, 0.2, 0.7]} konum={[0, 0.15, 0]} renk={RENK.ahsap} />
        <Kutu boyut={[2.2, 0.12, 0.14]} konum={[0, 0.0, 0.3]} renk={RENK.ahsapKoyu} />
        <Kutu boyut={[2.2, 0.12, 0.14]} konum={[0, 0.0, -0.3]} renk={RENK.ahsapKoyu} />
        <Kutu boyut={[0.5, 0.3, 0.1]} konum={[0.2, 0.35, 0.32]} renk={RENK.ahsapKoyu} />
        <Kutu boyut={[0.5, 0.3, 0.1]} konum={[0.2, 0.35, -0.32]} renk={RENK.ahsapKoyu} />
        {/* tekerlekler */}
        {[0.6, -0.6].map((x) =>
          [0.42, -0.42].map((z) => (
            <mesh key={`${x}${z}`} position={[x, 0.3, z]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.3, 0.3, 0.1, 10]} />
              <Mat renk={RENK.ahsapKoyu} />
            </mesh>
          ))
        )}
        {/* bronz top */}
        <group position={[0, 0.62, 0]} rotation={[0, 0, -0.08]}>
          <mesh rotation={[0, 0, -Math.PI / 2]} position={[0.1, 0, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.34, 0.27, 2.6, 14]} />
            <meshStandardMaterial color="#b0803a" metalness={0.55} roughness={0.35} flatShading />
          </mesh>
          <mesh rotation={[0, 0, -Math.PI / 2]} position={[1.3, 0, 0]} castShadow>
            <cylinderGeometry args={[0.4, 0.4, 0.16, 14]} />
            <meshStandardMaterial color="#8c5f2a" metalness={0.55} roughness={0.4} flatShading />
          </mesh>
          <mesh position={[-1.2, 0, 0]} castShadow>
            <sphereGeometry args={[0.3, 10, 8]} />
            <meshStandardMaterial color="#b0803a" metalness={0.55} roughness={0.35} flatShading />
          </mesh>
        </group>
      </group>
      {/* atış: ışık ve duman (ışık her zaman var, şiddeti 0 olabilir) */}
      <pointLight position={[namlu[0] + 0.7, namlu[1] + 0.1, 0]} color="#ffd27a" intensity={flas * 14} distance={7} />
      {flas > 0 && (
        <mesh position={[namlu[0] + 0.55, namlu[1], 0]} scale={0.25 + (1 - flas) * 0.4}>
          <sphereGeometry args={[1, 10, 8]} />
          <meshBasicMaterial color="#fff2b0" transparent opacity={flas} />
        </mesh>
      )}
      {duman >= 0 &&
        [0, 1, 2, 3, 4].map((i) => {
          const u = Math.max(0, duman - i * 0.06);
          return (
            <mesh key={i} position={[namlu[0] + 0.4 + u * (1.6 + i * 0.35), namlu[1] + u * (0.7 + i * 0.1), (i - 2) * 0.12 * u]} scale={0.18 + u * (0.55 + i * 0.05)}>
              <sphereGeometry args={[1, 8, 6]} />
              <meshStandardMaterial color={RENK.duman} transparent opacity={0.8 * (1 - u)} flatShading />
            </mesh>
          );
        })}
    </group>
  );
};

// Modül düzeyinde: her karede yeniden tanımlanırsa React tüm yapıları baştan kurar
const gecikmeOf2 = (ad: string) => YERLESIM_2.find((o) => o.ad === ad)!.baslangicGecikme;
const B: React.FC<{ ad: string; children: React.ReactNode }> = ({ ad, children }) => (
  <Buyuyen baslangic={donemBaslangic(2)} gecikme={gecikmeOf2(ad)}>{children}</Buyuyen>
);

export const Donem2: React.FC = () => {
  const bas = donemBaslangic(2);
  const [gx, gz] = mrk(kutuOf("gülle yığını"));
  const yigin: [number, number, number][] = [];
  for (const [x, z] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]) yigin.push([x, 0.15, z]);
  for (const [x, z] of [[0, -0.12], [0, 0.12]]) yigin.push([x, 0.4, z]);
  yigin.push([0, 0.62, 0]);
  return (
    <group>
      <B ad="kule1"><Kule ad="kule1" /></B>
      <B ad="kule2"><Kule ad="kule2" /></B>
      <B ad="kule3"><Kule ad="kule3" /></B>
      <B ad="arka duvar"><Duvar ad="arka duvar" /></B>
      <B ad="batı duvar"><Duvar ad="batı duvar" /></B>
      <B ad="doğu duvar"><Duvar ad="doğu duvar" /></B>
      <B ad="şahi topu"><Sahi /></B>
      <B ad="gülle yığını">
        <group position={[gx, 0, gz]}>
          {yigin.map((p, i) => (
            <mesh key={i} position={p} castShadow receiveShadow>
              <sphereGeometry args={[0.17, 10, 8]} />
              <Mat renk={RENK.demir} />
            </mesh>
          ))}
        </group>
      </B>
    </group>
  );
};
