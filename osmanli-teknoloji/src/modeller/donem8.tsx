import { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { donemBaslangic } from "../veri/zaman";
import { buyu } from "../sahne/buyume";
import { Buyuyen, Kutu, Mat, RENK, Silindir } from "../sahne/ortak";
import { Kafes } from "./donem7";

type V3 = [number, number, number];
type Ogeler = { ad: string; kutu: { min: V3; max: V3 }; baslangicGecikme: number };

const D = 8;
const B = donemBaslangic(D);

export const YERLESIM_8: Ogeler[] = [
  { ad: "asma-koprusu", kutu: { min: [5, 0, 5.5], max: [11, 2.7, 7] }, baslangicGecikme: 0 },
  { ad: "arac-yolu", kutu: { min: [5, 0, 5.5], max: [11, 1.2, 7] }, baslangicGecikme: 30 },
  { ad: "tv-kulesi", kutu: { min: [12.6, 0, 2.4], max: [13.4, 5.6, 3.2] }, baslangicGecikme: 90 },
  { ad: "apartman-1", kutu: { min: [11.5, 0, 3.7], max: [12.9, 2.4, 5.0] }, baslangicGecikme: 140 },
  { ad: "apartman-2", kutu: { min: [11.3, 0, 7.6], max: [12.6, 2.0, 9.0] }, baslangicGecikme: 190 },
  { ad: "apartman-3", kutu: { min: [12.9, 0, 7.4], max: [13.9, 3.0, 8.8] }, baslangicGecikme: 240 },
  { ad: "apartman-4", kutu: { min: [10.2, 0, 2.3], max: [11.2, 1.8, 4.0] }, baslangicGecikme: 280 },
  { ad: "baz-istasyonu", kutu: { min: [10.1, 0, 9.5], max: [12.5, 3.4, 11.9] }, baslangicGecikme: 120 },
];

const bul = (ad: string) => {
  const o = YERLESIM_8.find((y) => y.ad === ad)!;
  const { min, max } = o.kutu;
  return { o, cx: (min[0] + max[0]) / 2, cz: (min[2] + max[2]) / 2, w: max[0] - min[0], d: max[2] - min[2], h: max[1] };
};

const KULE_Y = 2.6; // asma köprü kule tepesi
const GUVERTE_Y = 0.6;

const Cubuk: React.FC<{ a: V3; b: V3; kalin?: number; renk?: string }> = ({ a, b, kalin = 0.03, renk = RENK.kirmizi }) => {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const orta = va.clone().add(vb).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  return (
    <mesh position={orta} quaternion={q} castShadow>
      <boxGeometry args={[kalin, va.distanceTo(vb), kalin]} />
      <Mat renk={renk} />
    </mesh>
  );
};

// Ana kablo eğrisi (modül düzeyinde: kimliği sabit kalır, geometri her karede yeniden kurulmaz)
const cy = (x: number) => 0.95 + (KULE_Y - 0.95) * ((x - 8) / 2.5) ** 2;

const Kopru: React.FC = () => {
  const { o } = bul("asma-koprusu");
  const cz = 6.25;
  const zler = [-0.6, 0.6];
  return (
    <Buyuyen baslangic={B} gecikme={o.baslangicGecikme} konum={[8, 0, cz]}>
      {/* güverte */}
      <Kutu konum={[0, GUVERTE_Y - 0.12, 0]} boyut={[6, 0.12, 1.4]} renk={RENK.yol} />
      {/* kıyı ayakları */}
      <Kutu konum={[-2.75, 0, 0]} boyut={[0.5, GUVERTE_Y - 0.12, 1.4]} renk={RENK.tasKoyu} />
      <Kutu konum={[2.75, 0, 0]} boyut={[0.5, GUVERTE_Y - 0.12, 1.4]} renk={RENK.tasKoyu} />
      {/* orta çizgi */}
      <Kutu konum={[0, GUVERTE_Y, 0]} boyut={[5.6, 0.01, 0.03]} renk={RENK.beyaz} />
      {zler.map((z) => (
        <group key={z}>
          {/* kuleler */}
          {[-2.5, 2.5].map((x) => (
            <Kutu key={x} konum={[x, 0, z]} boyut={[0.14, KULE_Y, 0.14]} renk={RENK.kirmizi} />
          ))}
          {/* ana kablo */}
          <KabloEgri z={z} cy={cy} />
          {/* arka bağlar */}
          <Cubuk a={[-2.5, KULE_Y, z]} b={[-3, GUVERTE_Y, z]} />
          <Cubuk a={[2.5, KULE_Y, z]} b={[3, GUVERTE_Y, z]} />
          {/* askı halatları */}
          {[-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2].map((x) => (
            <Cubuk key={x} a={[x, GUVERTE_Y, z]} b={[x, cy(x + 8), z]} kalin={0.015} renk={RENK.tas} />
          ))}
        </group>
      ))}
      {/* kule enine kirişleri */}
      {[-2.5, 2.5].map((x) => (
        <group key={x}>
          <Kutu konum={[x, 1.5, 0]} boyut={[0.1, 0.1, 1.3]} renk={RENK.kirmizi} />
          <Kutu konum={[x, KULE_Y - 0.1, 0]} boyut={[0.1, 0.1, 1.3]} renk={RENK.kirmizi} />
        </group>
      ))}
    </Buyuyen>
  );
};

const KabloEgri: React.FC<{ z: number; cy: (x: number) => number }> = ({ z, cy }) => {
  const geo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 20; i++) {
      const x = -2.5 + (5 * i) / 20;
      pts.push(new THREE.Vector3(x, cy(x + 8), z));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.025, 5, false);
  }, [z, cy]);
  return (
    <mesh geometry={geo} castShadow>
      <Mat renk={RENK.kirmizi} />
    </mesh>
  );
};

