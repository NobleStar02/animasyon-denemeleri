import React from "react";
import { useCurrentFrame } from "remotion";
import { donemBaslangic } from "../veri/zaman";
import type { Kutu as KutuT } from "../veri/yerlesim";
import { RENK, Kutu, Cati, Silindir, Buyuyen } from "../sahne/ortak";
import { Tren } from "./donem5";

const B = donemBaslangic(6);
const B7 = donemBaslangic(7);

export const YERLESIM_6: { ad: string; kutu: KutuT; baslangicGecikme: number }[] = [
  { ad: "santral", kutu: { min: [0.3, 0, -3.8], max: [2.9, 2.6, -1.9] }, baslangicGecikme: 0 },
  { ad: "bacalar", kutu: { min: [3.0, 0, -3.8], max: [4.2, 3.4, -2.6] }, baslangicGecikme: 25 },
  { ad: "trafo", kutu: { min: [3.3, 0, -2.2], max: [4.4, 1.0, -1.2] }, baslangicGecikme: 50 },
  { ad: "elektrik-direkleri", kutu: { min: [0.2, 0, -1.6], max: [3.0, 1.8, -1.2] }, baslangicGecikme: 70 },
  { ad: "hicaz-treni", kutu: { min: [-13.6, 0, 12.0], max: [5.9, 1.2, 13.0] }, baslangicGecikme: 90 },
  { ad: "ucaklar", kutu: { min: [-6, 8, -6], max: [6, 11, 6] }, baslangicGecikme: 120 },
];

const Ucak: React.FC<{ faz: number; r: number; y: number; hiz: number }> = ({ faz, r, y, hiz }) => {
  const f = useCurrentFrame();
  const a = f * hiz + faz;
  return (
    <group position={[Math.cos(a) * r, y + Math.sin(f * 0.05 + faz) * 0.3, Math.sin(a) * r]} rotation={[0, -a - Math.PI, 0.2]}>
      <Buyuyen baslangic={B} gecikme={120} bitis={B7}>
        <group scale={1.6}>
          <Kutu boyut={[0.9, 0.16, 0.16]} konum={[0, 0.1, 0]} renk={RENK.ahsap} />
          <Kutu boyut={[0.2, 0.04, 1.4]} konum={[0.05, 0.12, 0]} renk={RENK.beyaz} />
          <Kutu boyut={[0.2, 0.04, 1.4]} konum={[0.05, 0.36, 0]} renk={RENK.beyaz} />
          {[-0.4, 0.4].map((z) => (
            <Kutu key={z} boyut={[0.03, 0.26, 0.03]} konum={[0.05, 0.12, z]} renk={RENK.ahsapKoyu} />
          ))}
          <Kutu boyut={[0.12, 0.2, 0.03]} konum={[-0.45, 0.1, 0]} renk={RENK.kirmizi} />
          <Kutu boyut={[0.1, 0.03, 0.4]} konum={[-0.42, 0.14, 0]} renk={RENK.beyaz} />
          <mesh position={[0.48, 0.18, 0]} rotation={[0, f * 1.2, 0]}>
            <boxGeometry args={[0.02, 0.04, 0.5]} />
            <meshStandardMaterial color={RENK.ahsapKoyu} />
          </mesh>
        </group>
      </Buyuyen>
    </group>
  );
};

const Baca: React.FC<{ x: number; z: number; boy: number; ofset: number }> = ({ x, z, boy, ofset }) => {
  const f = useCurrentFrame();
  return (
    <group position={[x, 0, z]}>
      <Silindir yaricap={0.22} ustYaricap={0.14} boy={boy} renk={RENK.kiremit} kenar={10} />
      <Silindir yaricap={0.16} ustYaricap={0.16} boy={0.1} konum={[0, boy, 0]} renk={RENK.tasKoyu} kenar={10} />
      {[0, 1, 2, 3].map((i) => {
        const t = (((f + ofset) / 55 + i / 4) % 1);
        return (
          <mesh key={i} position={[t * 0.9, boy + 0.2 + t * 1.3, 0]} scale={0.18 + t * 0.3}>
            <sphereGeometry args={[1, 8, 6]} />
            <meshStandardMaterial color={RENK.duman} transparent opacity={0.8 * (1 - t)} flatShading />
          </mesh>
        );
      })}
    </group>
  );
};

export const Donem6: React.FC = () => (
  <group>
    <Buyuyen baslangic={B} gecikme={0}>
      <Kutu boyut={[2.6, 1.7, 1.9]} konum={[1.6, 0, -2.85]} renk={RENK.kiremit} />
      <Kutu boyut={[2.7, 0.15, 2.0]} konum={[1.6, 1.7, -2.85]} renk={RENK.tasKoyu} />
      <Cati boyut={[2.6, 0.6, 1.9]} konum={[1.6, 1.85, -2.85]} renk={RENK.tasKoyu} />
      {[0.8, 1.6, 2.4].map((x) => (
        <Kutu key={x} boyut={[0.3, 0.7, 0.04]} konum={[x, 0.5, -1.88]} renk={RENK.cam} />
      ))}
      <Kutu boyut={[0.5, 0.9, 0.05]} konum={[1.6, 0, -1.87]} renk={RENK.ahsapKoyu} />
      <Cati boyut={[2.6, 0.9, 1.0]} konum={[1.6, 2.4, -2.85]} renk={RENK.tasKoyu} donme={[0, 0, 0]} />
    </Buyuyen>
    <Buyuyen baslangic={B} gecikme={25}>
      <Baca x={3.5} z={-3.3} boy={3.0} ofset={0} />
      <Baca x={3.5} z={-2.9} boy={2.4} ofset={20} />
      <Baca x={3.9} z={-3.1} boy={3.4} ofset={35} />
    </Buyuyen>
    <Buyuyen baslangic={B} gecikme={50}>
      <Kutu boyut={[0.9, 0.8, 0.8]} konum={[3.85, 0, -1.7]} renk={RENK.demir} />
      <Kutu boyut={[1.0, 0.08, 0.9]} konum={[3.85, 0.8, -1.7]} renk={RENK.tasKoyu} />
      {[3.6, 4.1].map((x) => (
        <Silindir key={x} yaricap={0.05} boy={0.2} konum={[x, 0.88, -1.7]} renk={RENK.beyaz} kenar={6} />
      ))}
    </Buyuyen>
    <Buyuyen baslangic={B} gecikme={70}>
      {[0.5, 1.7, 2.9].map((x) => (
        <group key={x}>
          <Kutu boyut={[0.08, 1.7, 0.08]} konum={[x, 0, -1.4]} renk={RENK.ahsapKoyu} />
          <Kutu boyut={[0.5, 0.06, 0.06]} konum={[x, 1.55, -1.4]} renk={RENK.ahsap} />
          {[-0.2, 0.2].map((d) => (
            <mesh key={d} position={[x + d, 1.65, -1.4]}>
              <sphereGeometry args={[0.05, 6, 4]} />
              <meshStandardMaterial color={RENK.cam} />
            </mesh>
          ))}
        </group>
      ))}
    </Buyuyen>
    <Tren baslangic={B} bitis={B7} periyot={440} gecikme={150} renk={{ loko: RENK.kirmizi, vagon: RENK.altin, cati: RENK.kursun }} />
    <Ucak faz={0} r={5} y={9} hiz={0.025} />
    <Ucak faz={Math.PI} r={4.2} y={10.2} hiz={0.03} />
  </group>
);
