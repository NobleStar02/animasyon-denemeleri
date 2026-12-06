import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import { olustur } from "./turbo.js";

const ZORUNLU = ["Turbo türbini", "Turbo kompresörü", "Ara soğutucu", "Emme manifoldu", "Egzoz manifoldu", "Egzoz hattı", "Partikül filtresi"];

const durum = (o = {}) => ({
  t: 1, dt: 0.016, krankAci: 0, devir: 800, gaz: 0, bolum: 0, bolumT: 0, rontgen: 0,
  vurgu: new Set(), montaj: 1, montajToplam: 65, hiz: 1, motorCalisiyor: true, telefon: false, ...o,
});

test("olustur hata vermez, parçalar tamam", () => {
  const m = olustur();
  assert.ok(m.parcalar.length >= 6);
  const adlar = m.parcalar.map((p) => p.ad);
  for (const ad of ZORUNLU) assert.ok(adlar.includes(ad), ad);
  assert.equal(new Set(adlar).size, adlar.length);
  for (const p of m.parcalar) {
    assert.ok(p.aciklama.length >= 20 && p.aciklama.length <= 140, p.ad + " " + p.aciklama.length);
    assert.ok(p.montajSirasi >= 30 && p.montajSirasi <= 39, p.ad);
    assert.equal(p.montajOfset.length, 3);
    assert.ok(p.nesne instanceof THREE.Object3D);
  }
});

test("guncelle NaN üretmez", () => {
  const m = olustur();
  const turboAdlari = new Set(ZORUNLU);
  const durumlar = [
    durum({ montaj: 0, dt: 0, devir: 800, hiz: 0, krankAci: 0 }),
    durum({ montaj: 0.5, bolum: 5, devir: 4500, gaz: 1, krankAci: 250, vurgu: turboAdlari }),
    durum({ montaj: 1, bolum: 6, krankAci: 600, gaz: 0.5, devir: 2000 }),
  ];
  for (const d of durumlar) {
    m.guncelle(d);
    m.grup.updateMatrixWorld(true);
    m.grup.traverse((o) => {
      assert.ok(Number.isFinite(o.position.x + o.position.y + o.position.z + o.rotation.x + o.rotation.y + o.rotation.z));
      if (o.isPoints || o.isMesh) {
        for (const v of o.geometry.attributes.position.array) assert.ok(Number.isFinite(v));
      }
    });
  }
});

test("sınır kutusu", () => {
  const m = olustur();
  m.guncelle(durum({ vurgu: new Set(ZORUNLU), bolum: 5 }));
  m.grup.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(m.grup);
  assert.ok(b.min.x >= -2.3 && b.max.x <= 2.3, `x ${b.min.x} ${b.max.x}`);
  assert.ok(b.min.y >= 0 && b.max.y <= 1.4, `y ${b.min.y} ${b.max.y}`);
  assert.ok(b.min.z >= -0.95 && b.max.z <= 0.95, `z ${b.min.z} ${b.max.z}`);
});

test("montaj=1 iken parçalar yerinde, montaj=0 iken ofsetli", () => {
  const m = olustur();
  m.guncelle(durum({ montaj: 1 }));
  const yer = m.parcalar.map((p) => p.nesne.position.clone());
  m.guncelle(durum({ montaj: 0 }));
  m.parcalar.forEach((p, i) => {
    const d = p.nesne.position.clone().sub(yer[i]);
    const o = new THREE.Vector3(...p.montajOfset);
    assert.ok(d.distanceTo(o) < 1e-6 || p.montajOfset.every((v) => v === 0), p.ad);
  });
});

test("çark hızı devir x (0.5+gaz) ile artar", () => {
  const a = olustur(), b = olustur();
  a.guncelle(durum({ devir: 800, gaz: 0, dt: 0.01 }));
  b.guncelle(durum({ devir: 4500, gaz: 1, dt: 0.01 }));
  assert.ok(b.carkHizi > a.carkHizi);
  const dondu = (m) => { let r = 0; m.grup.traverse((o) => { if (o.name === "cark") r = Math.max(r, Math.abs(o.rotation.z)); }); return r; };
  assert.ok(dondu(b) > dondu(a));
  assert.ok(Math.abs(a.carkHizi - 800 * 0.5 * 0.05) < 1e-9);
});

test("hava/egzoz parçacıkları yalnız turbo vurgusunda veya bölüm 5'te görünür", () => {
  const m = olustur();
  const pts = [];
  m.grup.traverse((o) => o.isPoints && pts.push(o));
  assert.ok(pts.length >= 2);
  m.guncelle(durum());
  assert.ok(pts.every((p) => !p.visible));
  m.guncelle(durum({ bolum: 5 }));
  assert.ok(pts.every((p) => p.visible));
  m.guncelle(durum({ vurgu: new Set(["Ara soğutucu"]) }));
  assert.ok(pts.every((p) => p.visible));
});