/** Köprüde dönen arabalar (güverte karesinden sonra, videonun sonuna kadar). */
const Araclar: React.FC = () => {
  const frame = useCurrentFrame();
  const baslama = B + 60;
  if (frame < baslama) return null;
  const boy = 5.8;
  const renkler = [RENK.kirmizi, RENK.altin, RENK.beyaz, RENK.cam, RENK.kiremit, RENK.yaprak];
  const arabalar = [0, 1, 2, 3, 4, 5].map((i) => {
    const dogu = i % 2 === 0;
    const periyot = 200;
    const t = ((((frame - baslama) * 1) + i * 70) % periyot) / periyot;
    const x = 5.1 + t * boy;
    return { x: dogu ? x : 16 - x, z: dogu ? 6.55 : 5.95, dogu, renk: renkler[i], i };
  });
  return (
    <group>
      {arabalar.map((a) => {
        const gir = Math.min(1, buyu(frame, baslama, a.i * 4));
        return (
          <group key={a.i} position={[a.x, GUVERTE_Y, a.z]} scale={gir}>
            <Kutu boyut={[0.34, 0.1, 0.18]} renk={a.renk} konum={[0, 0.03, 0]} />
            <Kutu boyut={[0.16, 0.09, 0.15]} renk={RENK.cam} konum={[a.dogu ? -0.02 : 0.02, 0.13, 0]} />
          </group>
        );
      })}
    </group>
  );
};

