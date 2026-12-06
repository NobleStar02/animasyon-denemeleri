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

const durumYap = () => ({ t: 0, dt: 1 / 30, krankAci: 0, devir: 800, gaz: 0, bolum: 0, bolumT: 0, rontgen: 0, vurgu: new Set(), montaj: 1, montajToplam: 65, hiz: 1, motorCalisiyor: true });
const modellerYap = () => Object.fromEntries(Object.entries(KAYNAK).map(([ad, m]) => [ad, m.olustur()]));

test("bölüm 6: gruplar aynı ofsetle ilerler, çıkışta özgün konumlarına döner", () => {
  const m = modellerYap(), d = durumYap();
  const asil = Object.fromEntries(Object.entries(m).map(([ad, x]) => [ad, x.grup.position.x]));
  const b = BOLUMLER[6];
  b.gir(d, m, undefined, {});
  for (let i = 0; i < 120; i++) { d.t += d.dt; d.bolumT += d.dt; b.guncelle(d, m); }
  const x = m.arac.grup.position.x;
  assert.ok(x > 0.5, `araç ilerlemeli: ${x}`);
  for (const ad of ["motor", "yakit", "turbo", "aktarma"]) assert.ok(Math.abs(m[ad].grup.position.x - (asil[ad] + x)) < 1e-9, ad);
  assert.ok(d.devir >= 800 && Number.isFinite(d.devir));
  b.cik(d, m);
  for (const [ad, v] of Object.entries(asil)) assert.equal(m[ad].grup.position.x, v, ad);
  assert.deepEqual([d.gaz, d.hiz, d.devir, d.motorCalisiyor, d.montaj], [0, 1, 800, true, 1]);
});

test("bölüm 1: montaj 0→1 (~9 sn), parça oturdukça klak, çıkışta montaj 1", () => {
  const m = modellerYap(), d = durumYap();
  let klak = 0;
  const b = BOLUMLER[1];
  b.gir(d, m, undefined, { ses: { klak: () => klak++ } });
  assert.equal(d.montaj, 0);
  for (let i = 0; i < 30 * 5; i++) b.guncelle(d, m);
  assert.ok(d.montaj > 0.3 && d.montaj < 1, `5 sn: ${d.montaj}`);
  for (let i = 0; i < 30 * 6; i++) b.guncelle(d, m);
  assert.equal(d.montaj, 1);
  assert.ok(klak >= 10 && klak <= 60, `klak: ${klak}`);
  d.montaj = 0.4;
  b.cik(d, m);
  assert.equal(d.montaj, 1);
});

test("bölüm 5: gaz yumuşak yükselir, devir 1500–3800 arasına yaklaşır", () => {
  const m = modellerYap(), d = durumYap();
  const b = BOLUMLER[5];
  b.gir(d, m, undefined, {});
  for (let i = 0; i < 90; i++) b.guncelle(d, m);
  assert.ok(Math.abs(d.devir - 1500) < 100, `boşta ${d.devir}`);
  b.cik(d, m);
  assert.equal(d.gaz, 0);
});
