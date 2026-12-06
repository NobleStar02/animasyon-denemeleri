// Bölümler: metinler, kamera ayarları ve her bölümün etkileşimleri.
// main.js her bölüm için: gir(durum, modeller, kontrolAlani, { kamera, ses }) → her kare guncelle(durum, modeller) → cik(durum, modeller).
// Bir anda yalnızca bir bölüm etkin olduğu için bölüm durumu modül düzeyindeki tek "oturum"da tutulur;
// cik() her şeyi (dinleyiciler, grup konumları, gaz, hız, devir, montaj) varsayılana döndürür.
import { evre, atesHizi, aciAdimi, ATESLEME_SIRASI } from "./mantik/motor.js";
import { parcaMontaj } from "./mantik/montaj.js";
import { kesitBilgisi } from "./modeller/kesit.js";
import { kaydirici, dugme, dugmeSirasi, gosterge, bilgi, silindirSirasi } from "./arayuz.js";

const TUM = ["arac", "motor", "yakit", "turbo", "aktarma"];
const EVRE_AD = { emme: "Emme", sikistirma: "Sıkıştırma", is: "İş", egzoz: "Egzoz" };
const EVRE_BAS = { emme: 360, sikistirma: 540, is: 0, egzoz: 180 };
const sayi = (v, b = 0) => v.toLocaleString("tr-TR", { minimumFractionDigits: b, maximumFractionDigits: b });
const yuvarla = (v, adim) => Math.round(v / adim) * adim;
const yaklas = (a, b, hiz, dt) => a + (b - a) * Math.min(1, hiz * dt);

// ---------------------------------------------------------------- oturum (temizlik)
let ot = null;
function oturumAc(ek) {
  oturumKapat();
  ot = { temizle: [], gostergeT: 0, ...ek };
  return ot;
}
function oturumKapat() {
  if (!ot) return;
  for (const f of ot.temizle.splice(0)) {
    try { f(); } catch (e) { console.error(e); }
  }
  ot = null;
}
function dinle(hedef, olay, fn, sec) {
  hedef.addEventListener(olay, fn, sec);
  ot.temizle.push(() => hedef.removeEventListener(olay, fn, sec));
}
/** Saniyede ~10 kez çalışan gösterge yenileyicisi. */
function seyrek(durum, fn) {
  ot.gostergeT -= durum.dt;
  if (ot.gostergeT > 0) return;
  ot.gostergeT = 0.1;
  fn();
}

// Grupların özgün x konumu (ör. motor grubu x=1.62'de kurulur); bölüm 6 bunun üstüne ofset ekler.
const asilX = new WeakMap();
function grupX(grup, ofset) {
  if (!asilX.has(grup)) asilX.set(grup, grup.position.x);
  grup.position.x = asilX.get(grup) + ofset;
}

/** Her bölümün çıkışında: durumu ve grup konumlarını varsayılana döndür. */
function sifirla(durum, modeller) {
  oturumKapat();
  Object.assign(durum, { gaz: 0, hiz: 1, devir: 800, motorCalisiyor: true, montaj: 1 });
  durum.vurgu = new Set();
  modeller.arac?.ilerle?.(0);
  for (const [ad, m] of Object.entries(modeller)) if (m?.grup && ad !== "arac") grupX(m.grup, 0);
}

const temel = (b) => ({
  rontgen: 0,
  vurgu: [],
  kontroller: [],
  gorunur: TUM,
  gir() { oturumAc(); },
  cik: sifirla,
  guncelle() {},
  ...b,
});

// ---------------------------------------------------------------- bölümler
const giris = temel({
  no: 0,
  ad: "Giriş",
  baslik: "Dizel motor nasıl çalışır?",
  metin:
    "Bu sayfada bir aracın 1.5 litrelik turbo dizel motorunu parça parça keşfedeceksin: yakıtın yolu, dört zaman, dört silindirin uyumu, turbo ve gücün tekerleğe gidişi. Dizelin benzinliden temel farkı şu: ateşleme bujisi yok. Hava çok sıkıştırılınca ısınır, içine püskürtülen yakıt da bu sıcak havada kendiliğinden tutuşur.",
  dene: "Aracı fareyle (telefonda parmağınla) döndür, tekerlekle yakınlaş; sonra “Sonraki”ye bas.",
  kamera: { mod: "3d", hedef: [0.1, 0.85, 0], uzaklik: 7.6, yon: [1, 0.42, 0.85], tel: { hedef: [0, 0.9, 0], uzaklik: 16 } },
});

