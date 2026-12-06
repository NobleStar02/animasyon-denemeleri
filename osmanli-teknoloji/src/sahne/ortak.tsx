import { useEffect, useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { buyu } from "./buyume";

type V3 = [number, number, number];

// Ortak renk paleti: tüm dönemler yalnızca bunları kullanır
export const RENK = {
  toprak: "#a9774a",
  toprakKoyu: "#7a5232",
  cimen: "#8cc26b",
  cimenKoyu: "#6aa452",
  su: "#4fa3c7",
  ahsap: "#b98552",
  ahsapKoyu: "#7d5434",
  tas: "#d9d2c3",
  tasKoyu: "#a59d8c",
  kiremit: "#c8553d",
  kursun: "#7d8a99", // kubbe kurşunu
  beyaz: "#f4f1ea",
  demir: "#4a4f57",
  altin: "#e3b341",
  cam: "#8fd3f0",
  yol: "#5b5f66",
  kirmizi: "#d64541",
  yaprak: "#4f9a4a",
  duman: "#e8e8e8",
} as const;

export const Mat: React.FC<{ renk: string; parlak?: boolean; saydam?: number }> = ({ renk, parlak, saydam }) => (
  <meshStandardMaterial
    color={renk}
    flatShading
    roughness={parlak ? 0.25 : 0.85}
    metalness={parlak ? 0.3 : 0}
    transparent={saydam !== undefined}
    opacity={saydam ?? 1}
  />
);

type Ortak = { konum?: V3; donme?: V3; renk: string; parlak?: boolean };

/** Kutu: konum tabanın ortasıdır (y = zemin), boyut [genişlik, yükseklik, derinlik]. */
export const Kutu: React.FC<Ortak & { boyut: V3 }> = ({ konum = [0, 0, 0], donme, boyut, renk, parlak }) => (
  <mesh position={[konum[0], konum[1] + boyut[1] / 2, konum[2]]} rotation={donme} castShadow receiveShadow>
    <boxGeometry args={boyut} />
    <Mat renk={renk} parlak={parlak} />
  </mesh>
);

/** Üçgen prizma çatı: konum çatının tabanının ortası; mahya x ekseni boyunca. boyut [uzunluk(x), yükseklik, derinlik(z)]. */
export const Cati: React.FC<Ortak & { boyut: V3 }> = ({ konum = [0, 0, 0], donme, boyut, renk }) => {
  const [L, h, d] = boyut;
  const geo = useMemo(() => {
    const sekil = new THREE.Shape();
    sekil.moveTo(-d / 2, 0);
    sekil.lineTo(d / 2, 0);
    sekil.lineTo(0, h);
    sekil.closePath();
    return new THREE.ExtrudeGeometry(sekil, { depth: L, bevelEnabled: false });
  }, [L, h, d]);
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <group position={konum} rotation={donme}>
      <mesh geometry={geo} rotation={[0, Math.PI / 2, 0]} position={[-L / 2, 0, 0]} castShadow receiveShadow>
        <Mat renk={renk} />
      </mesh>
    </group>
  );
};

/** Yarım küre kubbe: konum kubbenin tabanı. */
export const Kubbe: React.FC<Ortak & { yaricap: number }> = ({ konum = [0, 0, 0], yaricap, renk }) => (
  <mesh position={konum} castShadow receiveShadow>
    <sphereGeometry args={[yaricap, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
    <Mat renk={renk} />
  </mesh>
);

/** Silindir: konum tabanın ortası. */
export const Silindir: React.FC<Ortak & { yaricap: number; boy: number; ustYaricap?: number; kenar?: number }> = ({
  konum = [0, 0, 0],
  donme,
  yaricap,
  ustYaricap,
  boy,
  kenar = 12,
  renk,
  parlak,
}) => (
  <group position={konum} rotation={donme}>
    <mesh position={[0, boy / 2, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[ustYaricap ?? yaricap, yaricap, boy, kenar]} />
      <Mat renk={renk} parlak={parlak} />
    </mesh>
  </group>
);

/** Low-poly ağaç. */
export const Agac: React.FC<{ konum: V3; boy?: number }> = ({ konum, boy = 1 }) => (
  <group position={konum} scale={boy}>
    <Silindir yaricap={0.08} boy={0.5} renk={RENK.ahsapKoyu} kenar={6} />
    <mesh position={[0, 0.95, 0]} castShadow receiveShadow>
      <coneGeometry args={[0.42, 1.1, 7]} />
      <Mat renk={RENK.yaprak} />
    </mesh>
  </group>
);

/** Çocuklarını baslangic+gecikme karesinde yerden yukarı büyütür. bitis verilirse o karede söndürür. */
export const Buyuyen: React.FC<{
  baslangic: number;
  gecikme?: number;
  bitis?: number;
  konum?: V3;
  donme?: V3;
  children: React.ReactNode;
}> = ({ baslangic, gecikme = 0, bitis, konum, donme, children }) => {
  const frame = useCurrentFrame();
  let s = buyu(frame, baslangic, gecikme);
  if (bitis !== undefined) s *= Math.min(1, Math.max(0, (bitis - frame) / 20));
  if (s <= 0.001) return null;
  return (
    <group position={konum} rotation={donme} scale={[Math.min(1, 0.6 + s * 0.4), s, Math.min(1, 0.6 + s * 0.4)]}>
      {children}
    </group>
  );
};
