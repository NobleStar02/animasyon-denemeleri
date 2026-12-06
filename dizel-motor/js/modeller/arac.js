// Araç: Peugeot Rifter'dan esinlenen stilize kompakt MPV/van (logosuz).
// Ön = +x, sol = +z, yukarı = +y, zemin y = 0. Motor bölmesi (x ≈ 1.2–2.2) kaputun altında boş bırakılır.
import * as THREE from "three";
import { RENK, mat, vurgula, mesh } from "../ortak.js";
import { parcaMontaj } from "../mantik/montaj.js";

const TEKER_R = 0.33;
const X_ON = 1.39;
const X_ARKA = -1.395;
const Z_IZ = 0.775;
const XRAY_MIN = 0.12;

function kutu(w, h, d, x, y, z, m) {
  return mesh(new THREE.BoxGeometry(w, h, d), m, [x, y, z]);
}

/** Yan paneli (tekerlek yuvalı) x-y düzleminde kabuk olarak çıkarır. */
function yanPanelGeo() {
  const s = new THREE.Shape();
  const yuva = (cx) => {
    s.lineTo(cx - 0.4, 0.25);
    s.lineTo(cx - 0.4, 0.33);
    s.absarc(cx, 0.33, 0.4, Math.PI, 0, true);
    s.lineTo(cx + 0.4, 0.25);
  };
  s.moveTo(-2.2, 0.25);
  yuva(X_ARKA);
  yuva(X_ON);
  s.lineTo(2.2, 0.25);
  s.lineTo(2.2, 0.88);
  s.lineTo(1.2, 1.0);
  s.lineTo(-2.2, 1.0);
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false, curveSegments: 8 });
}

function kaplamaGeo(cx) {
  const s = new THREE.Shape();
  s.moveTo(cx - 0.47, 0.25);
  s.lineTo(cx - 0.47, 0.33);
  s.absarc(cx, 0.33, 0.47, Math.PI, 0, true);
  s.lineTo(cx + 0.47, 0.25);
  s.lineTo(cx + 0.39, 0.25);
  s.lineTo(cx + 0.39, 0.33);
  s.absarc(cx, 0.33, 0.39, 0, Math.PI, false);
  s.lineTo(cx - 0.39, 0.25);
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: false, curveSegments: 8 });
}

function yanCamGeo(poly, kalinlik = 0.02) {
  const s = new THREE.Shape(poly.map(([x, y]) => new THREE.Vector2(x, y)));
  return new THREE.ExtrudeGeometry(s, { depth: kalinlik, bevelEnabled: false });
}

