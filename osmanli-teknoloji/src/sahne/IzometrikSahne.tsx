import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { useLayoutEffect } from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import type { OrthographicCamera } from "three";
import { ADA, KANAL } from "../veri/yerlesim";
import { kamera } from "../veri/zaman";
import { Mat, RENK } from "./ortak";

const YON: [number, number, number] = [1, 0.82, 1]; // klasik izometrik bakış yönü
const UZAKLIK = 60;

// Her karede ortografik kamerayı zaman çizelgesine göre yerleştirir
const KameraSurucu: React.FC = () => {
  const frame = useCurrentFrame();
  const { camera } = useThree();
  useLayoutEffect(() => {
    const { hedef, zoom, aci } = kamera(frame);
    const c = Math.cos(aci), s = Math.sin(aci);
    const [x, y, z] = YON;
    const n = Math.hypot(x, y, z);
    camera.position.set(
      hedef[0] + ((x * c + z * s) / n) * UZAKLIK,
      hedef[1] + (y / n) * UZAKLIK,
      hedef[2] + ((-x * s + z * c) / n) * UZAKLIK
    );
    camera.lookAt(...hedef);
    (camera as OrthographicCamera).zoom = zoom;
    camera.updateProjectionMatrix();
  }, [frame, camera]);
  return null;
};

// Yüzen ada: çimen üst katman + toprak gövde, ortada su kanalı
const Ada: React.FC = () => {
  const frame = useCurrentFrame();
  const kara = [
    { x: [-ADA, KANAL.x[0]] },
    { x: [KANAL.x[1], ADA] },
  ];
  const suY = -0.35 + Math.sin(frame / 20) * 0.03;
  return (
    <group>
      {kara.map(({ x }, i) => {
        const w = x[1] - x[0];
        const cx = (x[0] + x[1]) / 2;
        return (
          <group key={i}>
            <mesh position={[cx, -0.15, 0]} receiveShadow castShadow>
              <boxGeometry args={[w, 0.3, ADA * 2]} />
              <Mat renk={RENK.cimen} />
            </mesh>
            <mesh position={[cx, -1.3, 0]} receiveShadow>
              <boxGeometry args={[w, 2, ADA * 2]} />
              <Mat renk={RENK.toprak} />
            </mesh>
          </group>
        );
      })}
      {/* kanal tabanı ve su */}
      <mesh position={[(KANAL.x[0] + KANAL.x[1]) / 2, -1.9, 0]} receiveShadow>
        <boxGeometry args={[KANAL.x[1] - KANAL.x[0], 0.8, ADA * 2]} />
        <Mat renk={RENK.toprakKoyu} />
      </mesh>
      <mesh position={[(KANAL.x[0] + KANAL.x[1]) / 2, suY - 0.6, 0]} receiveShadow>
        <boxGeometry args={[KANAL.x[1] - KANAL.x[0], 1.2, ADA * 2]} />
        <Mat renk={RENK.su} parlak saydam={0.88} />
      </mesh>
    </group>
  );
};

// Adanın üstünde yavaşça süzülen bulutlar
const Bulutlar: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <group>
      {Array.from({ length: 7 }).map((_, i) => {
        const x = ((random(`bx${i}`) * 40 + frame * 0.01 * (1 + random(`bv${i}`))) % 40) - 20;
        const z = random(`bz${i}`) * 30 - 15;
        const y = 11 + random(`by${i}`) * 4;
        return (
          <group key={i} position={[x, y, z]} scale={0.8 + random(`bs${i}`) * 0.8}>
            {[[0, 0, 0, 1], [0.9, -0.15, 0.2, 0.75], [-0.85, -0.2, -0.1, 0.7]].map(([a, b, c, r], j) => (
              <mesh key={j} position={[a, b, c]}>
                <icosahedronGeometry args={[r, 0]} />
                <meshBasicMaterial color="#ffffff" transparent opacity={0.7} />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
};

export const IzometrikSahne: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      orthographic
      shadows
      camera={{ position: [40, 33, 40], zoom: 34, near: -200, far: 400 }}
    >
      <KameraSurucu />
      <hemisphereLight args={["#fff6e5", "#6b7f5a", 0.9]} />
      <directionalLight
        position={[-18, 30, 14]}
        intensity={2.2}
        color="#fff1dc"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
        shadow-camera-near={1}
        shadow-camera-far={90}
        shadow-bias={-0.0006}
      />
      <Ada />
      <Bulutlar />
      {children}
    </ThreeCanvas>
  );
};
