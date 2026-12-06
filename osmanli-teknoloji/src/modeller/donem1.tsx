import React from "react";
import { useCurrentFrame } from "remotion";
import { donemBaslangic } from "../veri/zaman";
import type { Kutu as KutuT } from "../veri/yerlesim";
import { Agac, Buyuyen, Cati, Kutu, RENK, Silindir, Mat } from "../sahne/ortak";

type V3 = [number, number, number];
const k = (x0: number, x1: number, z0: number, z1: number, h = 1.5): KutuT => ({ min: [x0, 0, z0], max: [x1, h, z1] });

export const YERLESIM_1: { ad: string; kutu: KutuT; baslangicGecikme: number }[] = [
  { ad: "ev1", kutu: k(-11.8, -10.6, 2.2, 3.4), baslangicGecikme: 0 },
  { ad: "ev2", kutu: k(-9.8, -8.6, 2.2, 3.6), baslangicGecikme: 14 },
  { ad: "ev3", kutu: k(-7.6, -6.4, 2.3, 3.5), baslangicGecikme: 28 },
  { ad: "ev4", kutu: k(-11.8, -10.4, 4.6, 5.8), baslangicGecikme: 42 },
  { ad: "ev5", kutu: k(-9.6, -8.4, 4.8, 6.0), baslangicGecikme: 56 },
  { ad: "ev6", kutu: k(-11.6, -10.4, 7.0, 8.2), baslangicGecikme: 70 },
  { ad: "ev7", kutu: k(-9.6, -8.2, 7.2, 8.6), baslangicGecikme: 84 },
  { ad: "demirci", kutu: k(-7.4, -5.4, 4.6, 6.2, 2.2), baslangicGecikme: 100 },
  { ad: "degirmen", kutu: k(-7.2, -6.0, 7.5, 8.9, 1.6), baslangicGecikme: 120 },
  { ad: "gölet", kutu: k(-6.0, -4.2, 7.2, 9.0, 0.1), baslangicGecikme: 112 },
  { ad: "ağaç1", kutu: k(-5.1, -4.3, 2.6, 3.4), baslangicGecikme: 140 },
  { ad: "ağaç2", kutu: k(-5.1, -4.3, 4.8, 5.6), baslangicGecikme: 150 },
  { ad: "ağaç3", kutu: k(-6.0, -5.2, 2.9, 3.7), baslangicGecikme: 160 },
  { ad: "samanlık", kutu: k(-8.4, -7.6, 3.8, 4.6, 0.9), baslangicGecikme: 170 },
  { ad: "çit", kutu: k(-8.0, -6.2, 6.5, 6.8, 0.4), baslangicGecikme: 180 },
  { ad: "toprak yol", kutu: k(-12, -4, 9.2, 9.9, 0.05), baslangicGecikme: 130 },
];

const kutuOf = (ad: string) => YERLESIM_1.find((o) => o.ad === ad)!.kutu;
const merkez = (b: KutuT): [number, number] => [(b.min[0] + b.max[0]) / 2, (b.min[2] + b.max[2]) / 2];
const boyutOf = (b: KutuT): [number, number] => [b.max[0] - b.min[0], b.max[2] - b.min[2]];

const Ev: React.FC<{ ad: string; yukseklik: number; donme: number }> = ({ ad, yukseklik, donme }) => {
  const b = kutuOf(ad);
  const [cx, cz] = merkez(b);
  const [w, d] = boyutOf(b);
  const gw = w - 0.2;
  const gd = d - 0.2;
  return (
    <group position={[cx, 0, cz]} rotation={[0, donme, 0]}>
      <Kutu boyut={[gw, yukseklik, gd]} renk={RENK.ahsap} />
      <Kutu boyut={[0.22, 0.5, 0.04]} konum={[0, 0, gd / 2 + 0.02]} renk={RENK.ahsapKoyu} />
      <Cati boyut={[gw + 0.25, 0.45, gd + 0.25]} konum={[0, yukseklik, 0]} renk={RENK.kiremit} />
    </group>
  );
};