const MONTAJ_SURE = 9;
const montaj = temel({
  no: 1,
  ad: "Montaj",
  baslik: "Parça parça montaj",
  metin:
    "Önce motor bloğu, krank mili, pistonlar ve silindir kapağı yerine oturur; ardından yakıt sistemi, turbo, şanzıman ve en son gövde gelir. Gövde yarı saydam (röntgen görünümü), böylece kaputun altındaki motoru görebilirsin. Motor enine yerleştirilmiştir ve ön tekerlekleri çevirir.",
  dene: "Sesi açıp “Tekrar oynat”a bas: her parça yerine oturduğunda bir “klak” duyarsın.",
  rontgen: 0.85,
  kontroller: ["tekrar"],
  kamera: { mod: "izometrik", hedef: [0.2, 1.2, 0], uzaklik: 10.5, tel: { uzaklik: 19 } },
  gir(durum, modeller, alan, { ses } = {}) {
    oturumAc({ ses });
    durum.montaj = 0;
    ot.montajT = -0.6; // kamera yerine otursun diye kısa bekleme
    ot.parcalar = this.gorunur.flatMap((g) => modeller[g]?.parcalar ?? []);
    ot.oturdu = new Set();
    if (alan) {
      const s = dugmeSirasi(alan, 1);
      dugme(s, "↻ Tekrar oynat", {
        tik: () => {
          durum.montaj = 0;
          ot.montajT = 0;
          ot.oturdu.clear();
        },
      });
    }
  },
  guncelle(durum) {
    if (!ot?.parcalar) return;
    ot.montajT += durum.dt;
    durum.montaj = Math.min(1, Math.max(0, ot.montajT / MONTAJ_SURE));
    let yeni = 0;
    for (const p of ot.parcalar) {
      if (ot.oturdu.has(p)) continue;
      if (parcaMontaj(durum.montaj, p.montajSirasi, durum.montajToplam ?? 65) >= 1) {
        ot.oturdu.add(p);
        yeni++;
      }
    }
    if (yeni > 0 && durum.montaj > 0) ot.ses?.klak(Math.min(1, 0.6 + 0.15 * yeni));
  },
});

const yakit = temel({
  no: 2,
  ad: "Yakıt",
  baslik: "Yakıtın yolu",
  metin:
    "Motorin depodan alçak basınç pompasıyla (≈3–5 bar) çekilir, filtrede su ve kirden arınır. Motorun çevirdiği yüksek basınç pompası onu ≈1600–2000 bar'a sıkıştırıp ortak hatta (common rail) biriktirir; bu motorda ≈1750 bar. Enjektörler bu hattan beslenir ve elektronik komutla milisaniyelik püskürtmeler yapar.",
  dene: "Akan noktaları depodan enjektörlere kadar izle; sonra pompaların üzerine gelip basınçlarını oku.",
  rontgen: 0.9,
  vurgu: ["Yakıt deposu", "Alçak basınç pompası", "Yakıt filtresi", "Yüksek basınç pompası", "Ortak hat (common rail)", "Enjektör 1", "Enjektör 2", "Enjektör 3", "Enjektör 4", "Yakıt hatları"],
  kamera: { mod: "3d", hedef: [0.45, 0.55, 0], uzaklik: 6.4, yon: [0.55, 0.75, 1], tel: { uzaklik: 15 } },
});

