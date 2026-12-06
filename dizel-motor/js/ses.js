// Görev 6: Web Audio ile sentezlenen efekt sesleri (müzik yok).
import { atesHizi, sinirla } from "./mantik/motor.js";

/** Ateşleme frekansı (Hz) — devir 800–4500 aralığına sınırlanır. */
export function motorFrekans(devir) {
  return atesHizi(sinirla(devir));
}

/** Turbo ıslık frekansı: 2000–6000 Hz, devir ve gazla monoton artar. */
export function turboFrekans(devir, gaz) {
  const d = (sinirla(devir) - 800) / 3700;
  const g = Number.isFinite(gaz) ? Math.min(1, Math.max(0, gaz)) : 0;
  const x = Number.isFinite(devir) ? 0.6 * d + 0.4 * g : 0;
  return 2000 + 4000 * x;
}

const MASTER = 0.6;
const ILERI = 0.1;      // look-ahead (sn)
const ARALIK = 25;      // zamanlayıcı (ms)

export function sesKur() {
  let ctx = null, master = null, acik = false;
  let gurultu = null;                 // paylaşılan gürültü tamponu
  let motorG = null, hum = null, humF = null, humG = null;
  let zaman = null, sonrakiAtes = 0, mDevir = 800, mGaz = 0;
  let turboG = null, tOsc = null, tOscG = null, tBant = null, tGurG = null, oncekiGaz = 0;
  let marsG = null, sonKlak = -1;

  const simdi = () => ctx.currentTime;
  const yumusat = (param, deger, tc = 0.15 / 3) => param.setTargetAtTime(deger, simdi(), tc);

  function gurultuTamponu() {
    if (gurultu) return gurultu;
    const n = Math.floor(ctx.sampleRate * 1.0);
    gurultu = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = gurultu.getChannelData(0);
    let s = 12345;
    for (let i = 0; i < n; i++) { s = (s * 1664525 + 1013904223) >>> 0; d[i] = s / 2147483648 - 1; }
    return gurultu;
  }
  function gurultuKaynak(dongu = false) {
    const k = ctx.createBufferSource();
    k.buffer = gurultuTamponu();
    k.loop = dongu;
    return k;
  }
  function filtre(tip, f, q = 1) {
    const b = ctx.createBiquadFilter();
    b.type = tip; b.frequency.value = f; b.Q.value = q;
    return b;
  }
  function kazanc(v) { const g = ctx.createGain(); g.gain.value = v; return g; }

  /** Tek seferlik gürültü patlaması: filtre -> zarf -> hedef. */
  function patlama(t, hedef, tip, f, sure, seviye, q = 1) {
    const k = gurultuKaynak();
    const fl = filtre(tip, f, q), g = kazanc(0);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(seviye, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    k.connect(fl); fl.connect(g); g.connect(hedef);
    k.start(t, Math.random() * 0.5); k.stop(t + sure + 0.02);
  }

  // --- motor ---
  function ateslemePlanla(t) {
    const gaz = mGaz;
    const seviye = 0.18 + 0.32 * gaz;
    const kesim = 180 + (900 - 180) * ((sinirla(mDevir) - 800) / 3700) * (0.5 + 0.5 * gaz);
    patlama(t, motorG, "lowpass", kesim + 120 * gaz, 0.035 + 0.02 * (1 - gaz), seviye, 0.7);
    patlama(t, motorG, "bandpass", 2500, 0.006, 0.04 + 0.05 * gaz, 3); // dizel takırtısı
  }
  function tikla() {
    if (!ctx || !acik) return;
    const sinir = simdi() + ILERI;
    let n = 0;
    if (sonrakiAtes < simdi()) sonrakiAtes = simdi();
    while (sonrakiAtes < sinir && n++ < 32) {
      ateslemePlanla(sonrakiAtes);
      sonrakiAtes += 1 / motorFrekans(mDevir);
    }
  }
  function zamanlayiciDurdur() {
    if (zaman !== null) { clearInterval(zaman); zaman = null; }
  }
  function motorKur() {
    motorG = kazanc(0); motorG.connect(master);
    hum = ctx.createOscillator(); hum.type = "sawtooth"; hum.frequency.value = motorFrekans(800) / 2;
    humF = filtre("lowpass", 160, 0.7);
    humG = kazanc(0.12);
    hum.connect(humF); humF.connect(humG); humG.connect(motorG);
    hum.start();
  }

  // --- turbo ---
  function turboKur() {
    turboG = kazanc(0); turboG.connect(master);
    const k = gurultuKaynak(true);
    tBant = filtre("bandpass", 2000, 4); tGurG = kazanc(0);
    k.connect(tBant); tBant.connect(tGurG); tGurG.connect(turboG); k.start();
    tOsc = ctx.createOscillator(); tOsc.type = "sine"; tOsc.frequency.value = 2000;
    tOscG = kazanc(0);
    tOsc.connect(tOscG); tOscG.connect(turboG); tOsc.start();
  }

  return {
    async ac() {
      if (!ctx) {
        const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
        if (!AC) return;
        ctx = new AC();
        const komp = ctx.createDynamicsCompressor();
        master = kazanc(0);
        master.connect(komp); komp.connect(ctx.destination);
      }
      acik = true;
      try { await ctx.resume(); } catch { /* kullanıcı etkileşimi yoksa sessiz geç */ }
      master.gain.cancelScheduledValues(simdi());
      master.gain.setValueAtTime(master.gain.value, simdi());
      master.gain.linearRampToValueAtTime(MASTER, simdi() + 0.05);
    },

    kapat() {
      if (!ctx) { acik = false; return; }
      acik = false;
      zamanlayiciDurdur();
      master.gain.cancelScheduledValues(simdi());
      master.gain.setValueAtTime(master.gain.value, simdi());
      master.gain.linearRampToValueAtTime(0, simdi() + 0.08);
      ctx.suspend();
    },

    acikMi: () => acik,

    klak(siddet = 1) {
      if (!acik) return;
      const t = simdi();
      if (t - sonKlak < 0.04) return;
      sonKlak = t;
      const s = Math.min(1, Math.max(0.1, Number.isFinite(siddet) ? siddet : 1));
      const r = 0.9 + Math.random() * 0.2;
      patlama(t, master, "highpass", 3500 * r, 0.03, 0.25 * s, 1.5);       // metalik tık
      const o = ctx.createOscillator(); o.type = "sine";                    // tok
      const g = kazanc(0);
      const f = (90 + Math.random() * 50);
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * 0.5, t + 0.12);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.4 * s, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      o.connect(g); g.connect(master);
      o.start(t); o.stop(t + 0.14);
    },

    mars(sure = 1.2) {
      if (!acik) return;
      const t = simdi();
      const d = Number.isFinite(sure) ? Math.max(0.1, sure) : 1.2;
      marsG = kazanc(0);
      const o = ctx.createOscillator(); o.type = "square";
      o.frequency.setValueAtTime(60, t);
      o.frequency.linearRampToValueAtTime(110, t + d);
      const lfo = ctx.createOscillator(); lfo.type = "sine"; lfo.frequency.value = 12 + Math.random() * 6;
      const lfoG = kazanc(0.06);
      const fl = filtre("lowpass", 500, 0.8);
      lfo.connect(lfoG); lfoG.connect(marsG.gain);
      o.connect(fl); fl.connect(marsG); marsG.connect(master);
      marsG.gain.setValueAtTime(0, t);
      marsG.gain.linearRampToValueAtTime(0.1, t + 0.1);
      marsG.gain.setValueAtTime(0.1, t + d - 0.1);
      marsG.gain.linearRampToValueAtTime(0, t + d);
      o.start(t); lfo.start(t); o.stop(t + d + 0.02); lfo.stop(t + d + 0.02);
    },

    motor(devir, gaz) {
      if (!acik) return;
      if (!motorG) motorKur();
      mDevir = sinirla(devir);
      mGaz = Number.isFinite(gaz) ? Math.min(1, Math.max(0, gaz)) : 0;
      yumusat(motorG.gain, 0.5 + 0.5 * mGaz);
      yumusat(hum.frequency, motorFrekans(mDevir) / 2);
      yumusat(humF.frequency, 140 + 260 * mGaz);
      yumusat(humG.gain, 0.08 + 0.06 * mGaz);
      if (zaman === null) {
        sonrakiAtes = simdi();
        zaman = setInterval(tikla, ARALIK);
        if (zaman && typeof zaman.unref === "function") zaman.unref();
      }
    },

    turbo(devir, gaz) {
      if (!acik) return;
      if (!turboG) turboKur();
      const g = Number.isFinite(gaz) ? Math.min(1, Math.max(0, gaz)) : 0;
      const d = (sinirla(devir) - 800) / 3700;
      const f = turboFrekans(devir, g);
      const seviye = d * g;
      yumusat(turboG.gain, 1);
      yumusat(tBant.frequency, f);
      yumusat(tOsc.frequency, f);
      yumusat(tOscG.gain, 0.035 * seviye);
      yumusat(tGurG.gain, 0.22 * seviye);
      if (oncekiGaz > 0.6 && g < 0.2 && d > 0.15) {
        patlama(simdi(), master, "bandpass", 2500, 0.2, 0.18, 0.8); // blow-off "püf"
      }
      oncekiGaz = g;
    },

    sustur() {
      zamanlayiciDurdur();
      if (!ctx) return;
      for (const g of [motorG, turboG, marsG]) {
        if (!g) continue;
        g.gain.cancelScheduledValues(simdi());
        g.gain.setTargetAtTime(0, simdi(), 0.1 / 3);
      }
      oncekiGaz = 0;
    },
  };
}