const Duman: React.FC<{ konum: V3 }> = ({ konum }) => {
  const f = useCurrentFrame();
  return (
    <group position={konum}>
      {[0, 1, 2, 3].map((i) => {
        const t = (((f + i * 22) % 88) / 88);
        return (
          <mesh key={i} position={[t * 0.35, t * 1.4, t * 0.15]} scale={0.1 + t * 0.2}>
            <sphereGeometry args={[1, 8, 6]} />
            <meshStandardMaterial color={RENK.duman} transparent opacity={0.75 * (1 - t)} flatShading />
          </mesh>
        );
      })}
    </group>
  );
};

const Demirci: React.FC = () => {
  const f = useCurrentFrame();
  const b = kutuOf("demirci");
  const [cx, cz] = merkez(b);
  const parilti = 0.75 + 0.25 * Math.sin(f * 0.4);
  return (
    <group position={[cx, 0, cz]}>
      <Kutu boyut={[1.6, 1.0, 1.2]} konum={[-0.1, 0, 0]} renk={RENK.tasKoyu} />
      <Cati boyut={[1.9, 0.5, 1.5]} konum={[-0.1, 1.0, 0]} renk={RENK.kiremit} />
      <Kutu boyut={[0.35, 1.2, 0.35]} konum={[-0.55, 1.0, -0.3]} renk={RENK.tas} />
      <Duman konum={[-0.55, 2.3, -0.3]} />
      {/* açık ocak ve örs */}
      <Kutu boyut={[0.5, 0.45, 0.5]} konum={[0.55, 0, 0.0]} renk={RENK.demir} />
      <mesh position={[0.55, 0.47, 0]}>
        <sphereGeometry args={[0.12 * parilti + 0.04, 8, 6]} />
        <meshStandardMaterial color="#ff7a1a" emissive="#ff5a00" emissiveIntensity={2.2 * parilti} />
      </mesh>
      <pointLight position={[0.55, 0.8, 0.2]} color="#ff8a3a" intensity={1.6 * parilti} distance={3} />
      <Kutu boyut={[0.3, 0.25, 0.2]} konum={[0.55, 0, 0.75]} renk={RENK.demir} />
    </group>
  );
};

const Degirmen: React.FC = () => {
  const f = useCurrentFrame();
  const [, cz] = merkez(kutuOf("degirmen"));
  return (
    <group>
      <group position={[-6.6, 0, cz]}>
        <Kutu boyut={[1.0, 1.1, 1.2]} renk={RENK.ahsap} />
        <Cati boyut={[1.1, 0.5, 1.4]} konum={[0, 1.1, 0]} renk={RENK.kiremit} />
      </group>
      <group position={[-5.55, 0.65, cz]} rotation={[0, 0, -f * 0.05]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.12, 0.12, 0.8, 8]} />
          <Mat renk={RENK.ahsapKoyu} />
        </mesh>
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i / 8) * Math.PI * 2;
          return (
            <group key={i} rotation={[0, 0, a]}>
              <Kutu boyut={[0.08, 0.6, 0.1]} konum={[0, 0, 0]} renk={RENK.ahsapKoyu} />
              <Kutu boyut={[0.22, 0.08, 0.5]} konum={[0, 0.58, 0]} renk={RENK.ahsap} />
            </group>
          );
        })}
      </group>
    </group>
  );
};

const Gölet: React.FC = () => {
  const b = kutuOf("gölet");
  const [cx, cz] = merkez(b);
  const [w, d] = boyutOf(b);
  return (
    <mesh position={[cx, 0.03, cz]} receiveShadow>
      <boxGeometry args={[w, 0.06, d]} />
      <Mat renk={RENK.su} parlak />
    </mesh>
  );
};

