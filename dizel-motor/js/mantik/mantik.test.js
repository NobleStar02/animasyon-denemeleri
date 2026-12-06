import assert from "node:assert/strict";
import { test } from "node:test";
import { ATESLEME_SIRASI, aciAdimi, atesHizi, evre, evreIlerleme, pistonKonumu, sinirla } from "./motor.js";
import { parcaMontaj } from "./montaj.js";

test("piston konumu: ÜÖN'de 0, AÖN'de strok, aralıkta ve NaN yok", () => {
  assert.equal(pistonKonumu(0), 0);
  assert.ok(Math.abs(pistonKonumu(180) - 0.08) < 1e-9);
  for (let a = 0; a <= 720; a += 0.5) {
    const p = pistonKonumu(a);
    assert.ok(Number.isFinite(p), `açı ${a}`);
    assert.ok(p >= -1e-12 && p <= 0.08 + 1e-12, `açı ${a}: ${p}`);
  }
});

test("evreler ve ateşleme sırası 1-3-4-2", () => {
  assert.deepEqual(ATESLEME_SIRASI, [1, 3, 4, 2]);
  assert.equal(evre(1, 10), "is");
  assert.equal(evre(1, 200), "egzoz");
  assert.equal(evre(1, 400), "emme");
  assert.equal(evre(1, 600), "sikistirma");
  assert.equal(evre(3, 190), "is");
  assert.equal(evre(4, 370), "is");
  assert.equal(evre(2, 550), "is");
  assert.equal(evre(1, -350), evre(1, 370), "negatif açı da sarılır");
});

test("her krank açısında tam bir silindir iş zamanında", () => {
  for (let a = 0.25; a < 720; a += 0.5) {
    const n = [1, 2, 3, 4].filter((s) => evre(s, a) === "is").length;
    assert.equal(n, 1, `açı ${a}`);
  }
});

test("evre ilerlemesi 0–1", () => {
  assert.ok(Math.abs(evreIlerleme(1, 90) - 0.5) < 1e-9);
  for (let a = 0; a < 720; a += 7) assert.ok(evreIlerleme(2, a) >= 0 && evreIlerleme(2, a) < 1);
});

test("ateşleme hızı, devir sınırı, açı adımı", () => {
  assert.ok(Math.abs(atesHizi(800) - 26.6667) < 1e-3);
  assert.equal(atesHizi(4500), 150);
  assert.equal(sinirla(100), 800);
  assert.equal(sinirla(9000), 4500);
  assert.equal(sinirla(Number.NaN), 800);
  assert.equal(aciAdimi(800, 0, 1), 0);
  assert.equal(aciAdimi(1200, 1 / 60, 0), 0);
  assert.ok(Math.abs(aciAdimi(1200, 1, 1) - 7200) < 1e-9, "1200 d/d = 20 tur/sn = 7200°/sn");
});

test("montaj sırası kademeli", () => {
  assert.equal(parcaMontaj(0, 3, 10), 0);
  assert.equal(parcaMontaj(1, 3, 10), 1);
  let onceki = 2;
  for (let s = 0; s < 10; s++) {
    const v = parcaMontaj(0.4, s, 10);
    assert.ok(v <= onceki, `sıra ${s}`);
    assert.ok(v >= 0 && v <= 1);
    onceki = v;
  }
});