const dortZaman = temel({
  no: 3,
  ad: "4 Zaman",
  baslik: "Dört zaman",
  metin:
    "Tek silindiri kesitten görüyorsun; bir çevrim krankın iki turudur. Dizelde buji yok: hava ≈16:1 (temsilî çizim) oranında sıkışınca ≈600 °C'ye ısınır ve enjektörün püskürttüğü motorin bu sıcak havada kendiliğinden tutuşur. Odadaki kızdırma bujisi yalnızca soğuk motoru çalıştırırken havayı ısıtmaya yardım eder.",
  dene: "“Sıkıştırma”ya bas, hızı düşük tut ve sıcaklığın tırmanışını izle; hızı sıfıra çekip tutuşma anında dur.",
  gorunur: ["kesit"],
  kontroller: ["hiz", "evre"],
  kamera: { mod: "3d", hedef: [0, 1.25, 5], uzaklik: 4, yon: [0.6, 0.25, 1], tel: { uzaklik: 7.6 } },
  gir(durum, modeller, alan) {
    oturumAc();
    const VARSAYILAN = 0.03; // 800 d/d'de bir zaman ≈1,25 sn, tam çevrim ≈5 sn
    durum.hiz = VARSAYILAN;
    if (!alan) return;
    // kaydırıcı konumu s → hız = s² (yavaş uçta ince ayar)
    const cevrimSn = (h) => 720 / (aciAdimi(800, 1, h) || 1);
    kaydirici(alan, {
      etiket: "Hız",
      min: 0, max: 1, adim: 0.01, deger: Math.sqrt(VARSAYILAN),
      bicim: (s) => (s === 0 ? "durdu" : `1 çevrim ≈ ${sayi(cevrimSn(s * s), cevrimSn(s * s) < 2 ? 2 : 1)} sn`),
      degisti: (s) => (durum.hiz = s * s),
    });
    const sira = dugmeSirasi(alan, 4);
    ot.evreDugme = {};
    for (const ev of ["emme", "sikistirma", "is", "egzoz"]) {
      ot.evreDugme[ev] = dugme(sira, EVRE_AD[ev], {
        tik: () => {
          durum.krankAci = EVRE_BAS[ev];
          ot.gostergeT = 0;
        },
      });
      ot.evreDugme[ev].setAttribute("aria-pressed", "false");
    }
    ot.g = gosterge(alan, [
      { ad: "evre", etiket: "krank" },
      { ad: "T", etiket: "sıcaklık" },
      { ad: "P", etiket: "basınç" },
    ]);
    ot.b = bilgi(alan);
  },
  guncelle(durum) {
    if (!ot?.g) return;
    seyrek(durum, () => {
      const k = kesitBilgisi(durum.krankAci);
      ot.g.yaz("evre", EVRE_AD[k.evre], `krank ${Math.round(durum.krankAci)}°`);
      ot.g.yaz("T", `≈${sayi(yuvarla(k.sicaklikC, 10))} °C`);
      ot.g.yaz("P", `≈${sayi(k.basincBar < 10 ? k.basincBar : yuvarla(k.basincBar, 5), k.basincBar < 10 ? 1 : 0)} bar`);
      ot.b.yaz(k.aciklama);
      for (const [ev, d] of Object.entries(ot.evreDugme)) {
        const a = String(ev === k.evre);
        if (d.getAttribute("aria-pressed") !== a) d.setAttribute("aria-pressed", a);
      }
    });
  },
});

const MARS_SURE = 1.2;
const dortSilindir = temel({
  no: 4,
  ad: "4 Silindir",
  baslik: "Dört silindir birlikte",
  metin:
    "Ateşleme sırası 1-3-4-2: krank her yarım turda (180°) bir silindire iş zamanı verir. İtmeler eşit aralıkla, krankın iki ucuna dönüşümlü gelir; motor dengeli ve az titreşimle döner. Saniyedeki ateşleme = devir ÷ 60 × 2. Kızdırma bujileri yalnızca soğuk çalıştırmada devreye girer.",
  dene: "“Ağır çekim”i aç, iş zamanının 1→3→4→2 dolaştığını izle; sonra sesi açıp “Marş”a bas.",
  rontgen: 0.9,
  gorunur: ["arac", "motor", "yakit", "aktarma"], // turbo/manifoldlar pistonları örtmesin
  kontroller: ["devir"],
  kamera: { mod: "3d", hedef: [1.6, 0.86, 0], uzaklik: 2.3, yon: [1, 0.62, 0.5], tel: { uzaklik: 3.6 } },
  gir(durum, modeller, alan, { ses } = {}) {
    oturumAc({ ses, marsBitis: 0 });
    durum.devir = 800;
    durum.motorCalisiyor = true;
    if (!alan) return;
    kaydirici(alan, {
      etiket: "Devir",
      min: 800, max: 4500, adim: 50, deger: 800,
      bicim: (v) => `${sayi(v)} d/d`,
      degisti: (v) => (durum.devir = v),
    });
    const sira = dugmeSirasi(alan, 2);
    const mars = dugme(sira, "Marş", {
      ana: true,
      tik: () => {
        if (!durum.motorCalisiyor) return;
        durum.motorCalisiyor = false;
        ot.ses?.sustur();
        ot.ses?.mars(MARS_SURE);
        ot.marsBitis = durum.t + MARS_SURE;
        mars.disabled = true;
      },
    });
    ot.marsDugme = mars;
    const agir = dugme(sira, "Ağır çekim", {
      tik: () => {
        durum.hiz = durum.hiz < 1 ? 1 : 0.03;
        agir.setAttribute("aria-pressed", String(durum.hiz < 1));
      },
    });
    agir.setAttribute("aria-pressed", "false");
    ot.g = gosterge(alan, [
      { ad: "devir", etiket: "devir (d/d)" },
      { ad: "ates", etiket: "ateşleme / sn" },
      { ad: "is", etiket: "iş zamanında" },
    ]);
    ot.s = silindirSirasi(alan);
  },
  guncelle(durum) {
    if (!ot) return;
    if (!durum.motorCalisiyor && ot.marsBitis) {
      // marş motoru krankı yavaşça (≈250 d/d) çevirir
      durum.krankAci = (durum.krankAci + aciAdimi(250, durum.dt, durum.hiz)) % 720;
      if (durum.t >= ot.marsBitis) {
        durum.motorCalisiyor = true;
        ot.marsBitis = 0;
        if (ot.marsDugme) ot.marsDugme.disabled = false;
      }
    }
    if (durum.motorCalisiyor) ot.ses?.motor(durum.devir, 0.15);
    if (!ot.g) return;
    seyrek(durum, () => {
      const calisiyor = durum.motorCalisiyor;
      ot.g.yaz("devir", calisiyor ? sayi(durum.devir) : "marş…");
      ot.g.yaz("ates", calisiyor ? `≈${sayi(atesHizi(durum.devir), 1)}` : "–");
      const is = ATESLEME_SIRASI.find((s) => evre(s, durum.krankAci) === "is");
      ot.g.yaz("is", `silindir ${is}`);
      for (let i = 0; i < 4; i++) {
        const ev = evre(i + 1, durum.krankAci);
        ot.s.yaz(i, EVRE_AD[ev], ev);
      }
    });
  },
});