const Araba: React.FC = () => {
  const f = useCurrentFrame();
  const faz = (f * 0.004) % 2;
  const p = faz < 1 ? faz : 2 - faz;
  const x = -11.1 + p * 5.9;
  const yon = faz < 1 ? 0 : Math.PI;
  const sal = Math.sin(f * 0.5) * 0.015;
  return (
    <group position={[x, sal + 0.0, 9.55]} rotation={[0, yon, 0]}>
      {/* at */}
      <Kutu boyut={[0.5, 0.25, 0.2]} konum={[0.75, 0.35, 0]} renk="#7a4a2a" />
      <Kutu boyut={[0.18, 0.3, 0.14]} konum={[1.05, 0.5, 0]} renk="#7a4a2a" donme={[0, 0, -0.3]} />
      <Kutu boyut={[0.06, 0.3, 0.06]} konum={[0.6, 0.05, 0.06]} renk={RENK.ahsapKoyu} />
      <Kutu boyut={[0.06, 0.3, 0.06]} konum={[0.9, 0.05, -0.06]} renk={RENK.ahsapKoyu} />
      {/* araba */}
      <Kutu boyut={[0.7, 0.12, 0.4]} konum={[0, 0.2, 0]} renk={RENK.ahsap} />
      <Kutu boyut={[0.7, 0.18, 0.04]} konum={[0, 0.32, 0.18]} renk={RENK.ahsapKoyu} />
      <Kutu boyut={[0.7, 0.18, 0.04]} konum={[0, 0.32, -0.18]} renk={RENK.ahsapKoyu} />
      <Kutu boyut={[0.4, 0.04, 0.04]} konum={[0.5, 0.25, 0]} renk={RENK.ahsapKoyu} />
      {[-0.22, 0.22].map((z) => (
        <mesh key={z} position={[0, 0.17, z * 1.0]} rotation={[Math.PI / 2, 0, f * 0.15]} castShadow>
          <cylinderGeometry args={[0.17, 0.17, 0.05, 8]} />
          <Mat renk={RENK.ahsapKoyu} />
        </mesh>
      ))}
    </group>
  );
};

// Modül düzeyinde: her karede yeniden tanımlanırsa React tüm yapıları baştan kurar
const gecikmeOf1 = (ad: string) => YERLESIM_1.find((o) => o.ad === ad)!.baslangicGecikme;
const B: React.FC<{ ad: string; children: React.ReactNode }> = ({ ad, children }) => (
  <Buyuyen baslangic={donemBaslangic(1)} gecikme={gecikmeOf1(ad)}>{children}</Buyuyen>
);

export const Donem1: React.FC = () => {
  const bas = donemBaslangic(1);
  const bit = donemBaslangic(2);
  const evler: [string, number, number][] = [
    ["ev1", 0.8, 0.1], ["ev2", 1.0, -0.12], ["ev3", 0.8, 0.15], ["ev4", 0.9, -0.08],
    ["ev5", 0.8, 0.1], ["ev6", 0.85, 0.2], ["ev7", 1.0, -0.15],
  ];
  const agac = (ad: string, boy: number) => {
    const [cx, cz] = merkez(kutuOf(ad));
    return <B ad={ad} key={ad}><Agac konum={[cx, 0, cz]} boy={boy} /></B>;
  };
  const [hx, hz] = merkez(kutuOf("samanlık"));
  const yol = kutuOf("toprak yol");
  return (
    <group>
      {evler.map(([ad, h, r]) => <B ad={ad} key={ad}><Ev ad={ad} yukseklik={h} donme={r} /></B>)}
      <B ad="demirci"><Demirci /></B>
      <B ad="gölet"><Gölet /></B>
      <B ad="degirmen"><Degirmen /></B>
      {agac("ağaç1", 1.3)}{agac("ağaç2", 1.0)}{agac("ağaç3", 0.8)}
      <B ad="samanlık">
        <mesh position={[hx, 0.4, hz]} castShadow receiveShadow>
          <coneGeometry args={[0.42, 0.9, 8]} />
          <Mat renk={RENK.altin} />
        </mesh>
      </B>
      <B ad="çit">
        <group>
          {[0, 1, 2, 3, 4].map((i) => (
            <Kutu key={i} boyut={[0.06, 0.35, 0.06]} konum={[-7.9 + i * 0.42, 0, 6.65]} renk={RENK.ahsapKoyu} />
          ))}
          <Kutu boyut={[1.75, 0.05, 0.04]} konum={[-7.05, 0.2, 6.65]} renk={RENK.ahsap} />
        </group>
      </B>
      <B ad="toprak yol">
        <mesh position={[(yol.min[0] + yol.max[0]) / 2, 0.02, 9.55]} receiveShadow>
          <boxGeometry args={[8, 0.04, 0.7]} />
          <Mat renk="#c19a6b" />
        </mesh>
      </B>
      <Buyuyen baslangic={bas} gecikme={190} bitis={bit}><Araba /></Buyuyen>
    </group>
  );
};
