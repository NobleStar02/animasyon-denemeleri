// Bölüm içeriği testleri: yalnızca veri (DOM'a dokunan gir/cik çağrılmaz).
import assert from "node:assert/strict";
import { test } from "node:test";
import { BOLUMLER } from "./bolumler.js";
import * as arac from "./modeller/arac.js";
import * as motor from "./modeller/motor.js";
import * as yakit from "./modeller/yakit.js";
import * as kesit from "./modeller/kesit.js";
import * as turbo from "./modeller/turbo.js";
import * as aktarma from "./modeller/aktarma.js";

const KAYNAK = { arac, motor, yakit, kesit, turbo, aktarma };
const parcaAdlari = new Map(Object.entries(KAYNAK).map(([ad, m]) => [ad, new Set(m.olustur().parcalar.map((p) => p.ad))]));
const tumAdlar = new Set([...parcaAdlari.values()].flatMap((s) => [...s]));

test("7 bölüm, no 0–6 sırayla, zorunlu alanlar", () => {
  assert.equal(BOLUMLER.length, 7);
  BOLUMLER.forEach((b, i) => {
    assert.equal(b.no, i);
    for (const alan of ["ad", "baslik", "metin", "dene"]) assert.equal(typeof b[alan], "string", `${i}.${alan}`);
    assert.ok(b.dene.length >= 20, `bölüm ${i}: dene satırı boş olmamalı`);
    assert.ok(["izometrik", "3d"].includes(b.kamera.mod), `bölüm ${i} kamera modu`);
    assert.equal(b.kamera.hedef.length, 3);
    assert.ok(b.kamera.uzaklik > 0);
    assert.ok(Array.isArray(b.gorunur) && b.gorunur.length > 0);
    for (const g of b.gorunur) assert.ok(KAYNAK[g], `bölüm ${i}: bilinmeyen model ${g}`);
    assert.ok(Array.isArray(b.vurgu) && Array.isArray(b.kontroller));
    for (const f of ["gir", "cik", "guncelle"]) assert.equal(typeof b[f], "function", `${i}.${f}`);
  });
});

test("metin uzunlukları 80–420 karakter", () => {
  for (const b of BOLUMLER) assert.ok(b.metin.length >= 80 && b.metin.length <= 420, `bölüm ${b.no}: ${b.metin.length}`);
});

test("teknik doğruluk: buji ile ateşleme yok, 1-3-4-2, soğuk çalıştırma, bar", () => {
  const hepsi = BOLUMLER.map((b) => `${b.baslik} ${b.metin} ${b.dene}`);
  for (const m of hepsi) {
    assert.doesNotMatch(m, /bujiyle ateşle|buji ile ateşle/i);
    if (/kızdırma buji/i.test(m)) assert.match(m, /soğuk/i, m);
  }
  const b3 = BOLUMLER[3].metin;
  if (/buji/i.test(b3)) assert.match(b3, /yok/i);
  assert.match(b3, /≈16:1 \(temsilî çizim\)/);
  assert.match(BOLUMLER[4].metin, /1-3-4-2/);
  assert.match(BOLUMLER[2].metin, /bar/);
  assert.match(BOLUMLER[2].metin, /1750/);
});

test("vurgu adları gerçek parça adları ve görünür modellerde", () => {
  for (const b of BOLUMLER) {
    for (const ad of b.vurgu) {
      assert.ok(tumAdlar.has(ad), `bölüm ${b.no}: "${ad}" hiçbir modelde yok`);
      assert.ok(b.gorunur.some((g) => parcaAdlari.get(g).has(ad)), `bölüm ${b.no}: "${ad}" görünür modellerde değil`);
    }
  }
  assert.ok(BOLUMLER[2].vurgu.includes("Yakıt hatları"));
  assert.ok(BOLUMLER[2].vurgu.includes("Ortak hat (common rail)"));
  for (const ad of ["Turbo türbini", "Turbo kompresörü", "Ara soğutucu", "Emme manifoldu", "Egzoz manifoldu"]) assert.ok(BOLUMLER[5].vurgu.includes(ad), ad);
});

test("bölüm ayarları: kesit, röntgen, kamera", () => {
  assert.deepEqual(BOLUMLER[3].gorunur, ["kesit"]);
  assert.deepEqual(BOLUMLER[3].kamera.hedef, [0, 1.25, 5]);
  assert.equal(BOLUMLER[0].rontgen, 0);
  assert.ok(BOLUMLER[1].rontgen >= 0.8);
  assert.ok(BOLUMLER[4].rontgen >= 0.85);
  assert.equal(BOLUMLER[1].kamera.mod, "izometrik");
  assert.equal(BOLUMLER[6].kamera.mod, "izometrik");
  assert.deepEqual(BOLUMLER[3].kontroller.sort(), ["evre", "hiz"]);
  assert.deepEqual(BOLUMLER[4].kontroller, ["devir"]);
});
