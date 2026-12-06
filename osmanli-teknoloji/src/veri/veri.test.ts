import assert from "node:assert/strict";
import { test } from "node:test";
import { DONEMLER } from "./donemler";
import { BOLGE, bolgeIcinde } from "./yerlesim";
import { TOPLAM, aktifDonem, donemBaslangic, kamera } from "./zaman";

test("toplam süre", () => assert.equal(TOPLAM, 4740));

test("dönemler ve yıllar", () => {
  assert.equal(DONEMLER.length, 9);
  assert.deepEqual(
    DONEMLER.map((d) => d.yil),
    ["1299", "1453", "1500'ler", "1727", "1850'ler", "1900–1914", "1923–1940", "1950–2000", "2000–2026"]
  );
});

test("metinler okunabilir uzunlukta", () => {
  for (const d of DONEMLER) {
    assert.ok(d.metin.length <= 170, `${d.yil}: ${d.metin.length} karakter`);
    assert.ok(d.metin.length > 40, `${d.yil} çok kısa`);
  }
});

test("aktif dönem", () => {
  assert.equal(aktifDonem(0), 0);
  assert.equal(aktifDonem(180), 1);
  assert.equal(aktifDonem(4499), 9);
  assert.equal(aktifDonem(4500), 10);
  assert.equal(donemBaslangic(5), 2100);
});

test("kamera sürekli", () => {
  let onceki = kamera(0);
  for (let f = 1; f < TOPLAM; f++) {
    const k = kamera(f);
    const d = Math.hypot(...k.hedef.map((v, i) => v - onceki.hedef[i]));
    assert.ok(d < 0.3, `kare ${f}: hedef sıçraması ${d}`);
    assert.ok(Math.abs(k.zoom - onceki.zoom) < 0.5, `kare ${f}: zoom sıçraması`);
    onceki = k;
  }
});

test("bolgeIcinde", () => {
  assert.equal(bolgeIcinde(1, { min: [-11, 0, 3], max: [-5, 2, 9] }), true);
  assert.equal(bolgeIcinde(1, { min: [-3, 0, 3], max: [0, 2, 9] }), false);
  assert.equal(bolgeIcinde(6, { min: [-20, 7, -20], max: [20, 9, 20] }), true, "gökyüzü serbest");
});

test("ana bölgeler çakışmaz", () => {
  const ana = [1, 2, 3, 4, 6, 7].map((n) => ({ n, b: BOLGE[n][0] }));
  for (let i = 0; i < ana.length; i++)
    for (let j = i + 1; j < ana.length; j++) {
      const a = ana[i].b, b = ana[j].b;
      const kesisir = a.x[0] < b.x[1] && b.x[0] < a.x[1] && a.z[0] < b.z[1] && b.z[0] < a.z[1];
      assert.ok(!kesisir, `${ana[i].n} ile ${ana[j].n} çakışıyor`);
    }
});

test("final review I-2/I-4: tarih ifadeleri", () => {
  const m5 = DONEMLER[4].metin;
  assert.ok(!/1855'te[^.]*demiryolu/.test(m5), "demiryolu 1855'e bağlanmamalı");
  assert.ok(m5.includes("1856"), "İzmir–Aydın demiryolu 1856 ile anılmalı");
  assert.ok(DONEMLER[8].metin.includes("ilk Türk astronot"), "ilk Türk astronot denmeli");
});
