import { useCurrentFrame } from "remotion";
import type { Kutu as KutuT } from "../veri/yerlesim";
import { donemBaslangic } from "../veri/zaman";
import { Buyuyen, Kubbe, Kutu, RENK, Silindir, Mat } from "../sahne/ortak";

const D = 3;
export const YERLESIM_3: { ad: string; kutu: KutuT; baslangicGecikme: number }[] = [
  { ad: "Cami (Sinan tarzı)", kutu: { min: [-1.8, 0, -12.8], max: [3.4, 4.4, -8.7] }, baslangicGecikme: 0 },
  { ad: "Rasathane (Takiyüddin)", kutu: { min: [3.1, 0, -7.6], max: [4.3, 3.6, -6.4] }, baslangicGecikme: 90 },
  { ad: "Harita masası (Piri Reis)", kutu: { min: [-1.5, 0, -7.6], max: [0.5, 1, -6.2] }, baslangicGecikme: 180 },
  { ad: "Servi 1", kutu: { min: [1.3, 0, -6.5], max: [1.9, 1.6, -5.9] }, baslangicGecikme: 240 },
  { ad: "Servi 2", kutu: { min: [2.0, 0, -6.4], max: [2.6, 1.6, -5.8] }, baslangicGecikme: 270 },
];

const g = (ad: string) => YERLESIM_3.find((o) => o.ad.startsWith(ad))!;
const orta = (k: KutuT): [number, number, number] => [(k.min[0] + k.max[0]) / 2, k.min[1], (k.min[2] + k.max[2]) / 2];

const Minare: React.FC<{ konum: [number, number, number] }> = ({ konum }) => (
  <group position={konum}>
    <Silindir yaricap={0.22} boy={0.3} renk={RENK.tas} kenar={8} />
    <Silindir yaricap={0.14} ustYaricap={0.12} boy={3.0} konum={[0, 0.3, 0]} renk={RENK.beyaz} kenar={8} />
    <Silindir yaricap={0.26} ustYaricap={0.26} boy={0.12} konum={[0, 2.5, 0]} renk={RENK.tasKoyu} kenar={8} />
    <mesh position={[0, 3.3 + 0.55, 0]} castShadow>
      <coneGeometry args={[0.17, 1.1, 8]} />
      <Mat renk={RENK.kursun} />
    </mesh>
  </group>
);

const Cami: React.FC = () => {
  const [cx, , cz] = orta(g("Cami").kutu);
  const mx = cx - 0.2; // gövde merkezi: x -1.0..2.6
  return (
    <group>
      <Kutu boyut={[3.6, 1.8, 3.6]} konum={[mx, 0, cz + 0.15]} renk={RENK.tas} />
      <Kutu boyut={[3.8, 0.12, 3.8]} konum={[mx, 1.8, cz + 0.15]} renk={RENK.tasKoyu} />
      <Silindir yaricap={1.05} boy={0.6} konum={[mx, 1.92, cz + 0.15]} renk={RENK.tas} kenar={16} />
      <Kubbe yaricap={1.15} konum={[mx, 2.5, cz + 0.15]} renk={RENK.kursun} />
      <mesh position={[mx, 3.7, cz + 0.15]}>
        <sphereGeometry args={[0.08, 8, 6]} />
        <Mat renk={RENK.altin} parlak />
      </mesh>
      {/* yarım kubbeler */}
      {[
        [mx + 1.7, cz + 0.15],
        [mx - 1.7, cz + 0.15],
        [mx, cz + 0.15 - 1.7],
      ].map(([x, z], i) => (
        <group key={i}>
          <Kutu boyut={[1.1, 1.2, 1.1]} konum={[x, 0, z]} renk={RENK.tas} />
          <Kubbe yaricap={0.62} konum={[x, 1.2, z]} renk={RENK.kursun} />
        </group>
      ))}
      {/* giriş kapısı */}
      <Kutu boyut={[0.7, 0.9, 0.08]} konum={[mx, 0, cz + 0.15 + 1.82]} renk={RENK.ahsapKoyu} />
      <Minare konum={[-1.5, 0, -9.0]} />
      <Minare konum={[3.1, 0, -9.0]} />
    </group>
  );
};

