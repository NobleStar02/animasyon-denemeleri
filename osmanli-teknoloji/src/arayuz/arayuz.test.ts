import test from "node:test";
import assert from "node:assert/strict";
import { arayuzOpaklik } from "./opaklik";
import { donemBaslangic } from "../veri/zaman";

test("açılış ve kapanışta saydam", () => {
  assert.ok(arayuzOpaklik(1, donemBaslangic(1)) < 0.1);
  assert.ok(arayuzOpaklik(1, donemBaslangic(1) + 60) > 0.9);
  assert.ok(arayuzOpaklik(1, donemBaslangic(2) - 1) < 0.1);
});

test("her dönemin ortası görünür", () => {
  for (let n = 1; n <= 9; n++) {
    const s = donemBaslangic(n);
    for (let f = s + 60; f <= s + 400; f++) assert.ok(arayuzOpaklik(n, f) > 0.9, `${n}:${f}`);
    assert.ok(arayuzOpaklik(n, donemBaslangic(n + 1) - 1) < 0.1);
  }
});
