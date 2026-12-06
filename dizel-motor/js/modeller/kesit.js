// Bölüm 3: büyük tek silindir kesiti (dört zamanı öğreten ana sahne).
// Yerel eksenler: silindir ekseni y, krank mili z (kameraya doğru). Önü (+z yarısı) kesik.
import * as THREE from "three";
import { RENK, mat, mesh, vurgula } from "../ortak.js";
import { evre, evreIlerleme, pistonKonumu } from "../mantik/motor.js";

const PI = Math.PI;
const STROK = 0.5, BIYEL = 0.85, R = STROK / 2;
const KRANK_Y = -0.7; // krank ekseni (yerel) -> dünya y 0.5
const TDC_PIM = KRANK_Y + R + BIYEL; // piston pimi ÜÖN'de (0.4)
const KAPAK_ALT = 0.58; // yanma odası tavanı; ÜÖN'de piston üstü 0.50 -> ölü hacim 0.08
const PISTON_UST = 0.1; // pimden tepeye
const R_IC = 0.2, R_DIS = 0.27, R_PISTON = 0.195;
const PORT_UC = 0.62, PORT_Y = 0.655, SUPAP_X = 0.12;
const KESIT_RENGI = "#454a52"; // kesit (tarama) yüzeyi

const sar720 = (a) => (Number.isFinite(a) ? ((a % 720) + 720) % 720 : 0);
const sinirla01 = (x) => Math.min(1, Math.max(0, x));
const yumusat = (a, b, x) => {
  const k = sinirla01((x - a) / (b - a));
  return k * k * (3 - 2 * k);
};

// ---------------------------------------------------------------- saf bilgi
const ACIKLAMA = {
  emme: "Piston iner, emme supabından giren hava silindiri doldurur.",
  sikistirma: "Hava ≈16 kat sıkışır, ısısı yakıtı tutuşturacak kadar yükselir.",
  is: "Enjektör yakıt püskürtür, yakıt sıcak havada kendiliğinden tutuşup pistonu aşağı iter.",
  egzoz: "Piston yükselirken yanmış gaz egzoz supabından dışarı atılır.",
};
const ORAN_MAX = (STROK + 0.08) / 0.08; // temsilî hacim oranı (ÜÖN'de ölü hacim 0.08)

/** Tek silindirin (ateşleme fazı 0) anlık evresi, sıcaklığı (°C) ve basıncı (bar). */
export function kesitBilgisi(krankAci) {
  const a = sar720(krankAci);
  const ev = evre(1, a);
  const ip = evreIlerleme(1, a);
  let T, P;
  if (ev === "emme") {
    T = 30;
    P = 1;
  } else if (ev === "sikistirma") {
    const oran = (STROK + 0.08) / (pistonKonumu(a, STROK, BIYEL) + 0.08); // 1 … ORAN_MAX
    P = Math.pow(oran, Math.log(50) / Math.log(ORAN_MAX));
    T = 303 * Math.pow(oran, Math.log(873 / 303) / Math.log(ORAN_MAX)) - 273;
  } else if (ev === "is") {
    P = 5 + 145 * (1 - ip) * (1 - ip);
    T = 700 + 1300 * Math.pow(1 - ip, 1.5);
  } else {
    P = 1;
    T = 600 - 200 * ip;
  }
  return { evre: ev, sicaklikC: T, basincBar: P, aciklama: ACIKLAMA[ev] };
}

// ---------------------------------------------------------------- yardımcılar
let tohum = 12345;
const rastgele = () => ((tohum = (tohum * 1664525 + 1013904223) >>> 0) / 4294967296);

/** Yuvarlak, yumuşak kenarlı nokta dokusu (DOM gerektirmez). */
function noktaDokusu() {
  const n = 32, d = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const r = Math.hypot(x - 15.5, y - 15.5) / 15.5;
      const i = (y * n + x) * 4;
      d[i] = d[i + 1] = d[i + 2] = 255;
      d[i + 3] = r >= 1 ? 0 : Math.round(255 * Math.min(1, (1 - r) * 3));
    }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat);
  t.needsUpdate = true;
  return t;
}

