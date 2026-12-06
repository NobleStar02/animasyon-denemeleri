// Turbo, hava ve egzoz yolu: manifoldlar, turbo, ara soğutucu, egzoz hattı, partikül filtresi.
import * as THREE from "three";
import { RENK, mat, vurgula, mesh } from "../ortak.js";
import { parcaMontaj } from "../mantik/montaj.js";

const SIL_Z = [-0.27, -0.09, 0.09, 0.27];
const TURBO_Z = { t: 0.4, k: 0.53 }; // türbin / kompresör z konumu
const TURBO_XY = [1.28, 0.86];
const ADLAR = ["Turbo türbini", "Turbo kompresörü", "Ara soğutucu", "Emme manifoldu", "Egzoz manifoldu", "Egzoz hattı", "Partikül filtresi"];

const zSilindir = (r, uzun, seg = 10) => new THREE.CylinderGeometry(r, r, uzun, seg).rotateX(Math.PI / 2);
const xSilindir = (r, uzun, seg = 10) => new THREE.CylinderGeometry(r, r, uzun, seg).rotateZ(Math.PI / 2);

function egri(noktalar) {
  return new THREE.CatmullRomCurve3(noktalar.map((p) => new THREE.Vector3(...p)), false, "centripetal");
}

/** Pervane çarkı: z ekseni etrafında dönen kanatlı disk. */
function cark(r, renk, kanat = 8) {
  const g = new THREE.Group();
  g.name = "cark";
  const m = mat(renk, { metal: 0.6, puruz: 0.4 });
  g.add(mesh(new THREE.CylinderGeometry(r * 0.25, r * 0.25, 0.03, 8).rotateX(Math.PI / 2), m));
  for (let i = 0; i < kanat; i++) {
    const k = mesh(new THREE.BoxGeometry(r * 0.75, r * 0.14, 0.02), m);
    const a = (i / kanat) * Math.PI * 2;
    k.position.set(Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6, 0);
    k.rotation.z = a;
    g.add(k);
  }
  return g;
}

