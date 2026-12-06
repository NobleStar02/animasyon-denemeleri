// Güç aktarma: debriyaj, şanzıman, diferansiyel, ön aks milleri.
import * as THREE from "three";
import { RENK, mat, vurgula, mesh } from "../ortak.js";
import { parcaMontaj } from "../mantik/montaj.js";

const zSilindir = (r, uzun, seg = 10) => new THREE.CylinderGeometry(r, r, uzun, seg).rotateX(Math.PI / 2);
const DEG = Math.PI / 180;
const ORAN = 1 / 12; // görsel şanzıman + diferansiyel oranı

export function olustur() {
  const grup = new THREE.Group();
  const parcalar = [];
  const ekle = (ad, nesne, aciklama, sira, ofset) => {
    grup.add(nesne);
    parcalar.push({ ad, nesne, aciklama, montajSirasi: sira, montajOfset: ofset, _yer: nesne.position.clone() });
  };
  const metal = mat(RENK.metal, { metal: 0.6, puruz: 0.4 });
  const koyu = mat(RENK.metalKoyu, { metal: 0.5, puruz: 0.5 });
  const dokum = mat(RENK.dokum, { metal: 0.3, puruz: 0.7 });
  const serit = new THREE.MeshStandardMaterial({ color: RENK.aksan, flatShading: true, roughness: 0.6 });

  // Debriyaj: volanın yanında, krank hızıyla döner
  const debriyaj = new THREE.Group();
  const dGovde = new THREE.Group();
  dGovde.position.set(1.62, 0.62, -0.48);
  dGovde.add(mesh(zSilindir(0.15, 0.05, 16), mat("#7a7f86", { metal: 0.5 })));
  dGovde.add(mesh(zSilindir(0.11, 0.03, 16), mat("#a05a35", { puruz: 0.8 }), [0, 0, -0.035])); // balata diski
  const ib = mesh(new THREE.BoxGeometry(0.1, 0.02, 0.06), serit, [0.1, 0, 0.0]);
  dGovde.add(ib);
  dGovde.userData.doner = true;
  debriyaj.add(dGovde);
  ekle("Debriyaj", debriyaj, "Debriyaj, volan ile şanzıman arasındaki tahriki keser ya da bağlar; vites değişimini mümkün kılar.", 40, [0, 0.3, -0.7]);

  // Şanzıman
  const sanziman = new THREE.Group();
  sanziman.add(mesh(new THREE.BoxGeometry(0.5, 0.36, 0.22), dokum, [1.55, 0.62, -0.62]));
  sanziman.add(mesh(new THREE.BoxGeometry(0.36, 0.1, 0.2), koyu, [1.55, 0.83, -0.62]));
  sanziman.add(mesh(zSilindir(0.04, 0.1, 8), metal, [1.8, 0.62, -0.62]));
  ekle("Şanzıman", sanziman, "Şanzıman, motor devrini vites oranlarıyla tork ve hıza çevirip tahriki diferansiyele iletir.", 41, [0, 0.4, -0.8]);

  // Diferansiyel
  const dif = new THREE.Group();
  dif.add(mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.2, 12).rotateZ(Math.PI / 2).rotateY(Math.PI / 2), dokum, [1.39, 0.33, -0.52]));
  dif.add(mesh(new THREE.SphereGeometry(0.09, 8, 6), metal, [1.39, 0.33, -0.52]));
  ekle("Diferansiyel", dif, "Diferansiyel torku iki ön tekerleğe dağıtır ve viraj dönerken tekerleklerin farklı hızda dönmesine izin verir.", 42, [0, -0.1, -0.8]);

  // Ön aks milleri: z=-0.62..-0.775 ve -0.42..+0.775
  const aks = new THREE.Group();
  const mil = (z0, z1) => {
    const g = new THREE.Group();
    g.position.set(1.39, 0.33, (z0 + z1) / 2);
    g.userData.doner = true;
    g.add(mesh(zSilindir(0.022, Math.abs(z1 - z0), 8), metal));
    for (let i = 0; i < 3; i++) g.add(mesh(new THREE.BoxGeometry(0.06, 0.012, 0.04), serit, [0.03, 0, (i - 1) * Math.abs(z1 - z0) * 0.3]));
    aks.add(g);
    return g;
  };
  const sag = mil(-0.775, -0.42);
  const sol = mil(-0.62, 0.775);
  // sağ mil dişlerin diğer ucunda; görünür dönüş için uç kaplinleri
  aks.add(mesh(zSilindir(0.04, 0.04, 8), koyu, [1.39, 0.33, 0.745]));
  aks.add(mesh(zSilindir(0.04, 0.04, 8), koyu, [1.39, 0.33, -0.745]));
  ekle("Ön aks milleri", aks, "Aks milleri diferansiyelden aldığı torku ön tekerleklere taşır; krank hızının yalnız ≈1/12'si dönüşte.", 43, [0.4, 0, 0.6]);
  void sag;

  const onceki = new Set();
  function guncelle(d) {
    for (const p of parcalar) {
      const k = parcaMontaj(d.montaj, p.montajSirasi, d.montajToplam);
      p.nesne.position.set(p._yer.x + (1 - k) * p.montajOfset[0], p._yer.y + (1 - k) * p.montajOfset[1], p._yer.z + (1 - k) * p.montajOfset[2]);
      const v = d.vurgu.has(p.ad);
      if (v !== onceki.has(p.ad)) { vurgula(p.nesne, v); v ? onceki.add(p.ad) : onceki.delete(p.ad); }
    }
    const a = d.motorCalisiyor || d.bolum === 6 ? d.krankAci : 0;
    dGovde.rotation.z = a * DEG;
    aks.traverse((o) => { if (o.userData.doner) o.rotation.z = a * ORAN * DEG; });
    // bölüm 6'da şeritler daha belirgin
    const belirgin = d.bolum === 6 && d.motorCalisiyor;
    serit.emissive.set(belirgin ? RENK.aksan : "#000000");
    serit.emissiveIntensity = belirgin ? 0.8 : 0;
  }
  return { grup, parcalar, guncelle };
}
