// Dört silindirli enine dizel motor: blok (yarı saydam), krank, biyel, piston, kapak, supap, eksantrik.
// Yerel koordinatlar blok merkezine göredir; grup (1.62, 0.78, 0) konumundadır.
import * as THREE from "three";
import { RENK, mat, mesh } from "../ortak.js";
import { FAZ, pistonKonumu, evre, evreIlerleme } from "../mantik/motor.js";
import { parcaMontaj } from "../mantik/montaj.js";

const DER = Math.PI / 180;
const ZS = [-0.27, -0.09, 0.09, 0.27]; // silindir 1..4
const R = 0.04; // krank yarıçapı (strok 0.08)
const BIYEL = 0.135;
const YK = -0.16; // krank ekseni (yerel) → dünya y ≈ 0.62
const YUST = 0.105; // yanma odası tavanı (kapak tabanı)
const YPIN_UON = YK + R + BIYEL; // piston pimi ÜÖN yüksekliği
const PISTON_R = 0.0375;
const PISTON_TEPE = 0.05; // pimden piston tepesine
const SUPAP_YOL = 0.012;
const KAPAK_ORTA = 0.18;
const CAM_Y = 0.19;
const MERKEZ = [1.62, 0.78, 0];

// z eksenine yatık silindir geometrisi
function zSilindir(r, uzun, seg = 14) {
  const g = new THREE.CylinderGeometry(r, r, uzun, seg);
  g.rotateX(Math.PI / 2);
  return g;
}
const yer = (m, x, y, z) => m.position.set(x, y, z);