const Rasathane: React.FC = () => {
  const frame = useCurrentFrame();
  const [x, , z] = orta(g("Rasathane").kutu);
  const a = frame * 0.03;
  return (
    <group position={[x, 0, z]}>
      <Silindir yaricap={0.55} ustYaricap={0.4} boy={2.4} renk={RENK.tas} kenar={8} />
      <Silindir yaricap={0.5} boy={0.12} konum={[0, 2.4, 0]} renk={RENK.tasKoyu} kenar={8} />
      <Kutu boyut={[0.18, 0.4, 0.05]} konum={[0, 0.9, 0.5]} renk={RENK.cam} />
      <group position={[0, 3.0, 0]} rotation={[0.4, a, 0]}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation={[(i * Math.PI) / 3, (i * Math.PI) / 2.2, 0]} castShadow>
            <torusGeometry args={[0.5 - i * 0.07, 0.025, 6, 20]} />
            <Mat renk={i === 1 ? RENK.altin : RENK.altin} parlak />
          </mesh>
        ))}
        <mesh>
          <sphereGeometry args={[0.1, 8, 6]} />
          <Mat renk={RENK.kiremit} />
        </mesh>
      </group>
    </group>
  );
};

const Masa: React.FC = () => {
  const [x, , z] = orta(g("Harita").kutu);
  return (
    <group position={[x, 0, z]}>
      {[[-0.8, -0.5], [0.8, -0.5], [-0.8, 0.5], [0.8, 0.5]].map(([a, b], i) => (
        <Kutu key={i} boyut={[0.1, 0.7, 0.1]} konum={[a, 0, b]} renk={RENK.ahsapKoyu} />
      ))}
      <Kutu boyut={[1.9, 0.1, 1.3]} konum={[0, 0.7, 0]} renk={RENK.ahsap} />
      <Kutu boyut={[1.6, 0.03, 1.0]} konum={[0, 0.8, 0]} renk="#e9d9aa" />
      <Kutu boyut={[0.7, 0.02, 0.45]} konum={[-0.3, 0.83, -0.1]} renk={RENK.cimenKoyu} />
      <Kutu boyut={[0.4, 0.02, 0.3]} konum={[0.35, 0.83, 0.15]} renk={RENK.cimen} />
      <Kutu boyut={[1.3, 0.02, 0.1]} konum={[0, 0.83, 0.38]} renk={RENK.su} />
      <Kutu boyut={[0.08, 0.02, 0.08]} konum={[0.6, 0.83, -0.3]} renk={RENK.kirmizi} />
    </group>
  );
};

const Servi: React.FC<{ ad: string }> = ({ ad }) => {
  const [x, , z] = orta(g(ad).kutu);
  return (
    <group position={[x, 0, z]}>
      <Silindir yaricap={0.05} boy={0.3} renk={RENK.ahsapKoyu} kenar={6} />
      <mesh position={[0, 0.95, 0]} castShadow receiveShadow>
        <coneGeometry args={[0.26, 1.3, 7]} />
        <Mat renk={"#3d7a3c"} />
      </mesh>
    </group>
  );
};

export const Donem3: React.FC = () => {
  const b = donemBaslangic(D);
  const w = (ad: string, c: React.ReactNode) => (
    <Buyuyen baslangic={b} gecikme={g(ad).baslangicGecikme}>{c}</Buyuyen>
  );
  return (
    <group>
      {w("Cami", <Cami />)}
      {w("Rasathane", <Rasathane />)}
      {w("Harita", <Masa />)}
      {w("Servi 1", <Servi ad="Servi 1" />)}
      {w("Servi 2", <Servi ad="Servi 2" />)}
    </group>
  );
};