export function olustur() {
  const grup = new THREE.Group();
  const parcalar = [];
  const solulur = []; // röntgenle saydamlaşan malzemeler { m, taban }

  /** Parça oluşturucu: her parçanın kendi malzemeleri (vurgu birbirine sızmasın). */
  function parca(ad, aciklama, sira, ofset, yap) {
    const nesne = new THREE.Group();
    nesne.name = ad;
    const onbellek = new Map();
    const m = (renk, { taban = 1, ...o } = {}) => {
      const anahtar = renk + JSON.stringify(o) + taban;
      if (!onbellek.has(anahtar)) {
        const mm = mat(renk, o);
        mm.transparent = true;
        mm.opacity = taban;
        mm.depthWrite = taban >= 0.99;
        onbellek.set(anahtar, mm);
        solulur.push({ m: mm, taban, camMi: taban < 0.99 });
      }
      return onbellek.get(anahtar);
    };
    yap(nesne, m);
    grup.add(nesne);
    const p = { ad, nesne, aciklama, montajSirasi: sira, montajOfset: ofset, _asil: nesne.position.clone(), _vurgu: false };
    parcalar.push(p);
    return p;
  }

  const yanlar = [1, -1]; // +z sol, -z sağ

  // --- Gövde: taban, yan paneller, ön/arka alt duvarlar, ön duvar ---
  parca("Gövde", "Monokok çelik gövde: taban, yan paneller ve motor bölmesi ön duvarı; bölme üstü kaputla kapanır.", 45, [0, -1.2, 0], (n, m) => {
    const g = m(RENK.govde);
    const k = m(RENK.govdeKoyu);
    for (const sg of yanlar) {
      const y = mesh(yanPanelGeo(), g);
      y.position.z = sg > 0 ? 0.865 : -0.925;
      n.add(y);
    }
    n.add(kutu(3.2, 0.04, 1.5, -0.5, 0.46, 0, k)); // kabin tabanı
    n.add(kutu(0.06, 0.7, 1.72, 1.17, 0.65, 0, g)); // ön duvar
    n.add(kutu(0.08, 0.3, 1.72, 2.16, 0.7, 0, g)); // burun paneli
    n.add(kutu(0.05, 0.45, 1.72, -2.17, 0.77, 0, g)); // arka alt panel
  });

  parca("İç kabin", "Sadeleştirilmiş iç mekân: gösterge paneli, direksiyon ve iki sıra koltuk.", 46, [0, 1.0, 0], (n, m) => {
    const k = m("#3b3f45");
    n.add(kutu(0.22, 0.4, 1.7, 1.02, 0.75, 0, k));
    n.add(kutu(0.04, 0.3, 0.3, 0.9, 0.95, 0.4, m(RENK.plastik)));
    for (const [x, zs] of [[0.4, [0.4, -0.4]], [-0.5, [0.0]], [-1.45, [0.0]]]) {
      for (const z of zs) {
        const w = x === 0.4 ? 0.5 : 1.4;
        n.add(kutu(0.5, 0.14, x === 0.4 ? w : 1.4, x, 0.6, z, k));
        n.add(kutu(0.1, 0.55, x === 0.4 ? w : 1.4, x - 0.22, 0.92, z, k));
      }
    }
  });

  parca("Çamurluk kaplamaları", "Siyah plastik tekerlek yuvası ve eşik kaplamaları taş ve çizik hasarına karşı korur.", 47, [0, -0.6, 0], (n, m) => {
    const p = m(RENK.plastik);
    for (const sg of yanlar) {
      const z = sg > 0 ? 0.925 : -0.96;
      for (const cx of [X_ARKA, X_ON]) {
        const c = mesh(kaplamaGeo(cx), p);
        c.position.z = z;
        n.add(c);
      }
      n.add(kutu(1.5, 0.16, 0.035, 0, 0.33, sg * 0.9425, p)); // eşik
    }
  });

  parca("Kaput", "Kısa ve hafif eğimli kaput, enine yerleşik motoru örter ve alttan bakım için açılır.", 48, [0, 1.4, 0], (n, m) => {
    const g = m(RENK.govde);
    const e = Math.atan2(0.12, 0.97);
    const h = kutu(1.0, 0.04, 1.72, 1.685, 1.12, 0, g);
    h.rotation.z = -e;
    n.add(h);
    // yükseltilmiş kaputun yan ve ön boşluklarını kapatan çamurluk üst sacları
    for (const sg of yanlar) {
      const yan = kutu(1.0, 0.2, 0.03, 1.685, 1.02, sg * 0.845, g);
      yan.rotation.z = -e;
      n.add(yan);
    }
    n.add(kutu(0.03, 0.2, 1.7, 2.17, 0.97, 0, g));
    for (const sg of yanlar) {
      const kn = kutu(0.9, 0.03, 0.05, 1.7, 1.145, sg * 0.4, m(RENK.govdeKoyu));
      kn.rotation.z = -e;
      n.add(kn);
    }
  });

  parca("Tavan", "Yüksek düz tavan ve A, B, C, D sütunları geniş iç hacim ve rahat giriş sağlar.", 49, [0, 1.3, 0], (n, m) => {
    const g = m(RENK.govde);
    const k = m(RENK.govdeKoyu);
    n.add(kutu(2.7, 0.06, 1.76, -0.8, 1.83, 0, g));
    for (const sg of yanlar) {
      const z = sg * 0.9;
      for (const x of [0.0, -1.2]) n.add(kutu(0.09, 0.8, 0.06, x, 1.4, z, g));
      n.add(kutu(0.09, 0.8, 0.06, -2.12, 1.4, z, g));
      n.add(kutu(2.3, 0.05, 0.06, -1.0, 1.04, z, k)); // pencere alt çıtası
      const ap = kutu(0.07, 1.046, 0.06, 0.875, 1.41, z, g);
      ap.rotation.z = Math.atan2(0.65, 0.82);
      n.add(ap);
    }
    n.add(kutu(0.06, 0.06, 1.76, 0.56, 1.83, 0, g)); // ön kenar
  });

  parca("Tavan rayları", "Tavan üstündeki boyuna raylar bagaj taşıyıcı ve çatı kutusu bağlantısı için kullanılır.", 50, [0, 1.5, 0], (n, m) => {
    const p = m(RENK.plastik);
    for (const sg of yanlar) {
      n.add(kutu(2.3, 0.05, 0.05, -0.85, 1.9, sg * 0.7, p));
      for (const x of [0.2, -0.85, -1.9]) n.add(kutu(0.06, 0.04, 0.05, x, 1.875, sg * 0.7, p));
    }
  });

  parca("Ön tampon", "Siyah plastik alt kısımlı ön tampon; hava girişi ızgarasını ve çarpma emilimini sağlar.", 51, [1.2, 0, 0], (n, m) => {
    const p = m(RENK.plastik);
    n.add(kutu(0.14, 0.3, 1.8, 2.17, 0.4, 0, p));
    n.add(kutu(0.1, 0.1, 1.76, 2.19, 0.59, 0, m(RENK.govde)));
    n.add(kutu(0.04, 0.16, 1.0, 2.22, 0.72, 0, p)); // ızgara
    for (const sg of yanlar) n.add(kutu(0.05, 0.1, 0.3, 2.215, 0.38, sg * 0.55, m("#1a1c1f")));
  });

  parca("Arka tampon", "Arka tampon alt kısmı siyah plastiktir; küçük park çarpmalarını karşılar.", 52, [-1.2, 0, 0], (n, m) => {
    const p = m(RENK.plastik);
    n.add(kutu(0.12, 0.34, 1.82, -2.18, 0.42, 0, p));
    n.add(kutu(0.04, 0.08, 1.0, -2.23, 0.5, 0, m("#1a1c1f")));
  });

  // cam: ön cam
  parca("Ön cam", "Eğimli lamine ön cam sürücüye geniş görüş sağlar ve kaza anında parçalanmadan tutunur.", 53, [0.8, 0.9, 0], (n, m) => {
    const c = kutu(0.02, 1.0, 1.66, 0.875, 1.41, 0, m(RENK.cam, { taban: 0.55, puruz: 0.15 }));
    c.rotation.z = Math.atan2(0.65, 0.82);
    c.castShadow = false;
    n.add(c);
  });

  parca("Yan camlar", "Büyük yan camlar kabine bol ışık alır; ön kapı ve arka çeyrek camlarından oluşur.", 54, [0, 0.5, 0], (n, m) => {
    const c = m(RENK.cam, { taban: 0.55, puruz: 0.15 });
    for (const sg of yanlar) {
      const z = sg > 0 ? 0.88 : -0.9;
      const on = mesh(yanCamGeo([[0.06, 1.07], [1.1, 1.07], [0.53, 1.78], [0.06, 1.78]]), c);
      on.position.z = z;
      const arka = mesh(yanCamGeo([[-2.08, 1.07], [-1.26, 1.07], [-1.26, 1.78], [-2.08, 1.78]]), c);
      arka.position.z = z;
      for (const o of [on, arka]) { o.castShadow = false; n.add(o); }
    }
  });

  parca("Ön kapılar", "Sürücü ve yolcu için geleneksel menteşeli ön kapılar; kolu ve kesim çizgileri görünür.", 55, [0, 0.3, 0], (n, m) => {
    const g = m(RENK.govde);
    const cizgi = m("#3a3e44");
    const kol = m(RENK.plastik);
    for (const sg of yanlar) {
      const z = sg * 0.935;
      n.add(kutu(0.95, 0.56, 0.02, 0.5, 0.7, z, g));
      for (const x of [0.03, 0.97]) n.add(kutu(0.012, 0.58, 0.022, x, 0.7, sg * 0.938, cizgi));
      n.add(kutu(0.14, 0.03, 0.03, 0.2, 0.88, sg * 0.95, kol));
    }
  });

  for (const sg of yanlar) {
    const taraf = sg > 0 ? "sol" : "sağ";
    parca(`Kayar yan kapı (${taraf})`, `Arka yolcu için ${taraf} taraf kayar kapı; dar park yerlerinde çarpmadan ray üzerinde açılır.`, sg > 0 ? 56 : 57, [0, 0.2, sg * 1.3], (n, m) => {
      const g = m(RENK.govde);
      const cizgi = m("#3a3e44");
      const cam = m(RENK.cam, { taban: 0.55, puruz: 0.15 });
      const z = sg * 0.935;
      n.add(kutu(1.1, 0.56, 0.02, -0.6, 0.7, z, g));
      for (const x of [-0.05, -1.15]) n.add(kutu(0.012, 0.58, 0.022, x, 0.7, sg * 0.938, cizgi));
      n.add(kutu(0.14, 0.03, 0.03, -0.3, 0.88, sg * 0.95, m(RENK.plastik)));
      n.add(kutu(1.05, 0.7, 0.02, -0.6, 1.425, sg * 0.9, cam));
      n.add(kutu(1.1, 0.025, 0.025, -0.6, 1.0, sg * 0.94, cizgi));
      // ray çizgisi: kapının arkaya kaydığı yol
      n.add(kutu(1.0, 0.03, 0.025, -1.65, 0.72, sg * 0.94, m(RENK.plastik)));
    });
  }

  parca("Arka bagaj kapısı", "Dik arka bagaj kapısı büyük cam ve kolla yük yüklemeyi kolaylaştırır; yukarı açılır.", 58, [-1.4, 0.5, 0], (n, m) => {
    const g = m(RENK.govde);
    n.add(kutu(0.05, 0.4, 1.68, -2.18, 0.76, 0, g));
    n.add(kutu(0.05, 0.1, 1.68, -2.18, 1.78, 0, g));
    for (const sg of yanlar) n.add(kutu(0.05, 0.9, 0.1, -2.18, 1.3, sg * 0.79, g));
    const cam = kutu(0.03, 0.72, 1.48, -2.185, 1.38, 0, m(RENK.cam, { taban: 0.55, puruz: 0.15 }));
    cam.castShadow = false;
    n.add(cam);
    n.add(kutu(0.04, 0.05, 0.3, -2.215, 0.92, 0, m(RENK.plastik)));
  });

  parca("Farlar", "LED gündüz farları ve ana farlar ön köşelerde yer alır; gece görüşü sağlar.", 59, [1.0, 0.3, 0], (n, m) => {
    const f = m(RENK.far, { isik: RENK.far });
    for (const sg of yanlar) {
      n.add(kutu(0.05, 0.16, 0.34, 2.19, 0.76, sg * 0.68, f));
      n.add(kutu(0.05, 0.04, 0.26, 2.2, 0.62, sg * 0.68, m("#d8e8ff", { isik: "#d8e8ff" })));
    }
  });

  parca("Stoplar", "Dikey duran arka stop lambaları fren ve sinyal bilgisini arkadaki araca iletir.", 60, [-1.0, 0.3, 0], (n, m) => {
    const s = m(RENK.stop, { isik: "#7a1710" });
    for (const sg of yanlar) n.add(kutu(0.04, 0.78, 0.1, -2.22, 1.05, sg * 0.895, s));
  });

  // --- Tekerlekler ---
  const donenler = [];
  const tekerKonum = [
    ["Ön sol teker", X_ON, Z_IZ, 61],
    ["Ön sağ teker", X_ON, -Z_IZ, 62],
    ["Arka sol teker", X_ARKA, Z_IZ, 63],
    ["Arka sağ teker", X_ARKA, -Z_IZ, 64],
  ];
  for (const [ad, x, z, sira] of tekerKonum) {
    const p = parca(ad, "Alaşım jantlı lastik; ön tekerler motordan güç alır ve aracı sürer.", sira, [0, 0, Math.sign(z) * 1.2], (n) => {
      const lastik = mat(RENK.lastik, { puruz: 0.9 });
      const jant = mat(RENK.jant, { metal: 0.6, puruz: 0.35 });
      const don = new THREE.Group();
      const l = mesh(new THREE.CylinderGeometry(TEKER_R, TEKER_R, 0.2, 16), lastik);
      l.rotation.x = Math.PI / 2;
      don.add(l);
      const j = mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.21, 12), jant);
      j.rotation.x = Math.PI / 2;
      don.add(j);
      for (let i = 0; i < 5; i++) {
        const sp = kutu(0.4, 0.05, 0.215, 0, 0, 0, mat(RENK.metalKoyu, { metal: 0.5 }));
        sp.rotation.z = (i * Math.PI) / 5;
        don.add(sp);
      }
      n.add(don);
      n.userData.don = don;
      n.position.set(x, TEKER_R, z);
    });
    p._asil.copy(p.nesne.position);
    donenler.push(p.nesne.userData.don);
  }

  // --- Davranış ---
  let tekerAci = 0;
  let ilerleCagrildi = false;
  const ofsetV = new THREE.Vector3();

  function ilerle(mesafe) {
    grup.position.x = mesafe;
    tekerAci = -mesafe / TEKER_R;
    for (const d of donenler) d.rotation.z = tekerAci;
    ilerleCagrildi = true;
  }

  function guncelle(durum) {
    // montaj
    for (const p of parcalar) {
      const k = parcaMontaj(durum.montaj ?? 1, p.montajSirasi, durum.montajToplam ?? 65);
      ofsetV.set(...p.montajOfset).multiplyScalar(1 - k).add(p._asil);
      p.nesne.position.copy(ofsetV);
      const v = durum.vurgu ? durum.vurgu.has(p.ad) : false;
      if (v !== p._vurgu) {
        vurgula(p.nesne, v);
        p._vurgu = v;
      }
    }
    // röntgen: yalnızca opaklık (yeniden derleme yok)
    const r = Math.min(1, Math.max(0, durum.rontgen ?? 0));
    for (const s of solulur) {
      s.m.opacity = s.taban + (XRAY_MIN - s.taban) * r;
      s.m.depthWrite = r < 0.01 && s.taban >= 0.99;
    }
    // tekerlekler yalnızca bölüm 6'da (ilerle çağrılmadıysa boşta dönüş)
    if (durum.bolum === 6 && !ilerleCagrildi) {
      tekerAci -= (durum.dt || 0) * (durum.hiz ?? 1) * 6;
      for (const d of donenler) d.rotation.z = tekerAci;
    }
    ilerleCagrildi = false;
  }

  return { grup, parcalar, guncelle, ilerle };
}
