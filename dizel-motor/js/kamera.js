// İzometrik (ortografik) ⇄ 3D (perspektif) kamera ve yumuşak uçuşlar.
// Fikir: OrbitControls her zaman perspektif kamerayı sürer. İzometriğe geçerken
// perspektifin görüş açısı daraltılıp kamera geri çekilir (görüntü boyu sabit kalır),
// sonunda aynı görüntüyü veren ortografik kameraya geçilir.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const FOV = 35;
const DAR_FOV = 2; // izometriğe çok yakın perspektif
const ISO_YON = new THREE.Vector3(1, 0.82, 1).normalize();
const tanY = (f) => Math.tan(THREE.MathUtils.degToRad(f) / 2);
const yumusat = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export function kameraKur(renderer, dom, { azHareket = false } = {}) {
  const persp = new THREE.PerspectiveCamera(FOV, 1, 0.05, 6000);
  const orto = new THREE.OrthographicCamera(-1, 1, 1, -1, -500, 6000);
  const kontroller = new OrbitControls(persp, dom);
  kontroller.enableDamping = true;
  kontroller.dampingFactor = 0.08;
  kontroller.maxPolarAngle = Math.PI * 0.49;
  kontroller.minDistance = 0.4;
  kontroller.maxDistance = 4000;

  let mod = "3d";
  let fov = FOV;
  let ucus = null; // { bas, son, sure, t, bitince }
  let esdeger = 7; // FOV=35'teki eşdeğer uzaklık (görüntü boyu bunu belirler)
  persp.position.set(6, 3.5, 6);
  kontroller.target.set(0, 0.8, 0);

  const durumAl = () => {
    const yon = persp.position.clone().sub(kontroller.target).normalize();
    const d = persp.position.distanceTo(kontroller.target);
    return { hedef: kontroller.target.clone(), yon, esdeger: (d * tanY(fov)) / tanY(FOV), fov };
  };
  const uygula = (s) => {
    fov = s.fov;
    esdeger = s.esdeger;
    persp.fov = fov;
    kontroller.target.copy(s.hedef);
    const d = (s.esdeger * tanY(FOV)) / tanY(fov);
    persp.position.copy(s.hedef).addScaledVector(s.yon, d);
    persp.near = Math.max(0.05, d * 0.02);
    persp.far = d + 600;
    persp.updateProjectionMatrix();
  };
  const ucusBaslat = (son, sure, bitince) => {
    const bas = durumAl();
    const tam = { ...bas, ...son };
    if (azHareket || sure <= 0) {
      ucus = null;
      uygula(tam);
      bitince?.();
      return;
    }
    ucus = { bas, son: tam, sure, t: 0, bitince };
  };

  const boyut = (w, h) => {
    persp.aspect = w / h;
    persp.updateProjectionMatrix();
  };

  return {
    kontroller,
    get mod() { return mod; },
    aktif: () => (mod === "izometrik" && !ucus ? orto : persp),
    boyut,
    /** Görünümü değiştir: 'izometrik' | '3d'. */
    gecis(yeni, sure = 1) {
      if (yeni === mod && !ucus) return;
      if (yeni === "izometrik") {
        ucusBaslat({ fov: DAR_FOV, yon: ISO_YON.clone() }, sure, () => { mod = "izometrik"; });
        mod = "izometrik";
      } else {
        mod = "3d";
        ucusBaslat({ fov: FOV }, sure);
      }
    },
    /** Kamerayı bir noktaya uçur. uzaklik = 3D görünümdeki uzaklık; yon verilirse bakış yönü. */
    git(hedef, uzaklik, sure = 1.2, yon) {
      // fov hedefi her zaman moda uygun olsun: aynı karede gecis() + git() çağrılınca
      // git'in yeni uçuşu gecis'in fov hedefini ezmesin.
      const s = { hedef: new THREE.Vector3(...hedef), esdeger: uzaklik, fov: mod === "izometrik" ? DAR_FOV : FOV };
      if (yon) s.yon = new THREE.Vector3(...yon).normalize();
      else if (mod === "izometrik") s.yon = ISO_YON.clone();
      ucusBaslat(s, sure);
    },
    guncelle(dt) {
      if (ucus) {
        ucus.t = Math.min(1, ucus.t + dt / ucus.sure);
        const k = yumusat(ucus.t);
        const a = ucus.bas, b = ucus.son;
        // fov açısal ara değer: görüntü boyu sabit kalsın diye tan uzayında ilerle
        const f = THREE.MathUtils.radToDeg(2 * Math.atan(tanY(a.fov) + (tanY(b.fov) - tanY(a.fov)) * k));
        uygula({
          hedef: a.hedef.clone().lerp(b.hedef, k),
          yon: a.yon.clone().lerp(b.yon, k).normalize(),
          esdeger: a.esdeger + (b.esdeger - a.esdeger) * k,
          fov: f,
        });
        if (ucus.t >= 1) {
          const bit = ucus.bitince;
          ucus = null;
          bit?.();
        }
      } else {
        kontroller.update();
        const d = persp.position.distanceTo(kontroller.target);
        esdeger = (d * tanY(fov)) / tanY(FOV);
      }
      // ortografik kamera perspektifin gördüğünü aynı boyda gösterir
      const H = 2 * esdeger * tanY(FOV);
      orto.top = H / 2;
      orto.bottom = -H / 2;
      orto.left = (-H / 2) * persp.aspect;
      orto.right = (H / 2) * persp.aspect;
      const yon = persp.position.clone().sub(kontroller.target).normalize();
      orto.position.copy(kontroller.target).addScaledVector(yon, 400);
      orto.lookAt(kontroller.target);
      orto.updateProjectionMatrix();
    },
  };
}
