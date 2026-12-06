import { test } from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import { olustur } from "./motor.js";

const ZORUNLU = [
  "Motor bloğu", "Silindir kapağı", "Piston 1", "Piston 2", "Piston 3", "Piston 4",
  "Biyel 1", "Biyel 2", "Biyel 3", "Biyel 4", "Krank mili", "Eksantrik mili",
  "Emme supapları", "Egzoz supapları", "Kızdırma bujileri", "Volan",
];
const durum = (o = {}) => ({
  t: 1, dt: 0.016, krankAci: 0, devir: 800, gaz: 0, bolum: 0, bolumT: 0, rontgen: 0,
  vurgu: new Set(), montaj: 1, montajToplam: 65, hiz: 1, motorCalisiyor: true, telefon: false, ...o,
});
const yukseklik = (m, ad) => m.parcalar.find((p) => p.ad === ad).nesne.position.y;

test("parçalar, adlar, açıklamalar", () => {
  const m = olustur();
  assert.ok(m.parcalar.length >= 12);
  const adlar = m.parcalar.map((p) => p.ad);
  assert.equal(new Set(adlar).size, adlar.length);
  for (const a of ZORUNLU) assert.ok(adlar.includes(a), a);
  for (const p of m.parcalar) {
    assert.ok(p.aciklama.length >= 20 && p.aciklama.length <= 140, p.ad);
    assert.ok(p.montajSirasi >= 0 && p.montajSirasi <= 19, p.ad);
    assert.equal(p.montajOfset.length, 3);
  }
  assert.match(m.parcalar.find((p) => p.ad === "Kızdırma bujileri").aciklama, /soğuk/);
});

test("guncelle NaN üretmez, bbox alanda", () => {
  for (const telefon of [false, true]) {
    const m = olustur({ telefon });
    for (const krankAci of [0, 250, 600]) {
      for (const montaj of [0, 0.5, 1]) {
        for (const devir of [800, 4500]) {
          m.guncelle(durum({ krankAci, montaj, devir, dt: 0, telefon }));
          m.grup.updateMatrixWorld(true);
          m.grup.traverse((o) => {
            for (const v of [o.position.x, o.position.y, o.position.z, o.rotation.x, o.rotation.y, o.rotation.z, o.scale.x, o.scale.y, o.scale.z])
              assert.ok(Number.isFinite(v));
          });
          if (montaj === 1) {
            const b = new THREE.Box3().setFromObject(m.grup);
            assert.ok(b.min.x >= 1.1 && b.max.x <= 2.1, `x ${b.min.x} ${b.max.x}`);
            assert.ok(b.min.y >= 0.25 && b.max.y <= 1.35, `y ${b.min.y} ${b.max.y}`);
            assert.ok(b.min.z >= -0.6 && b.max.z <= 0.5, `z ${b.min.z} ${b.max.z}`);
          }
        }
      }
    }
  }
});

test("krankAci 0: Piston 1 ÜÖN, Piston 3 AÖN", () => {
  const m = olustur();
  m.guncelle(durum({ krankAci: 0 }));
  assert.ok(yukseklik(m, "Piston 1") > yukseklik(m, "Piston 3") + 0.05);
  assert.ok(Math.abs(yukseklik(m, "Piston 1") - yukseklik(m, "Piston 4")) < 1e-6);
});

test("krank mili krankAci ile döner", () => {
  const m = olustur();
  m.guncelle(durum({ krankAci: 90 }));
  const k = m.parcalar.find((p) => p.ad === "Krank mili").nesne;
  assert.ok(Math.abs(Math.abs(k.rotation.z) - Math.PI / 2) < 1e-6);
  const e = m.parcalar.find((p) => p.ad === "Eksantrik mili").nesne.children[0];
  assert.ok(Math.abs(Math.abs(e.rotation.z) - Math.PI / 4) < 1e-6);
});

test("montaj=0 parçaları ofsetle uzaklaştırır", () => {
  const m = olustur();
  m.guncelle(durum({ montaj: 1 }));
  const bir = m.parcalar.map((p) => p.nesne.position.clone());
  m.guncelle(durum({ montaj: 0 }));
  m.parcalar.forEach((p, i) => assert.ok(p.nesne.position.distanceTo(bir[i]) > 0.3, p.ad));
});