const turbo = temel({
  no: 5,
  ad: "Turbo",
  baslik: "Turbo ve hava yolu",
  metin:
    "Egzoz gazı boşa gitmesin diye turbonun türbinini çevirir. Aynı mildeki kompresör dışarıdan aldığı havayı sıkıştırır; sıkışan hava ısınır, ara soğutucu onu soğutur. Soğuk ve sıkışık hava daha yoğundur: silindire daha çok oksijen girer, böylece daha çok yakıt yakılıp daha çok güç alınır.",
  dene: "“Gaz ver”i basılı tut (ya da Boşluk tuşu): devir ve turbo hızlanır; bırakınca turbonun yavaşça söndüğünü duy.",
  rontgen: 0.9,
  vurgu: ["Turbo türbini", "Turbo kompresörü", "Ara soğutucu", "Emme manifoldu", "Egzoz manifoldu", "Egzoz hattı"],
  kontroller: ["gaz"],
  kamera: { mod: "3d", hedef: [1.15, 0.75, 0], uzaklik: 4, yon: [-0.25, 0.85, 0.75], tel: { uzaklik: 6.4 } },
  gir(durum, modeller, alan, { ses } = {}) {
    oturumAc({ ses, gazHedef: 0 });
    durum.gaz = 0;
    if (!alan) return;
    const sira = dugmeSirasi(alan, 1);
    const gd = dugme(sira, "Gaz ver (basılı tut)", { ana: true });
    gd.classList.add("gaz");
    const bas = (e) => {
      e?.preventDefault?.();
      ot.gazHedef = 1;
      gd.setAttribute("aria-pressed", "true");
    };
    const birak = () => {
      if (!ot) return;
      ot.gazHedef = 0;
      gd.setAttribute("aria-pressed", "false");
    };
    dinle(gd, "pointerdown", (e) => {
      bas(e);
      try { gd.setPointerCapture(e.pointerId); } catch { /* yoksay */ }
    });
    for (const o of ["pointerup", "pointercancel", "lostpointercapture"]) dinle(gd, o, birak);
    dinle(gd, "pointerleave", (e) => { if (!gd.hasPointerCapture?.(e.pointerId)) birak(); });
    dinle(gd, "contextmenu", (e) => e.preventDefault());
    const bosluk = (e) => e.code === "Space" && !(e.target instanceof HTMLInputElement);
    dinle(window, "keydown", (e) => {
      if (!bosluk(e)) return;
      e.preventDefault();
      if (!e.repeat) bas();
    });
    dinle(window, "keyup", (e) => {
      if (!bosluk(e)) return;
      e.preventDefault();
      birak();
    });
    dinle(window, "blur", birak);
    ot.g = gosterge(alan, [
      { ad: "devir", etiket: "devir (d/d)" },
      { ad: "turbo", etiket: "turbo (d/d)" },
      { ad: "P", etiket: "emme havası" },
    ]);
  },
  guncelle(durum) {
    if (!ot) return;
    const dt = durum.dt;
    durum.gaz = yaklas(durum.gaz, ot.gazHedef ?? 0, 4, dt);
    durum.devir = yaklas(durum.devir, 1500 + 2300 * durum.gaz, 1.4, dt);
    ot.ses?.motor(durum.devir, durum.gaz);
    ot.ses?.turbo(durum.devir, durum.gaz);
    if (!ot.g) return;
    seyrek(durum, () => {
      const k = Math.min(1, Math.max(0, (durum.devir - 1500) / 2300));
      const yuk = k * (0.35 + 0.65 * durum.gaz);
      ot.g.yaz("devir", sayi(yuvarla(durum.devir, 10)));
      ot.g.yaz("turbo", `≈${sayi(yuvarla(30000 + 140000 * yuk, 5000))}`);
      ot.g.yaz("P", `≈${sayi(1 + 1.0 * yuk, 1)} bar`);
    });
  },
});

