import React from "react";
import { useCurrentFrame } from "remotion";
import { donemBaslangic } from "../veri/zaman";
import type { Kutu as KutuT } from "../veri/yerlesim";
import { RENK, Kutu, Silindir, Buyuyen } from "../sahne/ortak";

const B = donemBaslangic(5);
const B6 = donemBaslangic(6);

export const YERLESIM_5: { ad: string; kutu: KutuT; baslangicGecikme: number }[] = [
  { ad: "ray", kutu: { min: [-14, 0, 11.7], max: [6, 0.25, 13.3] }, baslangicGecikme: 0 },
  { ad: "istasyon", kutu: { min: [-13.5, 0, 13.1], max: [-10, 1.4, 13.9] }, baslangicGecikme: 20 },
  { ad: "telgraf", kutu: { min: [-13.6, 0, -4.2], max: [-1.4, 1.8, -3.8] }, baslangicGecikme: 40 },
  { ad: "tren5", kutu: { min: [-13.6, 0, 12.0], max: [5.9, 1.2, 13.0] }, baslangicGecikme: 60 },
  { ad: "vapur", kutu: { min: [6.5, -0.35, -13], max: [9.5, 1.6, 13] }, baslangicGecikme: 90 },
];

export const RAY_Z = 12.5;

/** Üçgen dalga: 0..1..0 */
const git = (f: number, per: number) => {
  const t = (f % per) / per;
  return t < 0.5 ? t * 2 : 2 - t * 2;
};

const Duman: React.FC<{ n?: number; hiz?: number; renk?: string; boy?: number; yon?: number }> = ({ n = 5, hiz = 50, renk = RENK.duman, boy = 1, yon = -1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const t = ((f / hiz + i / n) % 1 + 1) % 1;
        return (
          <mesh key={i} position={[yon * t * 0.8, t * 1.1 * boy, 0]} scale={0.12 + t * 0.22}>
            <sphereGeometry args={[1, 8, 6]} />
            <meshStandardMaterial color={renk} transparent opacity={0.85 * (1 - t)} flatShading />
          </mesh>
        );
      })}
    </>
  );
};

export type TrenRenk = { loko: string; vagon: string; cati: string };

/** Lokomotif + 2 vagon, rayda gidip gelir. Raylar sabit (Tren bileşeni yalnızca aracı çizer). */
export const Tren: React.FC<{ baslangic: number; bitis: number; renk: TrenRenk; periyot: number; gecikme?: number }> = ({
  baslangic,
  bitis,
  renk,
  periyot,
  gecikme = 0,
}) => {
  const f = useCurrentFrame();
  const t = git(f + gecikme, periyot);
  const e = t * t * (3 - 2 * t);
  const cx = -11.8 + e * 15.7;
  const donus = ((f + gecikme) % periyot) / periyot < 0.5 ? 0 : Math.PI;
  const yon = -1;
  return (
    <group position={[cx, 0.25, RAY_Z]}>
      <Buyuyen baslangic={baslangic} gecikme={60} bitis={bitis}>
        <group rotation={[0, donus, 0]}>
          {/* lokomotif */}
          <Kutu boyut={[1.3, 0.12, 0.6]} konum={[1.35, 0.1, 0]} renk={RENK.demir} />
          <Silindir yaricap={0.24} boy={0.9} konum={[1.5, 0.45, 0]} donme={[0, 0, Math.PI / 2]} renk={renk.loko} />
          <Kutu boyut={[0.4, 0.55, 0.55]} konum={[0.85, 0.22, 0]} renk={renk.loko} />
          <Kutu boyut={[0.5, 0.05, 0.64]} konum={[0.85, 0.77, 0]} renk={RENK.demir} />
          <Silindir yaricap={0.07} ustYaricap={0.11} boy={0.4} konum={[1.8, 0.6, 0]} renk={RENK.demir} kenar={8} />
          <group position={[1.8, 1.05, 0]}><Duman /></group>
          {[0.75, 1.25, 1.7].map((x) => [-0.3, 0.3].map((z) => (
            <Silindir key={`${x}${z}`} yaricap={0.13} boy={0.06} konum={[x, 0.13, z * 1.0]} donme={[Math.PI / 2, 0, 0]} renk={RENK.kursun} kenar={10} />
          )))}
          {/* vagonlar */}
          {[0.05, -1.15].map((x) => (
            <group key={x} position={[x, 0, 0]}>
              <Kutu boyut={[1.05, 0.12, 0.6]} konum={[0, 0.1, 0]} renk={RENK.demir} />
              <Kutu boyut={[1.0, 0.45, 0.56]} konum={[0, 0.2, 0]} renk={renk.vagon} />
              <Kutu boyut={[1.04, 0.05, 0.6]} konum={[0, 0.65, 0]} renk={renk.cati} />
              {[-0.3, 0, 0.3].map((px) => (
                <Kutu key={px} boyut={[0.14, 0.14, 0.58]} konum={[px, 0.36, 0]} renk={RENK.cam} />
              ))}
              {[-0.35, 0.35].map((px) => [-0.3, 0.3].map((z) => (
                <Silindir key={`${px}${z}`} yaricap={0.1} boy={0.06} konum={[px, 0.1, z]} donme={[Math.PI / 2, 0, 0]} renk={RENK.kursun} kenar={10} />
              )))}
            </group>
          ))}
          <group position={[-1.7, 0, 0]} />
        </group>
      </Buyuyen>
    </group>
  );
};

