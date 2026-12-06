import { test } from "node:test";
import assert from "node:assert/strict";
import { YERLESIM_9 } from "./donem9";
import { bolgeIcinde } from "../veri/yerlesim";

test("donem 9 yerlesim bolgede", () => {
  assert.ok(YERLESIM_9.length >= 4);
  for (const o of YERLESIM_9) assert.ok(bolgeIcinde(9, o.kutu), o.ad);
  for (const o of YERLESIM_9) assert.ok(o.baslangicGecikme >= 0 && o.baslangicGecikme <= 300, o.ad);
  assert.ok(YERLESIM_9.some((o) => o.baslangicGecikme <= 30));
});

import { ARABA_Z } from "./donem9";
import { BOLGE } from "../veri/yerlesim";
test("final review I-3: arabalar köprü ayağına girmez", () => {
  const ayak = BOLGE[8][0]; // köprü bölgesi x[5,11] z[5.5,7]
  assert.ok(ARABA_Z[1] + 0.4 < ayak.z[0], `araba yolu z ${ARABA_Z[1]} köprüye giriyor`);
});