const yarimSil = (r, h, kapali = true, seg = 24) => new THREE.CylinderGeometry(r, r, h, seg, 1, !kapali, PI / 2, PI); // arka (z<0) yarı
const zEkseni = (g) => g.rotateX(PI / 2);

/** z<0 tarafında duran kutu + önünde koyu kesit yüzeyi. */
function kesitKutu(grup, malzeme, hatch, x0, x1, y0, y1, z0, z1 = 0) {
  const k = mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), malzeme, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]);
  grup.add(k);
  if (z1 === 0) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), hatch);
    p.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0.002);
    grup.add(p);
  }
}

/** Düz kesit yüzeyi (z=0, +z'ye bakar). */
function kesitYuzey(grup, hatch, x0, x1, y0, y1) {
  const p = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), hatch);
  p.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0.002);
  grup.add(p);
}

// ---------------------------------------------------------------- model
export function olustur({ telefon = false } = {}) {
  const grup = new THREE.Group();
  grup.position.set(0, 1.2, 5);

  const hatch = mat(KESIT_RENGI, { puruz: 0.95 });
  const mDokum = mat(RENK.dokum, { metal: 0.3, puruz: 0.65 });
  const mIc = mat("#8c9298", { metal: 0.3, puruz: 0.5 });
  mIc.side = THREE.BackSide;
  const mKapak = mat("#7d838a", { metal: 0.3, puruz: 0.6 });
  const mAlu = mat(RENK.aluminyum, { metal: 0.6, puruz: 0.4 });
  const mCelik = mat(RENK.metal, { metal: 0.7, puruz: 0.35 });
  const mKoyu = mat(RENK.metalKoyu, { metal: 0.6, puruz: 0.5 });

  const parcalar = [];
  const ekle = (ad, nesne, aciklama) => {
    nesne.name = ad;
    grup.add(nesne);
    parcalar.push({ ad, nesne, aciklama, montajSirasi: 0, montajOfset: [0, 0, 0] });
    return nesne;
  };

  // --- Silindir (gömlek): arka yarı duvar + koyu kesit yüzeyleri
  const silindir = new THREE.Group();
  const GY0 = -0.42, GY1 = KAPAK_ALT, GH = GY1 - GY0, GYc = (GY0 + GY1) / 2;
  silindir.add(mesh(yarimSil(R_DIS, GH, false), mDokum, [0, GYc, 0]));
  silindir.add(mesh(yarimSil(R_IC, GH, false), mIc, [0, GYc, 0]));
  for (const s of [-1, 1]) kesitYuzey(silindir, hatch, s > 0 ? R_IC : -R_DIS, s > 0 ? R_DIS : -R_IC, GY0, GY1);
  // alt flanş (karterle birleşim)
  kesitKutu(silindir, mKoyu, hatch, -0.36, 0.36, GY0 - 0.05, GY0, -0.36, 0);
  ekle("Silindir", silindir, "Pistonun içinde gidip geldiği gövde; ön yarısı kesilerek içi gösterilir.");

  // --- Silindir kapağı: açık cepler = emme (+x) ve egzoz (-x) kanalları
  const kapak = new THREE.Group();
  kesitKutu(kapak, mKapak, hatch, -PORT_UC, PORT_UC, 0.73, 0.8, -0.34); // üst plaka
  kesitKutu(kapak, mKapak, hatch, -0.045, 0.045, KAPAK_ALT, 0.73, -0.34); // orta kolon (enjektör)
  kesitKutu(kapak, mKapak, null, -PORT_UC, PORT_UC, KAPAK_ALT, 0.8, -0.34, -0.28); // arka duvar
  for (const s of [-1, 1]) {
    // kanal tabanı (gömlek dışında kalan kısım)
    const x0 = s > 0 ? 0.27 : -PORT_UC, x1 = s > 0 ? PORT_UC : -0.27;
    kesitKutu(kapak, mKapak, hatch, x0, x1, KAPAK_ALT - 0.025, KAPAK_ALT, -0.34);
    // kanal ucu flanşı (arka yarı)
    kesitKutu(kapak, mKoyu, null, s > 0 ? PORT_UC : -PORT_UC - 0.03, s > 0 ? PORT_UC + 0.03 : -PORT_UC, KAPAK_ALT - 0.025, 0.8, -0.34, -0.28);
  }
  ekle("Silindir kapağı", kapak, "Silindirin üstünü kapatır; supapları, enjektörü ve emme/egzoz kanallarını taşır.");

  // --- Piston
  const piston = new THREE.Group();
  piston.add(mesh(yarimSil(R_PISTON, 0.3), mAlu, [0, -0.05, 0]));
  const pk = new THREE.Mesh(new THREE.PlaneGeometry(2 * R_PISTON, 0.3), mat("#7b828b", { puruz: 0.8 }));
  pk.position.set(0, -0.05, 0.002);
  piston.add(pk);
  for (const y of [0.07, 0.04]) piston.add(mesh(yarimSil(R_PISTON + 0.004, 0.012), mKoyu, [0, y, 0]));
  piston.add(mesh(zEkseni(new THREE.CylinderGeometry(0.032, 0.032, 0.17, 12)), mCelik));
  ekle("Piston", piston, "Yanma basıncıyla aşağı itilir; yukarı çıkarken havayı sıkıştırır.");

  // --- Biyel (grup orijini = krank pimi; +y ekseni piston piminin yönü)
  const biyel = new THREE.Group();
  biyel.add(mesh(new THREE.BoxGeometry(0.06, BIYEL - 0.12, 0.05), mCelik, [0, BIYEL / 2, 0]));
  biyel.add(mesh(zEkseni(new THREE.CylinderGeometry(0.075, 0.075, 0.09, 16)), mCelik));
  biyel.add(mesh(zEkseni(new THREE.CylinderGeometry(0.048, 0.048, 0.09, 12)), mCelik, [0, BIYEL, 0]));
  ekle("Biyel", biyel, "Pistonun doğrusal hareketini krank miline taşıyan çubuk.");

  // --- Krank (z ekseninde döner)
  const krank = new THREE.Group();
  krank.position.set(0, KRANK_Y, 0);
  krank.add(mesh(zEkseni(new THREE.CylinderGeometry(0.05, 0.05, 0.72, 12)), mCelik, [0, 0, 0.03]));
  for (const z of [-0.11, 0.11]) {
    krank.add(mesh(new THREE.BoxGeometry(0.12, R, 0.04), mCelik, [0, R / 2, z]));
    krank.add(mesh(zEkseni(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 12)), mCelik, [0, R, z]));
    krank.add(mesh(zEkseni(new THREE.CylinderGeometry(0.27, 0.27, 0.04, 20, 1, false, -PI / 3, (2 * PI) / 3)), mCelik, [0, 0, z]));
  }
  krank.add(mesh(zEkseni(new THREE.CylinderGeometry(0.035, 0.035, 0.26, 10)), mAlu, [0, R, 0]));
  krank.add(mesh(zEkseni(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 20)), mKoyu, [0, 0, -0.3])); // volan (arkada)
  const kasnak = mesh(zEkseni(new THREE.CylinderGeometry(0.09, 0.09, 0.05, 14)), mKoyu, [0, 0, 0.36]);
  krank.add(kasnak);
  krank.add(mesh(new THREE.BoxGeometry(0.03, 0.05, 0.06), mat(RENK.aksan, { puruz: 0.5 }), [0, 0.085, 0.37])); // dönüşü gösteren işaret
  ekle("Krank", krank, "Biyelin itişini dönme hareketine çevirir; bir çevrim krankın iki turudur.");

  // --- Supaplar
  const supapYap = (x, m) => {
    const g = new THREE.Group();
    g.position.set(x, 0, 0);
    g.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 8), m, [0, 0.75, 0]));
    g.add(mesh(new THREE.CylinderGeometry(0.058, 0.082, 0.022, 14), m, [0, KAPAK_ALT - 0.004, 0]));
    g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.025, 10), m, [0, 0.9, 0]));
    return g;
  };
  const emme = ekle("Emme supabı", supapYap(SUPAP_X, mat("#4f86c6", { metal: 0.6, puruz: 0.4 })), "Emme zamanında açılır ve havanın silindire girmesine izin verir.");
  const egzoz = ekle("Egzoz supabı", supapYap(-SUPAP_X, mat("#b8745a", { metal: 0.6, puruz: 0.4 })), "Egzoz zamanında açılır ve yanmış gazı dışarı bırakır.");

  // --- Enjektör
  const enj = new THREE.Group();
  enj.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 10), mKoyu, [0, 0.84, 0]));
  enj.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.16, 10), mCelik, [0, 0.66, 0]));
  enj.add(mesh(new THREE.CylinderGeometry(0.007, 0.02, 0.05, 10), mCelik, [0, 0.555, 0]));
  enj.add(mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.025, 6), mat(RENK.bakir, { metal: 0.5, puruz: 0.5 }), [0, 0.8, 0]));
  const yakitBoru = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.14, 8), mat(RENK.yakit, { puruz: 0.5 }), [0.07, 0.96, 0]);
  yakitBoru.rotation.z = PI / 2;
  enj.add(yakitBoru);
  ekle("Enjektör", enj, "Sıkıştırma sonunda sıcak havaya ince bir yakıt sisi püskürtür.");

  // --- Kızdırma bujisi (kolonun arkasında, yalnız ucu odada görünür)
  const buji = new THREE.Group();
  buji.position.set(0, 0, -0.15);
  buji.add(mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.2, 8), mKoyu, [0, 0.88, 0]));
  buji.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.1, 6), mCelik, [0, 0.66, 0]));
  buji.add(mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.06, 8), mat("#c0452f", { puruz: 0.5, isik: "#a02a18" }), [0, 0.55, 0]));
  ekle("Kızdırma bujisi", buji, "Yalnızca soğuk çalıştırmada silindir havasını ısıtır; motor ısınınca devreden çıkar.");

  // ------------------------------------------------------------ parçacıklar
  const dokuNokta = noktaDokusu();
  const N = telefon ? 210 : 420, NF = telefon ? 45 : 90;
  const tohumA = (n) => Float32Array.from({ length: n }, rastgele);
  const sU = tohumA(N), sA = tohumA(N), sH = tohumA(N), sD = tohumA(N), sY = tohumA(N), sZ = tohumA(N), sF = tohumA(N);
  const konum = new Float32Array(N * 3), renk = new Float32Array(N * 4);
  const gaz = new THREE.BufferGeometry();
  gaz.setAttribute("position", new THREE.BufferAttribute(konum, 3));
  gaz.setAttribute("color", new THREE.BufferAttribute(renk, 4));
  const SINIR = new THREE.Box3(new THREE.Vector3(-0.64, -0.45, -0.25), new THREE.Vector3(0.64, 0.7, 0.25));
  const sinirKur = (g) => {
    g.boundingBox = SINIR.clone();
    g.boundingSphere = SINIR.getBoundingSphere(new THREE.Sphere());
  };
  sinirKur(gaz);
  const gazNokta = new THREE.Points(
    gaz,
    new THREE.PointsMaterial({ size: telefon ? 0.062 : 0.052, map: dokuNokta, vertexColors: true, transparent: true, depthWrite: false, alphaTest: 0.02 }),
  );
  gazNokta.frustumCulled = false;
  gazNokta.name = "Hava ve gaz parçacıkları";
  grup.add(gazNokta);

  const kF = new Float32Array(NF * 3), rF = new Float32Array(NF * 4);
  const yakitG = new THREE.BufferGeometry();
  yakitG.setAttribute("position", new THREE.BufferAttribute(kF, 3));
  yakitG.setAttribute("color", new THREE.BufferAttribute(rF, 4));
  sinirKur(yakitG);
  const yakitNokta = new THREE.Points(
    yakitG,
    new THREE.PointsMaterial({ size: telefon ? 0.05 : 0.04, map: dokuNokta, vertexColors: true, transparent: true, depthWrite: false, alphaTest: 0.02 }),
  );
  yakitNokta.frustumCulled = false;
  yakitNokta.name = "Yakıt sisi";
  grup.add(yakitNokta);
  const fA = Float32Array.from({ length: NF }, rastgele), fT = Float32Array.from({ length: NF }, rastgele), fL = Float32Array.from({ length: NF }, rastgele), fG = Float32Array.from({ length: NF }, rastgele);

  // tutuşma parlaması
  const alevGrup = new THREE.Group();
  const alevDis = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshBasicMaterial({ color: RENK.alev, transparent: true, opacity: 0, depthWrite: false }));
  const alevCekirdek = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 8), new THREE.MeshBasicMaterial({ color: "#ffe29a", transparent: true, opacity: 0, depthWrite: false }));
  alevGrup.add(alevDis, alevCekirdek);
  alevGrup.visible = false;
  alevGrup.scale.setScalar(0.001);
  grup.add(alevGrup);
  const isik = new THREE.PointLight(RENK.alev, 0, 1.6, 1.6);
  isik.position.set(0, 0.54, 0.05);
  grup.add(isik);

  // ------------------------------------------------------------ güncelleme
  const cHava = new THREE.Color(RENK.hava), cSicak = new THREE.Color(RENK.sicak), cAlev = new THREE.Color(RENK.alev);
  const cEgzoz = new THREE.Color(RENK.egzoz), cYakit = new THREE.Color(RENK.yakit), cTmp = new THREE.Color();
  const P0 = new THREE.Vector3(), P1 = new THREE.Vector3(), P2 = new THREE.Vector3(), PH = new THREE.Vector3(), PO = new THREE.Vector3();
  const sonVurgu = new Map();

  /** 4 noktalı yol üzerinde q (0–1) konumu; ağırlıklar w0,w1,(1-w0-w1). */
  function yol(q, a, b, c, d, w0, w1, hedef) {
    if (q < w0) return hedef.lerpVectors(a, b, q / w0);
    if (q < w0 + w1) return hedef.lerpVectors(b, c, (q - w0) / w1);
    return hedef.lerpVectors(c, d, Math.min(1, (q - w0 - w1) / (1 - w0 - w1)));
  }
  const ses = (i, o, ci) => 0.006 * Math.sin(ci * 0.13 + i * 12.9898 + o);

  function guncelle(durum) {
    const ci = sar720(durum.krankAci);
    const ev = evre(1, ci);
    const ip = evreIlerleme(1, ci);
    const t = (ci * PI) / 180;

    // kinematik
    const pimY = TDC_PIM - pistonKonumu(ci, STROK, BIYEL);
    krank.rotation.z = -t;
    const kpx = R * Math.sin(t), kpy = KRANK_Y + R * Math.cos(t);
    biyel.position.set(kpx, kpy, 0);
    biyel.rotation.z = Math.asin(Math.max(-1, Math.min(1, kpx / BIYEL)));
    piston.position.set(0, pimY, 0);
    const taci = pimY + PISTON_UST; // piston tepesi

    // supaplar
    const kaldir = (e) => (ev === e ? 0.06 * Math.sin(PI * ip) : 0);
    emme.position.y = -kaldir("emme");
    egzoz.position.y = -kaldir("egzoz");

    // gaz parçacıkları
    const yb = taci, yt = KAPAK_ALT;
    const alt = yb + 0.012, ust = yt - 0.018;
    P0.set(PORT_UC, PORT_Y, 0);
    for (let i = 0; i < N; i++) {
      const r = 0.185 * Math.sqrt(sU[i]), a = sA[i] * 2 * PI;
      PH.set(r * Math.cos(a) + ses(i, 0, ci), alt + (ust - alt) * sH[i] + ses(i, 1.7, ci), r * Math.sin(a) + ses(i, 3.1, ci));
      let alfa = 1;
      PO.copy(PH);
      let rk = cHava;
      let rk2 = null, mix = 0;

      if (ev === "emme") {
        const d = 0.65 * sD[i], q = (ip - d) / 0.35;
        const sx = (sY[i] - 0.5) * 0.08, sz = (sZ[i] - 0.5) * 0.08;
        P0.set(PORT_UC, PORT_Y + sx, sz);
        P1.set(SUPAP_X, PORT_Y + sx * 0.5, sz * 0.5);
        P2.set(SUPAP_X + sx, KAPAK_ALT - 0.05, sz);
        if (q <= 0) alfa = 0;
        else if (q < 1) {
          yol(q, P0, P1, P2, PH, 0.5, 0.12, PO);
          alfa = yumusat(0, 0.08, q);
        }
      } else if (ev === "sikistirma") {
        rk = cHava; rk2 = cSicak; mix = yumusat(0.05, 0.95, ip);
      } else if (ev === "is") {
        // 0: sıcak sıkışmış hava -> kırmızı-turuncu (yanma) -> gri
        rk = cSicak; rk2 = cAlev; mix = yumusat(0, 0.05, ip);
        if (ip > 0.1) { rk = cAlev; rk2 = cEgzoz; mix = yumusat(0.12, 0.9, ip); }
      } else {
        const d = 0.6 * sD[i], q = (ip - d) / 0.3;
        const sx = (sY[i] - 0.5) * 0.08, sz = (sZ[i] - 0.5) * 0.08;
        P1.set(-SUPAP_X + sx, KAPAK_ALT - 0.05, sz);
        P2.set(-SUPAP_X, PORT_Y + sx * 0.5, sz * 0.5);
        P0.set(-PORT_UC, PORT_Y + sx, sz);
        rk = cEgzoz;
        if (q > 0) {
          if (q >= 1) alfa = 0;
          else {
            yol(q, PH, P1, P2, P0, 0.4, 0.12, PO);
            alfa = 1 - yumusat(0.85, 1, q);
          }
        }
      }
      konum[i * 3] = PO.x; konum[i * 3 + 1] = PO.y; konum[i * 3 + 2] = PO.z;
      if (rk2) cTmp.copy(rk).lerp(rk2, mix); else cTmp.copy(rk);
      renk[i * 4] = cTmp.r; renk[i * 4 + 1] = cTmp.g; renk[i * 4 + 2] = cTmp.b; renk[i * 4 + 3] = alfa;
    }
    gaz.attributes.position.needsUpdate = true;
    gaz.attributes.color.needsUpdate = true;

    // yakıt sisi: iş zamanının başında enjektörden koni
    const sP = ev === "is" ? ip / 0.1 : -1;
    for (let k = 0; k < NF; k++) {
      let alfa = 0, x = 0, y = KAPAK_ALT - 0.05, z = 0;
      if (sP >= 0 && sP < 2.2) {
        const tau = fT[k] * 0.5, u = sinirla01((sP - tau) / 0.6);
        if (sP > tau) {
          const tet = (0.25 + 0.75 * fL[k]) * 1.15, ang = fA[k] * 2 * PI;
          const L = (0.1 + 0.12 * fG[k]) * u;
          x = Math.sin(tet) * Math.cos(ang) * L;
          z = Math.sin(tet) * Math.sin(ang) * L;
          y = KAPAK_ALT - 0.05 - Math.cos(tet) * L;
          y = Math.max(y, yb + 0.012);
          const rr = Math.hypot(x, z);
          if (rr > 0.185) { x *= 0.185 / rr; z *= 0.185 / rr; }
          alfa = yumusat(0, 0.1, sP - tau) * (1 - yumusat(1.0, 2.2, sP));
        }
      }
      kF[k * 3] = x; kF[k * 3 + 1] = y; kF[k * 3 + 2] = z;
      rF[k * 4] = cYakit.r; rF[k * 4 + 1] = cYakit.g; rF[k * 4 + 2] = cYakit.b; rF[k * 4 + 3] = alfa;
    }
    yakitG.attributes.position.needsUpdate = true;
    yakitG.attributes.color.needsUpdate = true;

    // tutuşma parlaması
    const f = ev === "is" ? (ip < 0.02 ? ip / 0.02 : Math.max(0, 1 - (ip - 0.02) / 0.25)) : 0;
    alevGrup.visible = f > 0.01;
    if (!alevGrup.visible) alevGrup.scale.setScalar(0.001);
    else {
      const rad = 0.06 + 0.12 * sinirla01(ip / 0.1);
      const yarim = Math.max(0.035, (yt - yb) / 2);
      alevGrup.position.set(0, (yb + yt) / 2, 0);
      alevGrup.scale.set(rad, yarim, rad);
      alevDis.material.opacity = 0.8 * f;
      alevCekirdek.material.opacity = 0.9 * f;
    }
    isik.intensity = (telefon ? 1.2 : 3) * f;
    isik.position.y = (yb + yt) / 2;

    // vurgu
    for (const p of parcalar) {
      const a = !!durum.vurgu?.has(p.ad);
      if (sonVurgu.get(p.ad) !== a) {
        sonVurgu.set(p.ad, a);
        vurgula(p.nesne, a);
      }
    }
  }

  return { grup, parcalar, guncelle };
}