const Apartman: React.FC<{ ad: string; renk: string }> = ({ ad, renk }) => {
  const { o, cx, cz, w, d, h } = bul(ad);
  const kat = Math.max(2, Math.round(h / 0.6));
  const sut = Math.max(2, Math.round(w / 0.35));
  const sut2 = Math.max(2, Math.round(d / 0.35));
  const pencereler: React.ReactNode[] = [];
  for (let r = 0; r < kat; r++) {
    const y = 0.15 + r * ((h - 0.35) / kat);
    for (let c = 0; c < sut; c++) {
      const x = -w / 2 + (w * (c + 0.5)) / sut;
      pencereler.push(
        <mesh key={`a${r}${c}`} position={[x, y + 0.12, d / 2 + 0.01]}>
          <boxGeometry args={[0.16, 0.2, 0.02]} />
          <Mat renk={RENK.cam} parlak />
        </mesh>
      );
    }
    for (let c = 0; c < sut2; c++) {
      const z = -d / 2 + (d * (c + 0.5)) / sut2;
      pencereler.push(
        <mesh key={`b${r}${c}`} position={[w / 2 + 0.01, y + 0.12, z]}>
          <boxGeometry args={[0.02, 0.2, 0.16]} />
          <Mat renk={RENK.cam} parlak />
        </mesh>
      );
    }
  }
  return (
    <Buyuyen baslangic={B} gecikme={o.baslangicGecikme} konum={[cx, 0, cz]}>
      <Kutu boyut={[w, h - 0.05, d]} renk={renk} />
      <Kutu konum={[0, h - 0.05, 0]} boyut={[w + 0.06, 0.07, d + 0.06]} renk={RENK.tasKoyu} />
      <Kutu konum={[-w / 4, h + 0.02, 0]} boyut={[0.2, 0.15, 0.2]} renk={RENK.demir} />
      {pencereler}
    </Buyuyen>
  );
};

const TvKulesi: React.FC = () => {
  const { o, cx, cz } = bul("tv-kulesi");
  return (
    <Buyuyen baslangic={B} gecikme={o.baslangicGecikme} konum={[cx, 0, cz]}>
      <Kafes taban={0.7} tepe={0.12} yukseklik={4.4} katman={7} />
      <Silindir konum={[0, 3.0, 0]} yaricap={0.22} boy={0.18} renk={RENK.beyaz} kenar={10} />
      <Silindir konum={[0, 4.4, 0]} yaricap={0.03} boy={1.0} renk={RENK.kirmizi} kenar={6} />
      {[-1, 1].map((s) => (
        <Kutu key={s} konum={[s * 0.18, 3.4, 0]} boyut={[0.04, 0.03, 0.3]} renk={RENK.tas} />
      ))}
    </Buyuyen>
  );
};

const BazIstasyonu: React.FC = () => {
  const frame = useCurrentFrame();
  const { o, cx, cz } = bul("baz-istasyonu");
  const yukseklik = 2.6;
  const baslama = B + o.baslangicGecikme + 20;
  return (
    <>
      <Buyuyen baslangic={B} gecikme={o.baslangicGecikme} konum={[cx, 0, cz]}>
        <Kafes taban={0.35} tepe={0.12} yukseklik={yukseklik} katman={5} kalin={0.035} />
        {[0, 1, 2].map((i) => (
          <Kutu key={i} konum={[Math.cos((i * 2 * Math.PI) / 3) * 0.14, yukseklik - 0.35, Math.sin((i * 2 * Math.PI) / 3) * 0.14]} boyut={[0.06, 0.3, 0.04]} renk={RENK.beyaz} />
        ))}
      </Buyuyen>
      {frame >= baslama && (
        <group position={[cx, yukseklik, cz]}>
          {[0, 1, 2].map((i) => {
            const f = (((frame - baslama + i * 30) % 90) + 90) % 90 / 90;
            const r = 0.15 + f * 1.05;
            return (
              <mesh key={i} rotation={[Math.PI / 2, 0, 0]} scale={[r, r, r]}>
                <torusGeometry args={[1, 0.03 / Math.max(r, 0.2), 6, 32]} />
                <meshStandardMaterial color="#4fd0ff" emissive="#4fd0ff" emissiveIntensity={0.8} transparent opacity={0.85 * (1 - f)} depthWrite={false} />
              </mesh>
            );
          })}
        </group>
      )}
    </>
  );
};

export const Donem8: React.FC = () => (
  <group>
    <Kopru />
    <Araclar />
    <TvKulesi />
    <Apartman ad="apartman-1" renk={RENK.tas} />
    <Apartman ad="apartman-2" renk={RENK.toprak} />
    <Apartman ad="apartman-3" renk={RENK.beyaz} />
    <Apartman ad="apartman-4" renk={RENK.tasKoyu} />
    <BazIstasyonu />
  </group>
);
