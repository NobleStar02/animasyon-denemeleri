// Yakıt sistemi: depo, alçak basınç pompası, filtre, yüksek basınç pompası, ortak hat, enjektörler, hatlar.
import * as THREE from "three";
import { RENK, mat, vurgula, mesh } from "../ortak.js";
import { evre, evreIlerleme } from "../mantik/motor.js";
import { parcaMontaj } from "../mantik/montaj.js";

const SIL_Z = [-0.27, -0.09, 0.09, 0.27];
const RAY = { x: 1.72, y: 1.12, z0: -0.36, z1: 0.36 };

/** z ekseni boyunca uzanan silindir geometrisi. */
const zSilindir = (r, uzun, seg = 10) => new THREE.CylinderGeometry(r, r, uzun, seg).rotateX(Math.PI / 2);

/** Noktalardan CatmullRom yolu; n örnek noktalı düz dizi döner. */
function yolOrnekle(noktalar, n) {
  const c = new THREE.CatmullRomCurve3(noktalar.map((p) => new THREE.Vector3(...p)), false, "centripetal");
  return { egri: c, nokta: c.getSpacedPoints(n) };
}

export function olustur({ telefon = false } = {}) {
  const grup = new THREE.Group();
  const parcalar = [];
  const ekle = (ad, nesne, aciklama, sira, ofset) => {
    grup.add(nesne);
    parcalar.push({ ad, nesne, aciklama, montajSirasi: sira, montajOfset: ofset, _yer: nesne.position.clone() });
  };

  const depoMat = mat(RENK.plastik, { puruz: 0.7 });
  const metal = mat(RENK.metal, { metal: 0.6, puruz: 0.4 });
  const koyu = mat(RENK.metalKoyu, { metal: 0.5, puruz: 0.5 });
  const sari = mat(RENK.yakit, { puruz: 0.5 });

  // Depo: yassı kutu, x[-0.9,0.1] y[0.18,0.38] z[-0.6,0.4]
  const depo = new THREE.Group();
  depo.add(mesh(new THREE.BoxGeometry(1.0, 0.2, 1.0), depoMat, [-0.4, 0.28, -0.1]));
  depo.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 8), koyu, [-0.7, 0.395, 0.25])); // dolum ağzı
  ekle("Yakıt deposu", depo, "Yakıt deposu motorini taşır; aracın zemin altında, arka aksın önünde durur.", 20, [-0.5, -0.1, 0.9]);

  // Alçak basınç pompası (depo üstünde)
  const alcak = new THREE.Group();
  alcak.add(mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.08, 10), metal, [-0.2, 0.43, 0.2]));
  alcak.add(mesh(new THREE.BoxGeometry(0.06, 0.04, 0.06), koyu, [-0.2, 0.49, 0.2]));
  ekle("Alçak basınç pompası", alcak, "Alçak basınç pompası yakıtı depodan emip ≈3–5 bar ile filtreye ve yüksek basınç pompasına gönderir.", 21, [0, 1.0, 0.3]);

  // Yakıt filtresi
  const filtre = new THREE.Group();
  filtre.add(mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.2, 10), mat(RENK.aksan, { puruz: 0.6 }), [1.65, 0.5, 0.52]));
  filtre.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 10), koyu, [1.65, 0.615, 0.52]));
  ekle("Yakıt filtresi", filtre, "Yakıt filtresi suyu ve kirleticileri ayırır; enjektörleri aşınmaya karşı korur.", 22, [0.3, 0.8, 0.5]);

  // Yüksek basınç pompası (emme/ön tarafta, krank tarafından kayışla/zincirle tahrikli)
  const yb = new THREE.Group();
  yb.add(mesh(zSilindir(0.065, 0.14, 12), metal, [1.97, 0.78, -0.4]));
  yb.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 8), koyu, [1.97, 0.86, -0.4]));
  yb.add(mesh(zSilindir(0.04, 0.03, 8), mat(RENK.aksan), [1.97, 0.78, -0.48])); // tahrik dişlisi
  ekle("Yüksek basınç pompası", yb, "Krank miline bağlı yüksek basınç pompası yakıtı ortak hatta ≈1600–2000 bar'a sıkıştırır.", 23, [0.8, 0.5, -0.4]);

  // Ortak hat
  const ray = new THREE.Group();
  ray.add(mesh(zSilindir(0.028, RAY.z1 - RAY.z0, 10), mat(RENK.aluminyum, { metal: 0.7, puruz: 0.35 }), [RAY.x, RAY.y, 0]));
  ekle("Ortak hat (common rail)", ray, "Ortak hat tüm enjektörlere ortak, sabit yüksek basınç sağlar; Rifter 1.5'te ≈1750 bar'a ulaşır.", 24, [0.3, 1.0, 0]);

  // Enjektörler: ray → silindir kapağına
  const injUc = [];
  SIL_Z.forEach((z, i) => {
    const g = new THREE.Group();
    g.add(mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.1, 8), metal, [RAY.x, 1.05, z]));
    g.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.04, 8), koyu, [RAY.x, 1.1, z]));
    const uc = mesh(new THREE.CylinderGeometry(0.01, 0.005, 0.05, 8), new THREE.MeshBasicMaterial({ color: 0x3a3a3a }), [RAY.x, 0.98, z]);
    uc.userData.uc = true;
    g.add(uc);
    injUc.push(uc);
    ekle(`Enjektör ${i + 1}`, g, "Enjektör, ray basıncındaki yakıtı elektronik komutla çok kısa darbelerle silindire püskürtür.", 25 + i, [0.15 * (i - 1.5), 0.9 + 0.1 * i, 0.4]);
  });

  // Yakıt hatları: depodan zemin altından öne, filtre → YB pompa → ray
  const ana = yolOrnekle([
    [-0.2, 0.45, 0.2], [0.1, 0.4, 0.22], [0.5, 0.21, 0.2], [1.0, 0.2, 0.2], [1.4, 0.26, 0.4],
    [1.65, 0.38, 0.52], [1.65, 0.62, 0.52], [1.92, 0.68, 0.35], [1.96, 0.7, 0.0], [1.96, 0.72, -0.3],
    [1.97, 0.78, -0.4], [1.97, 1.05, -0.4], [1.8, 1.12, -0.38], [RAY.x, RAY.y, RAY.z0],
  ], 220);
  const dallar = SIL_Z.map((z) => yolOrnekle([[RAY.x, RAY.y, RAY.z0], [RAY.x, RAY.y, (RAY.z0 + z) / 2], [RAY.x, RAY.y, z], [RAY.x, 1.0, z]], 40));
  const hatlar = new THREE.Group();
  hatlar.add(mesh(new THREE.TubeGeometry(ana.egri, 140, 0.013, 5, false), mat("#3b3f44", { puruz: 0.5 })));
  ekle("Yakıt hatları", hatlar, "Yakıt hatları depodan aracın altından geçip motora gider; ray tarafı ≈1750 bar'a dayanıklı çelik borudur.", 29, [-0.4, 0.4, 0.5]);

  // Parçacıklar
  const N = telefon ? 60 : 120;
  const ND = telefon ? 8 : 16; // dal başına
  const toplam = N + ND * 4;
  const pos = new Float32Array(toplam * 3);
  const faz = new Float32Array(toplam);
  const yolNo = new Uint8Array(toplam);
  for (let i = 0; i < toplam; i++) {
    if (i < N) { yolNo[i] = 0; faz[i] = i / N; } else { const d = Math.floor((i - N) / ND); yolNo[i] = 1 + d; faz[i] = ((i - N) % ND) / ND; }
  }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: RENK.yakit, size: 0.035, sizeAttenuation: true }));
  pts.frustumCulled = false;
  pts.visible = false;
  grup.add(pts);
  const yollar = [ana.nokta, ...dallar.map((d) => d.nokta)];
  const ornek = (dizi, u, o) => {
    const f = u * (dizi.length - 1), k = Math.min(dizi.length - 2, Math.floor(f)), a = f - k;
    const p = dizi[k], q = dizi[k + 1];
    o[0] = p.x + (q.x - p.x) * a; o[1] = p.y + (q.y - p.y) * a; o[2] = p.z + (q.z - p.z) * a;
  };

  let akis = 0;
  const gecici = [0, 0, 0];
  const onceki = new Set();
  const glow = new THREE.Color();
  const sondu = new THREE.Color(0x3a3a3a), parlak = new THREE.Color(0xfff2b0);

  function guncelle(d) {
    const dt = Number.isFinite(d.dt) ? d.dt : 0;
    for (const p of parcalar) {
      const k = parcaMontaj(d.montaj, p.montajSirasi, d.montajToplam);
      p.nesne.position.set(p._yer.x + (1 - k) * p.montajOfset[0], p._yer.y + (1 - k) * p.montajOfset[1], p._yer.z + (1 - k) * p.montajOfset[2]);
      const v = d.vurgu.has(p.ad);
      if (v !== onceki.has(p.ad)) { vurgula(p.nesne, v); v ? onceki.add(p.ad) : onceki.delete(p.ad); }
    }
    // enjektör parlaması: kendi silindiri iş evresine girerken
    injUc.forEach((uc, i) => {
      const s = i + 1;
      const g = evre(s, d.krankAci) === "is" ? Math.max(0, 1 - evreIlerleme(s, d.krankAci) / 0.08) : 0;
      glow.copy(sondu).lerp(parlak, g);
      uc.material.color.copy(glow);
    });
    // parçacıklar
    const gorunur = (d.vurgu.has("Yakıt hatları") || d.vurgu.has("Ortak hat (common rail)")) && d.montaj >= 1;
    pts.visible = gorunur;
    if (!gorunur) return;
    akis = (akis + dt * (0.08 + 0.3 * (d.devir / 4500) * (0.5 + d.gaz))) % 1;
    for (let i = 0; i < toplam; i++) {
      ornek(yollar[yolNo[i]], (faz[i] + akis) % 1, gecici);
      pos[i * 3] = gecici[0]; pos[i * 3 + 1] = gecici[1]; pos[i * 3 + 2] = gecici[2];
    }
    pg.attributes.position.needsUpdate = true;
  }

  return { grup, parcalar, guncelle };
}
