import { test } from "node:test";
import assert from "node:assert/strict";
import { bolgeIcinde } from "../veri/yerlesim";
import { YERLESIM_3 } from "./donem3";
import { YERLESIM_4 } from "./donem4";

for (const [no, liste] of [[3, YERLESIM_3], [4, YERLESIM_4]] as const) {
  test(`Dönem ${no}: yerleşim`, () => {
    assert.ok(liste.length >= 4);
    for (const o of liste) {
      assert.ok(bolgeIcinde(no, o.kutu), `${o.ad} bölge dışında`);
      assert.ok(o.baslangicGecikme >= 0 && o.baslangicGecikme <= 300, `${o.ad} gecikme`);
    }
    assert.ok(liste.some((o) => o.baslangicGecikme <= 30));
  });
}
