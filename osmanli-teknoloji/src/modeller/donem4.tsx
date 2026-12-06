import { random, useCurrentFrame } from "remotion";
import type { Kutu as KutuT } from "../veri/yerlesim";
import { donemBaslangic } from "../veri/zaman";
import { Buyuyen, Cati, Kutu, Mat, RENK, Silindir } from "../sahne/ortak";
import { buyu } from "../sahne/buyume";

const D = 4;
export const YERLESIM_4: { ad: string; kutu: KutuT; baslangicGecikme: number }[] = [
  { ad: "Matbaa binası", kutu: { min: [-2.8, 0, 0.2], max: [2.8, 2.6, 2.6] }, baslangicGecikme: 0 },
  { ad: "Kitap yığınları", kutu: { min: [-2.8, 0, 3.2], max: [-1.2, 1.3, 4.6] }, baslangicGecikme: 120 },
  { ad: "Kağıt arabası", kutu: { min: [1.4, 0, 3.4], max: [2.9, 1.0, 4.8] }, baslangicGecikme: 60 },
  { ad: "Uçuşan sayfalar", kutu: { min: [-2, 0.3, 2.7], max: [2.4, 2.6, 4.9] }, baslangicGecikme: 30 },
];
const g = (ad: string) => YERLESIM_4.find((o) => o.ad.startsWith(ad))!;

const Bina: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame * 0.12;
  const vida = 0.25 * (0.5 + 0.5 * Math.sin(t)); // vida yukarı-aşağı
  return (
    <group>
      {/* arka duvar ve yan duvarlar */}
      <Kutu boyut={[5.6, 2.0, 0.3]} konum={[0, 0, 0.35]} renk={RENK.tas} />
      <Kutu boyut={[0.3, 2.0, 2.4]} konum={[-2.65, 0, 1.4]} renk={RENK.tas} />
      <Kutu boyut={[0.3, 2.0, 2.4]} konum={[2.65, 0, 1.4]} renk={RENK.tas} />
      {/* ön direkler */}
      {[-2.6, -0.9, 0.9, 2.6].map((x) => (
        <Kutu key={x} boyut={[0.14, 2.0, 0.14]} konum={[x, 0, 2.5]} renk={RENK.ahsapKoyu} />
      ))}
      <Kutu boyut={[5.6, 0.14, 0.2]} konum={[0, 2.0, 2.5]} renk={RENK.ahsap} />
      <Cati boyut={[5.8, 0.6, 2.6]} konum={[0, 2.0, 1.45]} renk={RENK.kiremit} />
      {/* iç zemin */}
      <Kutu boyut={[5.0, 0.05, 2.0]} konum={[0, 0, 1.4]} renk={RENK.toprakKoyu} />
      {/* ahşap pres */}
      <group position={[0, 0.05, 1.5]}>
        <Kutu boyut={[0.14, 1.5, 0.14]} konum={[-0.4, 0, 0]} renk={RENK.ahsapKoyu} />
        <Kutu boyut={[0.14, 1.5, 0.14]} konum={[0.4, 0, 0]} renk={RENK.ahsapKoyu} />
        <Kutu boyut={[1.0, 0.14, 0.18]} konum={[0, 1.4, 0]} renk={RENK.ahsapKoyu} />
        <Kutu boyut={[1.1, 0.5, 0.6]} konum={[0, 0, 0]} renk={RENK.ahsap} />
        <Kutu boyut={[0.8, 0.06, 0.45]} konum={[0, 0.5, 0]} renk={RENK.demir} />
        <group position={[0, 1.4 - 0.3 - vida + 0.25, 0]}>
          <Silindir yaricap={0.06} boy={0.8} konum={[0, -0.3, 0]} renk={RENK.demir} kenar={6} />
          <Kutu boyut={[0.7, 0.08, 0.08]} konum={[0, 0.5, 0]} renk={RENK.ahsapKoyu} />
          <Kutu boyut={[0.6, 0.08, 0.4]} konum={[0, -0.38, 0]} renk={RENK.demir} />
        </group>
      </group>
    </group>
  );
};