const Vapur: React.FC = () => {
  const f = useCurrentFrame();
  const t = git(f, 520);
  const e = t * t * (3 - 2 * t);
  const z = -11.5 + e * 23;
  const yon = ((f % 520) / 520) < 0.5 ? 0 : Math.PI;
  const ark = f * 0.15;
  return (
    <group position={[8, -0.35, z]} rotation={[0, yon, 0]}>
      <Buyuyen baslangic={B} gecikme={90} bitis={B6}>
        {/* gövde: +z öne bakar */}
        <Kutu boyut={[1.1, 0.5, 3.2]} konum={[0, -0.15, 0]} renk={RENK.demir} />
        <mesh position={[0, 0.1, 1.75]} rotation={[0, Math.PI / 4, 0]} scale={[1, 1, 1]} castShadow>
          <boxGeometry args={[0.78, 0.5, 0.78]} />
          <meshStandardMaterial color={RENK.demir} flatShading />
        </mesh>
        <Kutu boyut={[1.0, 0.5, 2.6]} konum={[0, 0.35, -0.1]} renk={RENK.beyaz} />
        <Kutu boyut={[1.1, 0.06, 2.8]} konum={[0, 0.85, -0.1]} renk={RENK.ahsap} />
        <Kutu boyut={[0.6, 0.35, 0.8]} konum={[0, 0.91, 0.4]} renk={RENK.beyaz} />
        <Silindir yaricap={0.14} ustYaricap={0.11} boy={0.7} konum={[0, 1.26, -0.4]} renk={RENK.kirmizi} kenar={8} />
        <group position={[0, 1.95, -0.4]}><Duman n={5} hiz={60} yon={0} boy={0.9} /></group>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.7, 0.35, -0.1]}>
            <group rotation={[ark, 0, 0]}>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <mesh key={i} rotation={[(i * Math.PI) / 3, 0, 0]} castShadow>
                  <boxGeometry args={[0.1, 0.06, 0.85]} />
                  <meshStandardMaterial color={RENK.ahsapKoyu} flatShading />
                </mesh>
              ))}
            </group>
          </group>
        ))}
      </Buyuyen>
    </group>
  );
};

const POSTA_X = Array.from({ length: 8 }, (_, i) => -13.5 + i * ((13.5 - 1.5) / 7));
const TEL_Z = -4;

const Tel: React.FC<{ a: number; b: number; y: number; z: number }> = ({ a, b, y, z }) => {
  const pts = Array.from({ length: 9 }, (_, i) => {
    const u = i / 8;
    return [a + (b - a) * u, y - 0.18 * Math.sin(Math.PI * u), z] as [number, number, number];
  });
  return (
    <>
      {pts.slice(0, -1).map((p, i) => {
        const q = pts[i + 1];
        const dx = q[0] - p[0];
        const dy = q[1] - p[1];
        const len = Math.hypot(dx, dy);
        return (
          <mesh key={i} position={[(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, z]} rotation={[0, 0, Math.atan2(dy, dx)]}>
            <boxGeometry args={[len, 0.02, 0.02]} />
            <meshStandardMaterial color="#222" />
          </mesh>
        );
      })}
    </>
  );
};

export const Donem5: React.FC = () => (
  <group>
    {/* ray: iki ray + traversler */}
    <Buyuyen baslangic={B} gecikme={0}>
      {[-0.3, 0.3].map((dz) => (
        <Kutu key={dz} boyut={[20, 0.08, 0.05]} konum={[-4, 0.2, RAY_Z + dz]} renk={RENK.demir} />
      ))}
      {Array.from({ length: 40 }, (_, i) => (
        <Kutu key={i} boyut={[0.14, 0.2, 1.0]} konum={[-13.75 + i * 0.5, 0, RAY_Z]} renk={RENK.ahsapKoyu} />
      ))}
    </Buyuyen>
    {/* istasyon peronu */}
    <Buyuyen baslangic={B} gecikme={20}>
      <Kutu boyut={[3.5, 0.3, 0.8]} konum={[-11.75, 0, 13.5]} renk={RENK.tasKoyu} />
      <Kutu boyut={[3.1, 0.7, 0.6]} konum={[-11.75, 0.3, 13.55]} renk={RENK.tas} />
      <Kutu boyut={[3.4, 0.08, 0.8]} konum={[-11.75, 1.0, 13.5]} renk={RENK.kiremit} />
      {[-13.2, -10.3].map((x) => (
        <Kutu key={x} boyut={[0.08, 0.7, 0.08]} konum={[x, 0.3, 13.15]} renk={RENK.ahsapKoyu} />
      ))}
    </Buyuyen>
    {/* telgraf direkleri ve teller */}
    <Buyuyen baslangic={B} gecikme={40}>
      {POSTA_X.map((x) => (
        <group key={x}>
          <Kutu boyut={[0.08, 1.7, 0.08]} konum={[x, 0, TEL_Z]} renk={RENK.ahsapKoyu} />
          <Kutu boyut={[0.06, 0.06, 0.4]} konum={[x, 1.55, TEL_Z]} renk={RENK.ahsap} />
        </group>
      ))}
      {POSTA_X.slice(0, -1).map((x, i) => (
        <React.Fragment key={x}>
          <Tel a={x} b={POSTA_X[i + 1]} y={1.6} z={TEL_Z} />
        </React.Fragment>
      ))}
    </Buyuyen>
    <Tren baslangic={B} bitis={B6} periyot={500} renk={{ loko: RENK.demir, vagon: RENK.kiremit, cati: RENK.ahsapKoyu }} />
    <Vapur />
  </group>
);
