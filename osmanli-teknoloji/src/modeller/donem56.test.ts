import { test } from "node:test";
import assert from "node:assert/strict";
import { bolgeIcinde } from "../veri/yerlesim";
import { YERLESIM_5 } from "./donem5";
import { YERLESIM_6 } from "./donem6";

for (const [no, liste] of [[5, YERLESIM_5], [6, YERLESIM_6]] as const) {
  test(`donem ${no} yerlesim`, () => {
    assert.ok(liste.length >= 4);
    for (const o of liste) {
      assert.ok(bolgeIcinde(no, o.kutu), `${o.ad} bolge disinda`);
      assert.ok(o.baslangicGecikme >= 0 && o.baslangicGecikme <= 300, o.ad);
    }
    assert.ok(liste.some((o) => o.baslangicGecikme <= 30));
  });
}