export function olustur({ telefon = false } = {}) {
  const grup = new THREE.Group();
  const parcalar = [];
  const ekle = (ad, nesne, aciklama, sira, ofset) => {
    grup.add(nesne);
    parcalar.push({ ad, nesne, aciklama, montajSirasi: sira, montajOfset: ofset, _yer: nesne.position.clone() });
  };
  const dokum = mat("#4b4f55", { metal: 0.5, puruz: 0.5 });
  const sicakMetal = mat("#8a4a2a", { metal: 0.6, puruz: 0.45 });
  const alu = mat(RENK.aluminyum, { metal: 0.7, puruz: 0.35 });

  // Egzoz manifoldu: 4 kol + toplayıcı boru, motorun -x yüzü (x≈1.38)
  const em = new THREE.Group();
  SIL_Z.forEach((z) => {
    const kol = mesh(xSilindir(0.022, 0.12, 8), dokum, [1.4, 0.95, z]);
    const dik = mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.07, 8), dokum, [1.34, 0.92, z]);
    em.add(kol, dik);
  });
  em.add(mesh(zSilindir(0.032, 0.6, 8), dokum, [1.32, 0.88, 0.03]));
  ekle("Egzoz manifoldu", em, "Egzoz manifoldu dört silindirin yanmış gazını toplayıp turbo türbinine yönlendirir.", 30, [-0.6, 0.5, 0]);

  // Turbo türbini (sıcak taraf)
  const turbin = new THREE.Group();
  turbin.add(mesh(zSilindir(0.075, 0.1, 10), sicakMetal, [TURBO_XY[0], TURBO_XY[1], TURBO_Z.t]));
  const tc = cark(0.055, "#c9a68f");
  tc.position.set(TURBO_XY[0], TURBO_XY[1], TURBO_Z.t);
  turbin.add(tc);
  turbin.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.1, 8), sicakMetal, [TURBO_XY[0], TURBO_XY[1] - 0.09, TURBO_Z.t]));
  ekle("Turbo türbini", turbin, "Turbo türbini egzoz gazının enerjisiyle ≈100.000+ d/d dönerek kompresörü sürer.", 31, [-0.7, 0.6, 0.3]);

  // Turbo kompresörü (soğuk taraf, aynı mil)
  const komp = new THREE.Group();
  komp.add(mesh(zSilindir(0.07, 0.07, 10), alu, [TURBO_XY[0], TURBO_XY[1], TURBO_Z.k]));
  komp.add(mesh(zSilindir(0.015, 0.1, 6), mat(RENK.metalKoyu, { metal: 0.6 }), [TURBO_XY[0], TURBO_XY[1], (TURBO_Z.t + TURBO_Z.k) / 2]));
  komp.add(mesh(zSilindir(0.04, 0.06, 8), alu, [TURBO_XY[0], TURBO_XY[1], TURBO_Z.k + 0.06]));
  const kc = cark(0.05, RENK.aluminyum);
  kc.position.set(TURBO_XY[0], TURBO_XY[1], TURBO_Z.k);
  komp.add(kc);
  ekle("Turbo kompresörü", komp, "Kompresör aynı milde dönerek havayı ≈1,5–2 bar'a sıkıştırır; hava ısınır.", 32, [-0.4, 0.7, 0.6]);

  // Ara soğutucu (ön tampon arkası)
  const ara = new THREE.Group();
  ara.add(mesh(new THREE.BoxGeometry(0.07, 0.3, 1.3), alu, [2.05, 0.45, 0]));
  for (let i = 0; i < 6; i++) ara.add(mesh(new THREE.BoxGeometry(0.075, 0.012, 1.24), mat(RENK.metalKoyu), [2.05, 0.34 + i * 0.045, 0]));
  ekle("Ara soğutucu", ara, "Ara soğutucu sıkıştırmayla ısınan havayı soğutur; yoğunlaşan hava silindire daha çok oksijen taşır.", 33, [0.5, 0, 0]);

  // Emme manifoldu
  const emme = new THREE.Group();
  emme.add(mesh(zSilindir(0.05, 0.66, 10), mat(RENK.plastik, { puruz: 0.6 }), [1.88, 0.9, 0]));
  SIL_Z.forEach((z) => emme.add(mesh(xSilindir(0.02, 0.1, 8), mat(RENK.plastik), [1.82, 0.93, z])));
  emme.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.2, 8), mat(RENK.plastik), [1.9, 0.78, -0.62]));
  ekle("Emme manifoldu", emme, "Emme manifoldu soğutulmuş sıkıştırılmış havayı dört silindire eşit dağıtır.", 34, [0.8, 0.4, 0]);

  // Egzoz hattı: türbinden aşağı, zemin altından x=-2.2'ye
  const egzYolu = egri([
    [TURBO_XY[0], 0.8, TURBO_Z.t], [1.28, 0.5, 0.45], [1.18, 0.28, 0.54], [1.0, 0.22, 0.55],
    [0.0, 0.22, 0.55], [-1.0, 0.22, 0.55], [-2.2, 0.22, 0.55],
  ]);
  const eh = new THREE.Group();
  eh.add(mesh(new THREE.TubeGeometry(egzYolu, 80, 0.035, 8, false), mat("#5a5e63", { metal: 0.5, puruz: 0.5 })));
  eh.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.25, 10).rotateZ(Math.PI / 2), mat("#6b6f74", { metal: 0.6 }), [-1.9, 0.22, 0.55])); // susturucu
  ekle("Egzoz hattı", eh, "Egzoz hattı gazı türbinden alıp partikül filtresi ve susturucudan geçirerek arkaya atar.", 35, [-0.5, -0.1, 0.35]);

  // Partikül filtresi (DPF)
  const dpf = new THREE.Group();
  dpf.add(mesh(xSilindir(0.095, 0.4, 12), mat("#7d8288", { metal: 0.5, puruz: 0.5 }), [0.9, 0.24, 0.55]));
  dpf.add(mesh(xSilindir(0.1, 0.03, 12), mat(RENK.aksan), [0.72, 0.24, 0.55]));
  dpf.add(mesh(xSilindir(0.1, 0.03, 12), mat(RENK.aksan), [1.08, 0.24, 0.55]));
  ekle("Partikül filtresi", dpf, "Dizel partikül filtresi egzozdaki is parçacıklarını tutar; zamanla yakılarak temizlenir.", 36, [0, -0.1, 0.4]);

  // Parçacık yolları (birleşik örneklem)
  const birlestir = (egriler, ornek) => {
    const sonuc = [], sinirlar = [];
    for (const e of egriler) {
      const p = e.getSpacedPoints(ornek);
      if (sonuc.length) p.shift();
      sonuc.push(...p);
      sinirlar.push(sonuc.length - 1);
    }
    return { nokta: sonuc, sinirlar };
  };
  const hava = birlestir([
    egri([[1.28, 0.95, 0.85], [1.28, 0.9, 0.7], [TURBO_XY[0], TURBO_XY[1], TURBO_Z.k]]), // kompresör girişi
    egri([[TURBO_XY[0], TURBO_XY[1], TURBO_Z.k], [1.34, 0.76, 0.6], [1.5, 0.6, 0.68], [1.8, 0.5, 0.68], [2.0, 0.45, 0.66]]), // kompresör çıkışı → ara soğutucu
    egri([[2.0, 0.45, 0.66], [2.05, 0.45, 0.3], [2.05, 0.45, -0.3], [2.0, 0.45, -0.66]]), // ara soğutucu içi
    egri([[2.0, 0.45, -0.66], [1.92, 0.7, -0.64], [1.9, 0.78, -0.62], [1.88, 0.9, -0.3], [1.88, 0.9, 0.3]]), // emme manifolduna
  ], telefon ? 20 : 40);
  const egz = birlestir([
    egri([[1.42, 0.95, -0.27], [1.34, 0.9, -0.2], [1.32, 0.88, 0.0], [1.3, 0.87, 0.3], [TURBO_XY[0], TURBO_XY[1], TURBO_Z.t]]),
    egzYolu,
  ], telefon ? 30 : 60);

  const NH = telefon ? 60 : 120, NE = telefon ? 50 : 100;
  const havaPos = new Float32Array(NH * 3), havaRenk = new Float32Array(NH * 3), havaFaz = new Float32Array(NH);
  const egzPos = new Float32Array(NE * 3), egzFaz = new Float32Array(NE);
  const egzSap = new Float32Array(NE * 3);
  for (let i = 0; i < NH; i++) havaFaz[i] = i / NH;
  for (let i = 0; i < NE; i++) { egzFaz[i] = i / NE; for (let k = 0; k < 3; k++) egzSap[i * 3 + k] = (Math.sin(i * 12.9898 + k * 78.233) * 0.5) * 0.02; }
  const hg = new THREE.BufferGeometry();
  hg.setAttribute("position", new THREE.BufferAttribute(havaPos, 3));
  hg.setAttribute("color", new THREE.BufferAttribute(havaRenk, 3));
  const hp = new THREE.Points(hg, new THREE.PointsMaterial({ size: 0.03, vertexColors: true, sizeAttenuation: true }));
  const eg = new THREE.BufferGeometry();
  eg.setAttribute("position", new THREE.BufferAttribute(egzPos, 3));
  const ep = new THREE.Points(eg, new THREE.PointsMaterial({ color: RENK.egzoz, size: 0.032, sizeAttenuation: true }));
  for (const p of [hp, ep]) { p.frustumCulled = false; p.visible = false; grup.add(p); }

  const soguk = new THREE.Color(RENK.hava), sicak = new THREE.Color(RENK.sicak), c = new THREE.Color();
  const [s1, s2, s3] = hava.sinirlar; // kompresör, ara soğutucu girişi, ara soğutucu çıkışı
  const havaRengi = (idx) => {
    if (idx <= s1) return c.copy(soguk).lerp(sicak, Math.max(0, (idx - s1 * 0.7) / (s1 * 0.3))); // kompresörde ısınır
    if (idx <= s2) return c.copy(sicak);
    if (idx <= s3) return c.copy(sicak).lerp(soguk, (idx - s2) / (s3 - s2)); // ara soğutucuda soğur
    return c.copy(soguk);
  };
  const ornek = (dizi, u, i, hedef, sap) => {
    const f = u * (dizi.length - 1), k = Math.min(dizi.length - 2, Math.floor(f)), a = f - k;
    const p = dizi[k], q = dizi[k + 1];
    hedef[i * 3] = p.x + (q.x - p.x) * a + (sap ? sap[i * 3] : 0);
    hedef[i * 3 + 1] = p.y + (q.y - p.y) * a + (sap ? sap[i * 3 + 1] : 0);
    hedef[i * 3 + 2] = p.z + (q.z - p.z) * a + (sap ? sap[i * 3 + 2] : 0);
    return f;
  };

  let carkAci = 0, akis = 0;
  const m = { grup, parcalar, carkHizi: 0, guncelle };
  const onceki = new Set();

  function guncelle(d) {
    const dt = Number.isFinite(d.dt) ? d.dt : 0;
    for (const p of parcalar) {
      const k = parcaMontaj(d.montaj, p.montajSirasi, d.montajToplam);
      p.nesne.position.set(p._yer.x + (1 - k) * p.montajOfset[0], p._yer.y + (1 - k) * p.montajOfset[1], p._yer.z + (1 - k) * p.montajOfset[2]);
      const v = d.vurgu.has(p.ad);
      if (v !== onceki.has(p.ad)) { vurgula(p.nesne, v); v ? onceki.add(p.ad) : onceki.delete(p.ad); }
    }
    const yuk = d.devir * (0.5 + d.gaz);
    m.carkHizi = yuk * 0.05; // rad/sn (görsel)
    carkAci = (carkAci + m.carkHizi * dt) % (Math.PI * 2);
    tc.rotation.z = carkAci;
    kc.rotation.z = carkAci;

    const gorunur = d.bolum === 5 || ADLAR.some((a) => d.vurgu.has(a));
    hp.visible = ep.visible = gorunur && d.montaj >= 1;
    if (!hp.visible) return;
    akis = (akis + dt * 0.35 * (yuk / (4500 * 1.5)) + dt * 0.03) % 1;
    for (let i = 0; i < NH; i++) {
      const f = ornek(hava.nokta, (havaFaz[i] + akis) % 1, i, havaPos);
      havaRengi(f);
      havaRenk[i * 3] = c.r; havaRenk[i * 3 + 1] = c.g; havaRenk[i * 3 + 2] = c.b;
    }
    for (let i = 0; i < NE; i++) ornek(egz.nokta, (egzFaz[i] + akis) % 1, i, egzPos, egzSap);
    hg.attributes.position.needsUpdate = true;
    hg.attributes.color.needsUpdate = true;
    eg.attributes.position.needsUpdate = true;
  }
  return m;
}
