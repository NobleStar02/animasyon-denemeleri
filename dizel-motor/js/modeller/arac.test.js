import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import { olustur } from "./arac.js";

const ZORUNLU = ["Gövde", "Kaput", "Tavan", "Ön tampon", "Arka tampon", "Kayar yan kapı (sol)", "Kayar yan kapı (sağ)",
  "Ön cam", "Arka bagaj kapısı", "Tavan rayları", "Farlar", "Stoplar", "Ön sol teker", "Ön sağ teker", "Arka sol teker", "Arka sağ teker"];

const durum = (o = {}) => ({
  t: 1, dt: 0.016, krankAci: 0, devir: 800, gaz: 0, bolum: 0, bolumT: 0, rontgen: 0,
  vurgu: new Set(), montaj: 1, montajToplam: 65, hiz: 1, motorCalisiyor: true, telefon: false, ...o,
});

test("olustur hata vermez, parçalar tamam", () => {
  const a = olustur();
  assert.ok(a.parcalar.length >= 14);
  const adlar = a.parcalar.map((p) => p.ad);
  for (const ad of ZORUNLU) assert.ok(adlar.includes(ad), ad);
  assert.equal(new Set(adlar).size, adlar.length);
  for (const p of a.parcalar) {
    assert.ok(p.aciklama.length >= 20 && p.aciklama.length <= 140, p.ad + " " + p.aciklama.length);
    assert.ok(p.montajSirasi >= 45 && p.montajSirasi <= 64, p.ad);
    assert.equal(p.montajOfset.length, 3);
  }
});

test("guncelle NaN üretmez", () => {
  const a = olustur();
  for (const d of [durum({ montaj: 0, dt: 0, devir: 800, hiz: 0 }), durum({ montaj: 0.5, bolum: 6, devir: 4500 }), durum({ montaj: 1, rontgen: 1 })]) {
    a.guncelle(d);
    a.grup.updateMatrixWorld(true);
    a.grup.traverse((o) => {
      assert.ok(Number.isFinite(o.position.x + o.position.y + o.position.z + o.rotation.x + o.rotation.y + o.rotation.z));
    });
  }
});

test("sınır kutusu", () => {
  const a = olustur();
  a.guncelle(durum());
  a.grup.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(a.grup);
  assert.ok(b.min.x >= -2.25 && b.max.x <= 2.25, `x ${b.min.x} ${b.max.x}`);
  assert.ok(b.min.y >= -0.001 && b.max.y <= 1.95, `y ${b.min.y} ${b.max.y}`);
  assert.ok(b.min.z >= -0.98 && b.max.z <= 0.98, `z ${b.min.z} ${b.max.z}`);
});

test("röntgen gövdeyi saydamlaştırır", () => {
  const a = olustur();
  const gp = a.parcalar.find((p) => p.ad === "Gövde");
  const mats = [];
  gp.nesne.traverse((o) => o.isMesh && mats.push(o.material));
  a.guncelle(durum({ rontgen: 0 }));
  assert.ok(mats.some((m) => m.opacity >= 0.99));
  a.guncelle(durum({ rontgen: 1 }));
  assert.ok(mats.every((m) => m.opacity <= 0.15 && m.depthWrite === false));
});

test("ilerle konumu ve tekerleri ayarlar", () => {
  const a = olustur();
  a.ilerle(1);
  assert.equal(a.grup.position.x, 1);
  const t = a.parcalar.find((p) => p.ad === "Ön sol teker").nesne;
  let r = 0;
  t.traverse((o) => { if (Math.abs(o.rotation.z) > Math.abs(r)) r = o.rotation.z; });
  assert.ok(Math.abs(r + 1 / 0.33) < 1e-6, String(r));
});
