import assert from "node:assert/strict";
import { test } from "node:test";
import * as THREE from "three";
import { olustur, kesitBilgisi } from "./kesit.js";

const AD = ["Silindir", "Piston", "Biyel", "Krank", "Emme supabı", "Egzoz supabı", "Enjektör", "Kızdırma bujisi", "Silindir kapağı"];
const durumYap = (o = {}) => ({
  t: 1, dt: 0.016, krankAci: 0, devir: 800, gaz: 0, bolum: 3, bolumT: 1, rontgen: 0,
  vurgu: new Set(), montaj: 1, montajToplam: 65, hiz: 1, motorCalisiyor: true, telefon: false, ...o,
});

test("kesit: parça adları, açıklamalar, montaj alanları", () => {
  const m = olustur();
  assert.ok(m.parcalar.length >= 9);
  const adlar = m.parcalar.map((p) => p.ad);
  for (const a of AD) assert.ok(adlar.includes(a), `eksik parça: ${a}`);
  for (const p of m.parcalar) {
    assert.ok(p.nesne instanceof THREE.Object3D);
    assert.ok(p.aciklama.length >= 20 && p.aciklama.length <= 140, `${p.ad}: ${p.aciklama.length}`);
    assert.equal(p.montajSirasi, 0);
    assert.deepEqual(p.montajOfset, [0, 0, 0]);
    assert.ok(!/buji ile ateşleme/i.test(p.aciklama));
  }
});

test("kesit: guncelle NaN üretmez, sınırlar içinde kalır", () => {
  for (const telefon of [false, true]) {
    const m = olustur({ telefon });
    for (const ayar of [{ krankAci: 0 }, { krankAci: 250 }, { krankAci: 600 }, { krankAci: 5, dt: 0 }, { krankAci: 450, hiz: 0 }, { krankAci: 719.9, devir: 4500 }]) {
      m.guncelle(durumYap({ telefon, ...ayar }));
      m.grup.updateMatrixWorld(true);
      m.grup.traverse((o) => {
        for (const v of [o.position, o.rotation, o.scale]) {
          assert.ok(Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z), `${o.name} ${JSON.stringify(ayar)}`);
        }
        const g = o.geometry;
        if (g?.attributes?.position && o.isPoints) {
          for (const v of g.attributes.position.array) assert.ok(Number.isFinite(v));
          for (const v of g.attributes.color.array) assert.ok(Number.isFinite(v));
        }
      });
      const k = new THREE.Box3().setFromObject(m.grup);
      assert.ok(k.min.x >= -0.8 && k.max.x <= 0.8, `x ${k.min.x} ${k.max.x}`);
      assert.ok(k.min.y >= 0.2 && k.max.y <= 2.2, `y ${k.min.y} ${k.max.y}`);
      assert.ok(k.min.z >= 4.2 && k.max.z <= 5.8, `z ${k.min.z} ${k.max.z}`);
    }
  }
});

test("kesit: grup merkezi (0,1.2,5)", () => {
  const m = olustur();
  assert.deepEqual(m.grup.position.toArray(), [0, 1.2, 5]);
});

test("kesitBilgisi: her açıda sonlu, evre adı geçerli, açıklama uygun", () => {
  for (let a = 0; a < 720; a++) {
    const b = kesitBilgisi(a);
    assert.ok(Number.isFinite(b.sicaklikC) && Number.isFinite(b.basincBar), `açı ${a}`);
    assert.ok(["emme", "sikistirma", "is", "egzoz"].includes(b.evre));
    assert.ok(b.aciklama.length >= 20 && b.aciklama.length <= 140);
    assert.ok(!/buji ile ateşleme/i.test(b.aciklama));
  }
  assert.equal(kesitBilgisi(450).evre, "emme");
  assert.equal(kesitBilgisi(650).evre, "sikistirma");
  assert.equal(kesitBilgisi(5).evre, "is");
  assert.equal(kesitBilgisi(250).evre, "egzoz");
  assert.equal(kesitBilgisi(-70).evre, "sikistirma");
});

test("kesitBilgisi: sıkıştırmada basınç ve sıcaklık artar; uç değerler", () => {
  for (let a = 540; a < 719; a++) {
    const x = kesitBilgisi(a), y = kesitBilgisi(a + 1);
    assert.ok(y.basincBar > x.basincBar, `basınç ${a}`);
    assert.ok(y.sicaklikC > x.sicaklikC, `sıcaklık ${a}`);
  }
  const son = kesitBilgisi(719);
  assert.ok(son.basincBar >= 40 && son.basincBar <= 60, `${son.basincBar}`);
  assert.ok(son.sicaklikC >= 500 && son.sicaklikC <= 700, `${son.sicaklikC}`);
  assert.ok(kesitBilgisi(1).basincBar >= 120);
  assert.ok(kesitBilgisi(1).sicaklikC >= 1800);
  const e = kesitBilgisi(450);
  assert.ok(Math.abs(e.basincBar - 1) < 0.5 && Math.abs(e.sicaklikC - 30) < 10);
});

test("kesitBilgisi: yalnızca 0/720 ve 180'de sıçrama (basınç)", () => {
  for (let a = 0; a < 720; a++) {
    if (a === 719 || a === 179) continue; // 720≡0 ve 180: ateşleme / iş→egzoz
    const x = kesitBilgisi(a).basincBar, y = kesitBilgisi(a + 1).basincBar;
    assert.ok(Math.abs(y - x) < 6, `sıçrama ${a}→${a + 1}: ${x} → ${y}`);
  }
  assert.ok(Math.abs(kesitBilgisi(540).basincBar - kesitBilgisi(539).basincBar) < 3);
  assert.ok(Math.abs(kesitBilgisi(360).basincBar - kesitBilgisi(359).basincBar) < 3);
  assert.ok(Math.abs(kesitBilgisi(540).sicaklikC - kesitBilgisi(539).sicaklikC) < 3);
});
