import { test } from "node:test";
import assert from "node:assert/strict";
import { bolgeIcinde } from "../veri/yerlesim";
import { YERLESIM_7, Donem7 } from "./donem7";
import { YERLESIM_8, Donem8 } from "./donem8";

const liste: [number, typeof YERLESIM_7][] = [
  [7, YERLESIM_7],
  [8, YERLESIM_8],
];

for (const [no, yer] of liste) {
  test(`Dönem ${no}: tüm kutular bölge içinde`, () => {
    for (const o of yer) assert.ok(bolgeIcinde(no, o.kutu), `${o.ad} bölge dışında`);
  });
  test(`Dönem ${no}: öğe sayısı ve gecikmeler`, () => {
    assert.ok(yer.length >= 4);
    for (const o of yer) assert.ok(o.baslangicGecikme >= 0 && o.baslangicGecikme <= 300, o.ad);
    assert.ok(yer.some((o) => o.baslangicGecikme <= 30));
  });
}

test("Dönem 7/8 bileşenleri tanımlı", () => {
  assert.equal(typeof Donem7, "function");
  assert.equal(typeof Donem8, "function");
});

test("Dönem 7: gerekli yapılar", () => {
  const ad = YERLESIM_7.map((o) => o.ad).join("|");
  for (const k of ["fabrika", "hangar", "ucak", "radyo"]) assert.ok(ad.includes(k), k);
  assert.ok(YERLESIM_7.filter((o) => o.ad.includes("fabrika")).length >= 3);
});

test("Dönem 8: gerekli yapılar", () => {
  const ad = YERLESIM_8.map((o) => o.ad).join("|");
  for (const k of ["koprusu", "tv", "apartman", "baz", "arac-yolu"]) assert.ok(ad.includes(k), k);
  assert.ok(YERLESIM_8.filter((o) => o.ad.includes("apartman")).length >= 3);
});