export function olustur({ telefon = false } = {}) {
  const grup = new THREE.Group();
  grup.position.set(...MERKEZ);
  const parcalar = [];
  const dinamik = []; // { nesne, taban: Vector3 } montaj ofsetli konum
  const ekle = (ad, nesne, aciklama, montajSirasi, montajOfset, taban) => {
    nesne.name = ad;
    grup.add(nesne);
    const p = { ad, nesne, aciklama, montajSirasi, montajOfset };
    parcalar.push(p);
    p.taban = taban ? taban.clone() : nesne.position.clone();
    return p;
  };

  const mDokum = () => mat(RENK.dokum, { metal: 0.3, puruz: 0.7, saydam: 0.28 });
  const mMetal = mat(RENK.metal, { metal: 0.6, puruz: 0.4 });
  const mKoyu = mat(RENK.metalKoyu, { metal: 0.5, puruz: 0.5 });
  const mAlu = mat(RENK.aluminyum, { metal: 0.5, puruz: 0.4 });

  // --- Motor bloğu ---
  const blok = new THREE.Group();
  blok.add(mesh(new THREE.BoxGeometry(0.4, 0.365, 0.75), mDokum(), [0, -0.0775, 0]));
  blok.position.set(0, 0, 0);
  ekle("Motor bloğu", blok,
    "Dökme demir blok: dört silindir ve karter, yarı saydam gösterilir ki içindeki pistonlar görünsün.",
    0, [0.5, 0.4, 0.5]);

  // --- Krank mili ---
  const krank = new THREE.Group();
  krank.add(mesh(zSilindir(0.016, 0.76), mMetal, [0, 0, -0.01]));
  const burun = mesh(zSilindir(0.022, 0.03), mKoyu, [0, 0, 0.375]);
  krank.add(burun);
  const pimGeo = zSilindir(0.017, 0.05);
  const bagGeo = new THREE.BoxGeometry(0.03, 0.07, 0.014);
  const agirGeo = new THREE.BoxGeometry(0.05, 0.05, 0.014);
  ZS.forEach((z, i) => {
    const faz = -FAZ[i === 0 ? 1 : i === 1 ? 2 : i === 2 ? 3 : 4] * DER;
    const sx = -Math.sin(faz), cy = Math.cos(faz);
    krank.add(mesh(pimGeo, mMetal, [R * sx, R * cy, z]));
    for (const dz of [-0.032, 0.032]) {
      const bag = mesh(bagGeo, mKoyu, [R * sx * 0.5, R * cy * 0.5, z + dz]);
      bag.rotation.z = faz;
      krank.add(bag);
      const agir = mesh(agirGeo, mKoyu, [-R * sx * 1.1, -R * cy * 1.1, z + dz]);
      agir.rotation.z = faz;
      krank.add(agir);
    }
  });
  krank.position.set(0, YK, 0);
  ekle("Krank mili", krank,
    "Pistonların doğrusal hareketini dönmeye çevirir; 720°'lik çevrimde 2 tur atar (ateşleme sırası 1-3-4-2).",
    1, [-0.8, 0.3, 0.9]);

  // --- Biyeller ve pistonlar ---
  const biyeller = [];
  const pistonlar = [];
  const biyelGeo = new THREE.BoxGeometry(0.014, BIYEL, 0.012);
  const gozGeo = zSilindir(0.016, 0.016, 10);
  const gomlekGeo = new THREE.CylinderGeometry(PISTON_R, PISTON_R, 0.07, 18);
  const segmanGeo = new THREE.CylinderGeometry(PISTON_R + 0.001, PISTON_R + 0.001, 0.004, 18);
  const piPimGeo = zSilindir(0.008, 0.05, 8);
  const mPiston = mat(RENK.aluminyum, { metal: 0.6, puruz: 0.35 });
  const mSegman = mat(RENK.metalKoyu, { metal: 0.6, puruz: 0.4 });
  for (let i = 0; i < 4; i++) {
    const biyel = new THREE.Group();
    biyel.add(mesh(biyelGeo, mMetal));
    biyel.add(mesh(gozGeo, mKoyu, [0, -BIYEL / 2, 0]));
    biyel.add(mesh(gozGeo, mKoyu, [0, BIYEL / 2, 0]));
    biyeller.push(biyel);
    ekle(`Biyel ${i + 1}`, biyel,
      `Biyel ${i + 1}: pistonu krank piminə bağlar; ≈135 mm boyunda, salınarak hareket eder.`.replace("piminə", "pimine"),
      2 + i, [0.3 * (i - 1.5), 0.7, 0.9], new THREE.Vector3(0, 0, ZS[i]));

    const piston = new THREE.Group();
    piston.add(mesh(gomlekGeo, mPiston, [0, 0.015, 0]));
    for (const dy of [0.04, 0.032, 0.024]) piston.add(mesh(segmanGeo, mSegman, [0, dy, 0]));
    piston.add(mesh(piPimGeo, mKoyu));
    pistonlar.push(piston);
    ekle(`Piston ${i + 1}`, piston,
      `Piston ${i + 1}: yanma basıncını biyele iletir; strok modelde ≈80 mm (temsilî).`,
      6 + i, [0.25 * (i - 1.5), 1.0, 0.7], new THREE.Vector3(0, YPIN_UON, ZS[i]));
  }

  // --- Silindir kapağı (yarı saydam: içindeki supap ve eksantrik görünsün) ---
  const kapak = new THREE.Group();
  kapak.add(mesh(new THREE.BoxGeometry(0.38, 0.15, 0.72), mat(RENK.aluminyum, { metal: 0.4, puruz: 0.5, saydam: 0.32 }), [0, KAPAK_ORTA, 0]));
  const kapakKapak = mesh(new THREE.BoxGeometry(0.3, 0.02, 0.66), mat(RENK.aluminyum, { metal: 0.4, puruz: 0.5, saydam: 0.5 }), [0, 0.265, 0]);
  kapak.add(kapakKapak);
  ekle("Silindir kapağı", kapak,
    "Silindirlerin üstünü kapatır; supapları, eksantrik milini ve kızdırma bujilerini taşır.",
    11, [0, 1.2, 0]);

  // --- Supaplar ---
  const supapGeo = new THREE.CylinderGeometry(0.003, 0.003, 0.07, 6);
  const tablaGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.005, 12);
  const supapGrup = (ad, x, aciklama, sira, ofset) => {
    const g = new THREE.Group();
    const tekler = ZS.map((z) => {
      const s = new THREE.Group();
      s.add(mesh(supapGeo, mMetal, [0, 0.035, 0]));
      s.add(mesh(tablaGeo, mKoyu, [0, 0, 0]));
      s.position.set(x, YUST + 0.003, z);
      g.add(s);
      return s;
    });
    ekle(ad, g, aciklama, sira, ofset, new THREE.Vector3(0, 0, 0));
    return tekler;
  };
  const emmeSup = supapGrup("Emme supapları", 0.025,
    "Emme zamanında hava girişini açar; supaplar krankın yarı hızında dönen eksantrik milince kumanda edilir.",
    12, [0.8, 0.8, 0.4]);
  const egzSup = supapGrup("Egzoz supapları", -0.025,
    "Egzoz zamanında yanmış gazı silindirden dışarı bırakır; emme supaplarıyla aynı eksantrik mili düzeninde çalışır.",
    13, [-0.8, 0.8, 0.4]);

  // --- Eksantrik mili (iki mil, yarım hızda) ---
  const cam = new THREE.Group();
  const camEmme = new THREE.Group();
  const camEgz = new THREE.Group();
  camEmme.position.set(0.025, CAM_Y, 0);
  camEgz.position.set(-0.025, CAM_Y, 0);
  const milGeo = zSilindir(0.007, 0.7, 8);
  camEmme.add(mesh(milGeo, mMetal));
  camEgz.add(mesh(milGeo, mMetal));
  const kamGeo = new THREE.BoxGeometry(0.016, 0.034, 0.012);
  kamGeo.translate(0, -0.006, 0); // dönmeyen konumda aşağı bakan kam
  for (let i = 0; i < 4; i++) {
    const f = FAZ[[1, 2, 3, 4][i]];
    // supapın tam açık olduğu çevrim açısı: emme 450°, egzoz 270° (evre ortası)
    for (const [mil, orta] of [[camEmme, 450], [camEgz, 270]]) {
      const a = Math.PI - ((orta + f) / 2) * DER; // dönüş ρ + a = π → aşağı
      const k = mesh(kamGeo, mKoyu, [0, 0, ZS[i]]);
      // kam yerel +y'ye bakar; aşağı için π ile başla
      k.rotation.z = a + Math.PI;
      mil.add(k);
    }
  }
  cam.add(camEmme, camEgz);
  ekle("Eksantrik mili", cam,
    "Supapları açıp kapatır; krank milinin yarı hızında döner, çünkü supaplar çevrimde (720°) bir kez açılır.",
    14, [0, 1.0, -0.8], new THREE.Vector3(0, 0, 0));

  // --- Kızdırma bujileri ---
  const buji = new THREE.Group();
  const bujiGeo = new THREE.CylinderGeometry(0.004, 0.004, 0.14, 6);
  const bujiBas = new THREE.CylinderGeometry(0.009, 0.009, 0.02, 8);
  const mBuji = mat(RENK.metal, { metal: 0.6, puruz: 0.4 });
  const mBujiUc = mat(RENK.bakir, { metal: 0.3, puruz: 0.5 });
  ZS.forEach((z) => {
    buji.add(mesh(bujiGeo, mBuji, [0, YUST + 0.05, z + 0.022]));
    buji.add(mesh(bujiBas, mBujiUc, [0, 0.265, z + 0.022]));
  });
  ekle("Kızdırma bujileri", buji,
    "Yalnızca soğuk çalıştırmada yanma odasını ön ısıtır; dizelde ateşleme sıkıştırma ısısıyla olur.",
    15, [0, 1.3, 0.3], new THREE.Vector3(0, 0, 0));

  // --- Volan (şanzıman tarafı z ≈ -0.42) ---
  const volan = new THREE.Group();
  const disk = new THREE.CylinderGeometry(0.17, 0.17, 0.04, 28);
  disk.rotateX(Math.PI / 2);
  volan.add(mesh(disk, mat(RENK.metalKoyu, { metal: 0.5, puruz: 0.5 })));
  const taç = new THREE.CylinderGeometry(0.175, 0.175, 0.016, 28);
  taç.rotateX(Math.PI / 2);
  volan.add(mesh(taç, mKoyu, [0, 0, -0.008]));
  const delik = zSilindir(0.02, 0.046, 10);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    volan.add(mesh(delik, mat(RENK.metal, { metal: 0.5, puruz: 0.5 }), [Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0]));
  }
  volan.position.set(0, YK, -0.42);
  ekle("Volan", volan,
    "Krank milinin dönüşünü düzgünleştirir ve gücü debriyaj ile şanzımana aktarır; şanzıman tarafındadır.",
    16, [0, 0.4, -1.0]);

  // --- Silindir içi gaz hacimleri ---
  const gazGrup = new THREE.Group();
  const gazGeo = new THREE.CylinderGeometry(PISTON_R - 0.002, PISTON_R - 0.002, 1, 16, 1);
  gazGeo.translate(0, 0.5, 0);
  const gazlar = ZS.map((z) => {
    const m = new THREE.MeshStandardMaterial({
      color: RENK.hava, transparent: true, opacity: 0.45, depthWrite: false,
      emissive: new THREE.Color(RENK.hava), emissiveIntensity: 0.15, flatShading: true,
    });
    const g = new THREE.Mesh(gazGeo, m);
    g.position.set(0, 0, z);
    gazGrup.add(g);
    return g;
  });
  grup.add(gazGrup);
  let isik = null;
  if (!telefon) {
    isik = new THREE.PointLight(RENK.alev, 0, 0.9, 2);
    grup.add(isik);
  }

  const RENK_EVRE = {
    emme: new THREE.Color(RENK.hava),
    sikistirma: new THREE.Color(RENK.sicak),
    is: new THREE.Color(RENK.alev),
    egzoz: new THREE.Color(RENK.egzoz),
  };
  const sil = [1, 2, 3, 4];
  const ofsetGecici = new THREE.Vector3();

  function guncelle(durum) {
    const ka = Number.isFinite(durum.krankAci) ? durum.krankAci : 0;
    const montaj = Number.isFinite(durum.montaj) ? durum.montaj : 1;
    const toplam = durum.montajToplam || 65;
    const kOf = new Map();
    for (const p of parcalar) kOf.set(p, 1 - parcaMontaj(montaj, p.montajSirasi, toplam));

    // dönen parçalar
    krank.rotation.z = ka * DER;
    volan.rotation.z = ka * DER;
    cam.rotation.z = 0;
    camEmme.rotation.z = (ka / 2) * DER;
    camEgz.rotation.z = (ka / 2) * DER;

    // piston, biyel
    for (let i = 0; i < 4; i++) {
      const no = sil[i];
      const aci = ka - FAZ[no];
      const pinY = YPIN_UON - pistonKonumu(((aci % 720) + 720) % 720);
      const th = aci * DER;
      pistonlar[i].position.set(0, pinY, ZS[i]);
      // krank pimi (üst grup: krank dönüşü + faz)
      const px = -R * Math.sin(th);
      const py = YK + R * Math.cos(th);
      const dx = 0 - px;
      const dy = pinY - py;
      const b = biyeller[i];
      b.position.set((px + 0) / 2, (py + pinY) / 2, ZS[i]);
      b.rotation.z = Math.atan2(-dx, dy);
      const uz = Math.hypot(dx, dy);
      b.scale.y = uz / BIYEL;
      // gaz hacmi
      const tepe = pinY + PISTON_TEPE;
      const g = gazlar[i];
      g.position.y = tepe;
      g.scale.y = Math.max(0.001, YUST - tepe);
    }

    // supaplar
    for (let i = 0; i < 4; i++) {
      const e = evre(sil[i], ka);
      const ilerleme = evreIlerleme(sil[i], ka);
      const inme = SUPAP_YOL * Math.sin(Math.PI * ilerleme);
      emmeSup[i].position.y = YUST + 0.003 - (e === "emme" ? inme : 0);
      egzSup[i].position.y = YUST + 0.003 - (e === "egzoz" ? inme : 0);
    }

    // gaz renkleri ve yanma ışığı
    let isikGuc = 0;
    let isikZ = 0;
    for (let i = 0; i < 4; i++) {
      const e = evre(sil[i], ka);
      const ilr = evreIlerleme(sil[i], ka);
      const m = gazlar[i].material;
      m.color.copy(RENK_EVRE[e]);
      m.emissive.copy(RENK_EVRE[e]);
      if (e === "is") {
        const sonme = Math.pow(1 - ilr, 1.5);
        m.emissiveIntensity = 0.35 + 2.4 * sonme;
        m.opacity = 0.55;
        if (sonme > isikGuc) { isikGuc = sonme; isikZ = ZS[i]; }
      } else {
        m.emissiveIntensity = e === "sikistirma" ? 0.4 : 0.15;
        m.opacity = 0.4;
      }
    }
    if (isik) {
      isik.intensity = isikGuc * 0.5;
      isik.position.set(0, 0.05, isikZ);
    }

    // montaj konumu: taban + (1-k)·ofset
    for (const p of parcalar) {
      const k1 = kOf.get(p);
      const [ox, oy, oz] = p.montajOfset;
      const n = p.nesne;
      let tx, ty, tz;
      if (p.ad.startsWith("Piston ") || p.ad.startsWith("Biyel ")) {
        tx = n.position.x; ty = n.position.y; tz = n.position.z;
      } else {
        tx = p.taban.x; ty = p.taban.y; tz = p.taban.z;
      }
      // dinamik parçalarda konum her karede yeniden yazıldığı için ofset yalnızca bir kez eklenir
      n.position.set(tx + k1 * ox, ty + k1 * oy, tz + k1 * oz);
    }
    // gaz hacmi yalnızca blok tam yerindeyken görünür
    gazGrup.visible = kOf.get(parcalar[0]) < 0.001 && kOf.get(parcalar.find((p) => p.ad === "Piston 1")) < 0.001;
    if (isik) isik.visible = gazGrup.visible;
  }

  guncelle({ krankAci: 0, montaj: 1, montajToplam: 65 });
  return { grup, parcalar, guncelle };
}
