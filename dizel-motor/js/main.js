// Sahneyi kurar, modelleri yükler, her karede Durum'u hesaplayıp modellere verir.
import * as THREE from "three";
import { kameraKur } from "./kamera.js";
import { arayuzKur } from "./arayuz.js";
import { BOLUMLER } from "./bolumler.js";
import { sesKur } from "./ses.js";
import { sinirla, aciAdimi } from "./mantik/motor.js";
import * as arac from "./modeller/arac.js";
import * as motor from "./modeller/motor.js";
import * as yakit from "./modeller/yakit.js";
import * as kesit from "./modeller/kesit.js";
import * as turbo from "./modeller/turbo.js";
import * as aktarma from "./modeller/aktarma.js";

const P = new URLSearchParams(location.search);
const telefon = matchMedia("(max-width: 700px)").matches || matchMedia("(pointer: coarse)").matches;
const azHareket = matchMedia("(prefers-reduced-motion: reduce)").matches;

// --- render ---
const kap = document.getElementById("sahne");
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: P.has("onizle") });
renderer.setPixelRatio(Math.min(devicePixelRatio, telefon ? 1.5 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = !telefon;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
kap.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const koyu = matchMedia("(prefers-color-scheme: dark)").matches;
scene.background = new THREE.Color(koyu ? "#1a1c1f" : "#e9e7e1");
scene.fog = new THREE.Fog(scene.background, 40, 120);

// --- ışıklar ---
scene.add(new THREE.HemisphereLight("#ffffff", koyu ? "#30343a" : "#b9b4a8", koyu ? 1.1 : 1.4));
const gunes = new THREE.DirectionalLight("#fff6e8", 2.2);
gunes.position.set(6, 10, 4);
gunes.castShadow = !telefon;
gunes.shadow.mapSize.set(2048, 2048);
Object.assign(gunes.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 });
gunes.shadow.bias = -0.0004;
scene.add(gunes);

// --- atölye zemini ---
const zemin = new THREE.Mesh(
  new THREE.CircleGeometry(30, 64),
  new THREE.MeshStandardMaterial({ color: koyu ? "#24272b" : "#dcd9d1", roughness: 0.95 }),
);
zemin.rotation.x = -Math.PI / 2;
zemin.receiveShadow = true;
scene.add(zemin);
const izgara = new THREE.GridHelper(40, 40, koyu ? "#3a3f45" : "#c6c2b8", koyu ? "#2d3136" : "#d1cdc4");
izgara.position.y = 0.002;
scene.add(izgara);

// --- modeller ---
const KAYNAK = { arac, motor, yakit, kesit, turbo, aktarma };
const modeller = {};
for (const [ad, m] of Object.entries(KAYNAK)) {
  try {
    modeller[ad] = m.olustur({ telefon });
  } catch (e) {
    console.error(`model "${ad}" kurulamadı`, e);
    modeller[ad] = { grup: new THREE.Group(), parcalar: [], guncelle() {} };
  }
  modeller[ad].grup.name = ad;
  scene.add(modeller[ad].grup);
}
const yalniz = P.get("yalniz");

// --- kamera, ses, arayüz ---
const kamera = kameraKur(renderer, renderer.domElement, { azHareket });
const ses = sesKur();

const durum = {
  t: 0, dt: 0, krankAci: Number(P.get("krank")) || 0, devir: 800, gaz: 0,
  bolum: 0, bolumT: 0, rontgen: Number(P.get("rontgen")) || 0, rontgenHedef: 0, vurgu: new Set(), montaj: 1, montajToplam: 65,
  hiz: P.has("hiz") ? Number(P.get("hiz")) : 1, // animasyon hızı çarpanı (0 = dondur)
  motorCalisiyor: true, ses, telefon, azHareket,
};
window.__durum = durum;
window.__modeller = modeller;
window.__kamera = kamera;

let aktif = null;
const arayuz = arayuzKur({
  bolumler: BOLUMLER,
  onBolum: bolumAc,
  onKamera: () => {
    kamera.gecis(kamera.mod === "izometrik" ? "3d" : "izometrik");
    arayuz.kameraDurumu(kamera.mod);
  },
  onSes: async () => {
    if (ses.acikMi()) ses.kapat();
    else await ses.ac();
    arayuz.sesDurumu(ses.acikMi());
  },
});

function bolumAc(no) {
  const b = BOLUMLER[no];
  if (!b || b === aktif) return;
  aktif?.cik?.(durum, modeller);
  ses.sustur(); // önceki bölümün motor/turbo sesi susar
  aktif = b;
  durum.bolum = no;
  durum.bolumT = 0;
  durum.vurgu = new Set(b.vurgu);
  arayuz.bolumGoster(b);
  // röntgen: bölümün hedef değerine yumuşakça yaklaşır (URL ?rontgen= önizleme için baskın)
  durum.rontgenHedef = P.has("rontgen") ? Number(P.get("rontgen")) : (b.rontgen ?? 0);
  if (b.kamera) {
    // telefonda panel alt yarıyı kapladığı için bölüm ayrı hedef/uzaklık verebilir
    const k = telefon && b.kamera.tel ? { ...b.kamera, ...b.kamera.tel } : b.kamera;
    // mod (fov) geçişi anında yapılır: aynı karede çağrılan git() yeni uçuşu başlatırken
    // gecis()'in fov hedefini eziyordu (izometrikten 3D bölüme dönünce fov≈2'de kalıyordu).
    kamera.gecis(k.mod, 0);
    kamera.git(k.hedef, k.uzaklik, 1.2, k.yon);
    arayuz.kameraDurumu(kamera.mod);
  }
  gorunurlukUygula();
  ofsetSayac = -1; // panel yüksekliği değişti: bir sonraki karede yeniden ölç
  b.gir?.(durum, modeller, arayuz.kontrolAlani, { kamera, ses });
  const u = new URL(location.href);
  u.searchParams.set("bolum", no);
  history.replaceState(null, "", u);
}

function gorunurlukUygula() {
  for (const [ad, m] of Object.entries(modeller)) {
    m.grup.visible = yalniz ? ad === yalniz : aktif.gorunur.includes(ad);
  }
}

// --- boyut ---
function boyutla() {
  const w = kap.clientWidth, h = kap.clientHeight;
  renderer.setSize(w, h, false);
  kamera.boyut(w, h);
}
addEventListener("resize", boyutla);
boyutla();

// --- ipucu: parçanın üzerine gelince adı ve açıklaması ---
const isin = new THREE.Raycaster();
const fare = new THREE.Vector2();
let fareXY = null;
renderer.domElement.addEventListener("pointermove", (e) => {
  fareXY = { x: e.clientX, y: e.clientY };
});
renderer.domElement.addEventListener("pointerleave", () => {
  fareXY = null;
  arayuz.ipucuGoster(null);
});
function parcaBul() {
  if (!fareXY) return null;
  const r = renderer.domElement.getBoundingClientRect();
  fare.set(((fareXY.x - r.left) / r.width) * 2 - 1, -((fareXY.y - r.top) / r.height) * 2 + 1);
  isin.setFromCamera(fare, kamera.aktif());
  const adaylar = [];
  for (const m of Object.values(modeller)) {
    if (!m.grup.visible) continue;
    for (const p of m.parcalar) if (p.nesne.visible) adaylar.push(p);
  }
  const vurus = isin.intersectObjects(adaylar.map((p) => p.nesne), true)[0];
  if (!vurus) return null;
  for (let o = vurus.object; o; o = o.parent) {
    const p = adaylar.find((a) => a.nesne === o);
    if (p) return p;
  }
  return null;
}

// --- görüntü kaydırma: sahnenin ortası panelin kapatmadığı alana denk gelsin ---
// Masaüstünde panel solda: görüntü sağa kayar. Telefonda panel altta: görüntü üst boş alana kayar.
const panelEl = document.getElementById("panel");
const ustEl = document.querySelector(".ust");
let ofset = { x: 0, y: 0 };
let ofsetSayac = 0;
function ofsetHesapla() {
  const w = kap.clientWidth, h = kap.clientHeight;
  const p = panelEl.getBoundingClientRect();
  if (!p.width) return (ofset = { x: 0, y: 0 });
  if (p.width > w * 0.6) {
    const ust = ustEl.getBoundingClientRect().bottom;
    ofset = { x: 0, y: Math.round(h / 2 - (ust + p.top) / 2) };
  } else {
    ofset = { x: -Math.round(p.right / 2), y: 0 };
  }
}
function ofsetUygula(kam) {
  const w = kap.clientWidth, h = kap.clientHeight;
  const v = kam.view;
  if (v && v.enabled && v.fullWidth === w && v.fullHeight === h && v.offsetX === ofset.x && v.offsetY === ofset.y) return;
  kam.setViewOffset(w, h, ofset.x, ofset.y, w, h);
}

// --- döngü ---
const saat = new THREE.Clock();
let ipucuSayac = 0;
function kare() {
  const dt = Math.min(saat.getDelta(), 0.05);
  durum.dt = dt;
  durum.t += dt;
  durum.bolumT += dt;
  durum.devir = sinirla(durum.devir);
  if (durum.motorCalisiyor) durum.krankAci = (durum.krankAci + aciAdimi(durum.devir, dt, durum.hiz * (azHareket ? 0.25 : 1))) % 720;

  durum.rontgen = azHareket ? durum.rontgenHedef : durum.rontgen + (durum.rontgenHedef - durum.rontgen) * Math.min(1, dt * 2.5);
  aktif?.guncelle?.(durum, modeller);
  for (const [ad, m] of Object.entries(modeller)) {
    if (!m.grup.visible) continue;
    try {
      m.guncelle(durum);
    } catch (e) {
      console.error(`model "${ad}" güncellenemedi`, e);
      m.guncelle = () => {};
    }
  }
  kamera.guncelle(dt);
  const kam = kamera.aktif();
  // ortografik kamera hedefin 400 m gerisinde durur: sis o mesafeye göre kaydırılır (yoksa sahne tamamen sise gömülür)
  const orto = kam.isOrthographicCamera;
  scene.fog.near = orto ? 430 : 40;
  scene.fog.far = orto ? 520 : 120;
  if ((ofsetSayac = (ofsetSayac + 1) % 20) === 0) ofsetHesapla();
  ofsetUygula(kam);

  if ((ipucuSayac = (ipucuSayac + 1) % 4) === 0 && fareXY) {
    const p = parcaBul();
    arayuz.ipucuGoster(p, fareXY.x, fareXY.y);
  }
  renderer.render(scene, kamera.aktif());
}

bolumAc(Math.min(BOLUMLER.length - 1, Math.max(0, Number(P.get("bolum")) || 0)));
if (yalniz && modeller[yalniz]) {
  const kutu = new THREE.Box3().setFromObject(modeller[yalniz].grup);
  if (!kutu.isEmpty()) {
    const m = kutu.getCenter(new THREE.Vector3());
    const r = kutu.getSize(new THREE.Vector3()).length();
    kamera.git([m.x, m.y, m.z], Math.max(1.5, r * 1.3), 0);
  }
}
renderer.setAnimationLoop(kare);
document.documentElement.dataset.hazir = "1";
