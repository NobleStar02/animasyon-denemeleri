import { test } from "node:test";
import assert from "node:assert/strict";
import { bolgeIcinde } from "../veri/yerlesim";
import { YERLESIM_1 } from "./donem1";
import { YERLESIM_2 } from "./donem2";

for (const [no, liste] of [[1, YERLESIM_1], [2, YERLESIM_2]] as const) {
  test(`Dönem ${no}: sayı ve gecikme`, () => {
    assert.ok(liste.length >= 4);
    for (const o of liste) assert.ok(o.baslangicGecikme >= 0 && o.baslangicGecikme <= 300, o.ad);
    assert.ok(liste.some((o) => o.baslangicGecikme <= 30));
  });
  test(`Dönem ${no}: tüm kutular bölgede`, () => {
    for (const o of liste) assert.equal(bolgeIcinde(no, o.kutu), true, o.ad);
  });
  test(`Dönem ${no}: kutular çakışmıyor (yol/gölet hariç)`, () => {
    const gec = (a: any, b: any) =>
      a.min[0] < b.max[0] && a.max[0] > b.min[0] && a.min[2] < b.max[2] && a.max[2] > b.min[2];
    const l = liste.filter((o) => !/yol|gölet|duvar/.test(o.ad));
    for (let i = 0; i < l.length; i++)
      for (let j = i + 1; j < l.length; j++) assert.equal(gec(l[i].kutu, l[j].kutu), false, `${l[i].ad} / ${l[j].ad}`);
  });
}