const YOL = 12; // m; sonra başa sarar
const VMAX = 3; // m/s (≈11 km/sa, 1. vites)
const TOPLAM_ORAN = 15; // 1. vites × diferansiyel (≈)
const tekerlek = temel({
  no: 6,
  ad: "Tekerlek",
  baslik: "Güç tekerleğe",
  metin:
    "Pistonların çevirdiği krank mili volanı döndürür. Debriyaj volanı şanzımana bağlar; şanzıman vites oranlarıyla devri düşürüp torku artırır. Diferansiyel gücü iki yana böler ve virajda dış tekerin içtekinden hızlı dönmesine izin verir. Aks milleri gücü ön tekerlere taşır: bu araç önden çekişlidir.",
  dene: "Motor devrini teker devriyle karşılaştır (≈15 kat); sonra 3D görünüme geçip aracı alttan izle.",
  rontgen: 0.85,
  vurgu: ["Volan", "Krank mili", "Debriyaj", "Şanzıman", "Diferansiyel", "Ön aks milleri", "Ön sol teker", "Ön sağ teker"],
  kamera: { mod: "izometrik", hedef: [0.6, 0.7, 0], uzaklik: 8.5, tel: { uzaklik: 18 } },
  gir(durum, modeller, alan, { kamera, ses } = {}) {
    oturumAc({ kamera, ses, x: 0, v: 0, takipX: this.kamera.hedef[0] });
    if (!alan) return;
    ot.g = gosterge(alan, [
      { ad: "hiz", etiket: "hız" },
      { ad: "devir", etiket: "motor (d/d)" },
      { ad: "teker", etiket: "teker (d/d)" },
    ]);
  },
  guncelle(durum, modeller) {
    if (!ot) return;
    const dt = durum.dt;
    // kalkış: 3 sn'de VMAX'a hızlan
    ot.v = Math.min(VMAX, ot.v + (VMAX / 3) * dt);
    const onceX = ot.x;
    ot.x += ot.v * dt;
    if (ot.x > YOL) ot.x = 0;
    modeller.arac?.ilerle?.(ot.x);
    for (const ad of ["motor", "yakit", "turbo", "aktarma"]) if (modeller[ad]) grupX(modeller[ad].grup, ot.x);
    const tekerDd = (ot.v / (2 * Math.PI * 0.33)) * 60;
    durum.devir = Math.max(800, tekerDd * TOPLAM_ORAN);
    durum.gaz = ot.v < VMAX ? 0.6 : 0.25;
    ot.ses?.motor(durum.devir, durum.gaz);
    // kamera aracı izler (uçuş bittikten sonra; hedef ve konum birlikte kayar)
    const k = ot.kamera?.kontroller;
    if (k && durum.bolumT > 1.3) {
      const hedefX = this.kamera.hedef[0] + ot.x;
      const dx = yaklas(k.target.x, hedefX, ot.x < onceX ? 1.6 : 3, dt) - k.target.x;
      k.target.x += dx;
      k.object.position.x += dx;
    }
    if (!ot.g) return;
    seyrek(durum, () => {
      ot.g.yaz("hiz", `≈${sayi(ot.v * 3.6)} km/sa`);
      ot.g.yaz("devir", sayi(yuvarla(durum.devir, 10)));
      ot.g.yaz("teker", `≈${sayi(tekerDd)}`);
    });
  },
});

export const BOLUMLER = [giris, montaj, yakit, dortZaman, dortSilindir, turbo, tekerlek];