const Kitaplar: React.FC = () => {
  const frame = useCurrentFrame();
  const b = donemBaslangic(D) + g("Kitap").baslangicGecikme;
  const renkler = [RENK.kirmizi, RENK.ahsapKoyu, RENK.kursun, RENK.altin, RENK.yaprak];
  const yigin = [[-2.3, 3.6, 7], [-1.7, 3.6, 5], [-2.3, 4.2, 4], [-1.7, 4.2, 6]];
  return (
    <group>
      {yigin.map(([x, z, n], k) => {
        const adet = Math.floor(buyu(frame, b, k * 30 + 0) * n);
        return Array.from({ length: Math.max(0, adet) }).map((_, i) => (
          <Kutu key={`${k}-${i}`} boyut={[0.5, 0.14, 0.38]} konum={[x, i * 0.14, z]}
            donme={[0, ((i * 7 + k) % 5) * 0.06, 0]} renk={renkler[(i + k) % 5]} />
        ));
      })}
    </group>
  );
};

const Araba: React.FC = () => (
  <group position={[2.15, 0, 4.1]}>
    <Kutu boyut={[1.2, 0.1, 0.9]} konum={[0, 0.3, 0]} renk={RENK.ahsap} />
    <Kutu boyut={[1.2, 0.3, 0.06]} konum={[0, 0.4, 0.42]} renk={RENK.ahsapKoyu} />
    <Kutu boyut={[1.2, 0.3, 0.06]} konum={[0, 0.4, -0.42]} renk={RENK.ahsapKoyu} />
    <Kutu boyut={[1.0, 0.45, 0.7]} konum={[0, 0.4, 0]} renk={RENK.beyaz} />
    <Kutu boyut={[0.9, 0.05, 0.6]} konum={[0, 0.85, 0]} renk="#e9d9aa" />
    {[-0.4, 0.4].map((x) => (
      <Silindir key={x} yaricap={0.3} boy={0.06} konum={[x, 0.3, 0.5]} donme={[Math.PI / 2, 0, 0]} renk={RENK.ahsapKoyu} kenar={10} />
    ))}
    {[-0.4, 0.4].map((x) => (
      <Silindir key={x} yaricap={0.3} boy={0.06} konum={[x, 0.3, -0.5]} donme={[Math.PI / 2, 0, 0]} renk={RENK.ahsapKoyu} kenar={10} />
    ))}
    <Kutu boyut={[0.8, 0.05, 0.05]} konum={[-1.0, 0.3, 0]} renk={RENK.ahsapKoyu} />
  </group>
);

const SAYFA = 14;
const Sayfalar: React.FC = () => {
  const frame = useCurrentFrame();
  const b = donemBaslangic(D);
  const bit = donemBaslangic(D + 1);
  if (frame < b + 30 || frame >= bit) return null;
  const sure = 90;
  return (
    <group>
      {Array.from({ length: SAYFA }).map((_, i) => {
        const faz = (frame - b - i * (sure / SAYFA)) ;
        const t = (((faz % sure) + sure) % sure) / sure;
        const x0 = random(`sx${i}`) * 0.6 - 0.3;
        const dx = random(`dx${i}`) * 3.4 - 1.7;
        const x = x0 + dx * t;
        const z = 1.6 + t * (1.2 + random(`dz${i}`) * 3.0);
        const y = 0.9 + Math.sin(t * Math.PI) * 1.4 * (0.6 + random(`dy${i}`) * 0.4) - t * 0.55 + Math.sin(frame * 0.2 + i) * 0.06;
        const xs = Math.min(2.4, Math.max(-2, x)), zs = Math.min(4.9, z);
        const ys = Math.min(2.6, Math.max(0.3, y));
        return (
          <mesh key={i} position={[xs, ys, zs]} rotation={[t * 6 + i, i + t * 3, Math.sin(frame * 0.15 + i) * 0.5]} castShadow>
            <boxGeometry args={[0.28, 0.01, 0.38]} />
            <Mat renk={RENK.beyaz} />
          </mesh>
        );
      })}
    </group>
  );
};

export const Donem4: React.FC = () => {
  const b = donemBaslangic(D);
  return (
    <group>
      <Buyuyen baslangic={b} gecikme={g("Matbaa").baslangicGecikme}><Bina /></Buyuyen>
      <Buyuyen baslangic={b} gecikme={g("Kitap").baslangicGecikme}><Kitaplar /></Buyuyen>
      <Buyuyen baslangic={b} gecikme={g("Kağıt").baslangicGecikme}><Araba /></Buyuyen>
      <Sayfalar />
    </group>
  );
};
