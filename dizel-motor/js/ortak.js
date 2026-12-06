// Ortak renkler ve malzeme yardımcıları: tüm modeller bunları kullanır.
import * as THREE from "three";

export const RENK = {
  govde: "#c9ced3", // gümüş-gri gövde
  govdeKoyu: "#8e959c",
  plastik: "#2c2f33", // çamurluk kaplamaları, tamponlar
  cam: "#9cc7e0",
  lastik: "#1d1f22",
  jant: "#b9bec4",
  metal: "#9aa3ad",
  metalKoyu: "#5d656e",
  dokum: "#6f747a", // motor bloğu
  aluminyum: "#c4c9ce",
  bakir: "#c27c4a",
  yakit: "#e2b43a", // motorin
  hava: "#2b7de9", // soğuk hava
  sicak: "#f08a24", // sıkışmış sıcak hava
  alev: "#ff5a1f",
  egzoz: "#8b8f94",
  aksan: "#e4572e",
  far: "#fff4cf",
  stop: "#d23a2f",
};

/** Basit standart malzeme. saydam: 0–1 opaklık (verilirse saydam olur). */
export function mat(renk, { metal = 0, puruz = 0.6, saydam, isik } = {}) {
  const m = new THREE.MeshStandardMaterial({
    color: renk,
    metalness: metal,
    roughness: puruz,
    flatShading: true,
  });
  if (saydam !== undefined) {
    m.transparent = true;
    m.opacity = saydam;
    m.depthWrite = saydam > 0.95;
  }
  if (isik) {
    m.emissive = new THREE.Color(isik);
    m.emissiveIntensity = 0.8;
  }
  return m;
}

/** Nesneyi (ve alt mesh'lerini) vurgula: hafif turuncu parıltı. */
export function vurgula(nesne, aktif, guc = 0.45) {
  nesne.traverse((o) => {
    if (!o.isMesh || !o.material || !("emissive" in o.material)) return;
    if (o.userData._ilkEmissive === undefined) {
      o.userData._ilkEmissive = o.material.emissive.getHex();
      o.userData._ilkGuc = o.material.emissiveIntensity;
    }
    if (aktif) {
      o.material.emissive.set(RENK.aksan);
      o.material.emissiveIntensity = guc;
    } else {
      o.material.emissive.setHex(o.userData._ilkEmissive);
      o.material.emissiveIntensity = o.userData._ilkGuc;
    }
  });
}

/** Mesh oluştur ve gölge ayarla. */
export function mesh(geo, malzeme, konum = [0, 0, 0]) {
  const m = new THREE.Mesh(geo, malzeme);
  m.position.set(...konum);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
