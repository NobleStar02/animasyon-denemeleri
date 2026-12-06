import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import { olustur } from "./yakit.js";

const ZORUNLU = ["Yakıt deposu", "Alçak basınç pompası", "Yakıt filtresi", "Yüksek basınç pompası", "Ortak hat (common rail)", "Enjektör 1", "Enjektör 2", "Enjektör 3", "Enjektör 4", "Yakıt hatları"];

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
    assert.ok(p.montajSirasi >= 20 && p.montajSirasi <= 29, p.ad);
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

test("yakıt parçacıkları yalnız vurguda görünür", () => {
  const m = olustur();
  const pts = [];
  m.grup.traverse((o) => o.isPoints && pts.push(o));
  assert.ok(pts.length >= 1);
  m.guncelle(durum());
  assert.ok(pts.every((p) => !p.visible));
  m.guncelle(durum({ vurgu: new Set(["Yakıt hatları"]) }));
  assert.ok(pts.every((p) => p.visible));
  m.guncelle(durum({ vurgu: new Set(["Ortak hat (common rail)"]) }));
  assert.ok(pts.every((p) => p.visible));
});

test("enjektör kendi iş evresinin başında parlar", () => {
  const m = olustur();
  const ip = (n) => m.parcalar.find((p) => p.ad === "Enjektör " + n);
  const parla = (p) => { let v = 0; p.nesne.traverse((o) => { if (o.userData.uc) v = Math.max(v, o.material.color.r); }); return v; };
  m.guncelle(durum({ krankAci: 5 })); // silindir 1 iş evresinin başı
  const a1 = parla(ip(1)), a3 = parla(ip(3));
  m.guncelle(durum({ krankAci: 100 }));
  const b1 = parla(ip(1));
  assert.ok(a1 > b1 && a1 > a3);
});
