import test from "node:test";
import assert from "node:assert/strict";
import { atesHizi } from "./mantik/motor.js";

// --- sahte Web Audio ---
const say = { ctx: 0, osc: 0, gain: 0, filtre: 0, kaynak: 0, buffer: 0, komp: 0, suspend: 0, resume: 0 };
class SahteParam {
  constructor(v = 0) { this.value = v; }
  setValueAtTime() { return this; }
  setTargetAtTime() { return this; }
  linearRampToValueAtTime() { return this; }
  exponentialRampToValueAtTime() { return this; }
  cancelScheduledValues() { return this; }
}
class SahteNode {
  constructor() { this.frequency = new SahteParam(440); this.gain = new SahteParam(1); this.Q = new SahteParam(1); this.detune = new SahteParam(0); }
  connect(n) { return n; }
  disconnect() {}
  start() {}
  stop() {}
}
class SahteAudioContext {
  constructor() {
    say.ctx++;
    this.currentTime = 0; this.sampleRate = 44100; this.destination = new SahteNode(); this.state = "suspended";
  }
  resume() { say.resume++; return Promise.resolve(); }
  suspend() { say.suspend++; return Promise.resolve(); }
  createGain() { say.gain++; return new SahteNode(); }
  createOscillator() { say.osc++; return new SahteNode(); }
  createBiquadFilter() { say.filtre++; return new SahteNode(); }
  createBufferSource() { say.kaynak++; return new SahteNode(); }
  createDynamicsCompressor() { say.komp++; const n = new SahteNode(); n.threshold = new SahteParam(); n.ratio = new SahteParam(); n.knee = new SahteParam(); n.attack = new SahteParam(); n.release = new SahteParam(); return n; }
  createBuffer(kanal, uzunluk) {
    say.buffer++;
    const d = new Float32Array(uzunluk);
    return { getChannelData: () => d, length: uzunluk, sampleRate: this.sampleRate };
  }
}
globalThis.AudioContext = SahteAudioContext;

// zamanlayıcıları izle
const gercekSI = globalThis.setInterval, gercekCI = globalThis.clearInterval;
const aktif = new Set();
globalThis.setInterval = (...a) => { const id = gercekSI(...a); aktif.add(id); return id; };
globalThis.clearInterval = (id) => { aktif.delete(id); return gercekCI(id); };

const { sesKur, motorFrekans, turboFrekans } = await import("./ses.js");

test("ac() öncesi hiçbir şey oluşmaz, çağrılar hata atmaz", () => {
  const s = sesKur();
  s.klak(); s.mars(); s.motor(2000, 0.5); s.turbo(2000, 0.5); s.sustur();
  assert.equal(say.ctx, 0);
  assert.equal(s.acikMi(), false);
});

test("ac() tek AudioContext oluşturur; tekrar ac() aynı context", async () => {
  const s = sesKur();
  await s.ac();
  assert.equal(say.ctx, 1);
  assert.equal(s.acikMi(), true);
  await s.ac();
  assert.equal(say.ctx, 1);
  s.kapat();
  assert.equal(s.acikMi(), false);
  await s.ac();
  assert.equal(say.ctx, 1);
  s.kapat();
});

test("motor() 100 kez çağrılınca osilatör sayısı sabit; sustur zamanlayıcıyı temizler", async () => {
  const s = sesKur();
  await s.ac();
  s.motor(1000, 0.3);
  s.turbo(1000, 0.3);
  const osc = say.osc, gain = say.gain, filtre = say.filtre;
  for (let i = 0; i < 100; i++) { s.motor(800 + i * 30, i / 100); s.turbo(800 + i * 30, i / 100); }
  assert.equal(say.osc, osc);
  assert.equal(say.gain, gain);
  assert.equal(say.filtre, filtre);
  assert.ok(aktif.size >= 1, "zamanlayıcı çalışıyor");
  s.sustur();
  assert.equal(aktif.size, 0);
  s.motor(2000, 0.5); // yeniden başlayabilir
  assert.ok(aktif.size >= 1);
  s.kapat();
  assert.equal(aktif.size, 0);
});

test("klak/mars/turbo blow-off açıkken hata atmaz", async () => {
  const s = sesKur();
  await s.ac();
  s.klak(1); s.klak(0.5); s.mars(1.2);
  s.turbo(3000, 0.9); s.turbo(3000, 0.1); // blow-off
  s.sustur(); s.kapat();
  assert.equal(aktif.size, 0);
});

test("motorFrekans", () => {
  assert.ok(Math.abs(motorFrekans(800) - 26.6667) < 0.01);
  assert.equal(motorFrekans(4500), 150);
  assert.equal(motorFrekans(100), motorFrekans(800));
  assert.equal(motorFrekans(2000), atesHizi(2000));
});

test("turboFrekans aralık ve monotonluk", () => {
  assert.equal(turboFrekans(NaN, NaN), 2000);
  for (let d = 800; d <= 4500; d += 100) for (let g = 0; g <= 1; g += 0.1) {
    const f = turboFrekans(d, g);
    assert.ok(f >= 2000 && f <= 6000, `${d},${g} -> ${f}`);
    assert.ok(turboFrekans(d + 100, g) >= f);
    assert.ok(turboFrekans(d, Math.min(1, g + 0.1)) >= f);
  }
  assert.ok(turboFrekans(4500, 1) > turboFrekans(800, 0));
});
