# Dizel Motor Nasıl Çalışır Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rifter'dan esinlenen araç ve 4 silindirli turbo dizel motorla, 7 bölümlük etkileşimli three.js sayfası (izometrik ⇄ 3D, efekt sesleri).

**Architecture:** Derlemesiz ES modülleri. `js/mantik/` saf hesaplar (krank/piston, zaman evresi, ateşleme sırası, ses frekansı) — node:test ile birim testli. `js/modeller/*` her biri bir `THREE.Group` + parça listesi + `guncelle(durum)` döndürür. `js/bolumler.js` bölümleri (metin, kamera, görünürlük, etkileşim) veri olarak tanımlar; `js/main.js` döngüyü, `js/kamera.js` izometrik/perspektif geçişi, `js/arayuz.js` DOM'u, `js/ses.js` Web Audio sentezini yürütür.

**Tech Stack:** three.js 0.170.0 (jsdelivr importmap, OrbitControls, EffectComposer/UnrealBloomPass), Web Audio API, Node 22 `node --test` (saf modüller), Playwright (görsel kontrol; CDN istekleri yerel `three` kopyasına yönlendirilir).

**Spec:** `docs/superpowers/specs/2026-12-06-dizel-motor-design.md`

## Global Constraints

- Kök: `/home/user/animasyon-denemeleri/dizel-motor/`. Her görev yalnızca kendi "Files" listesine yazar; commit yalnızca koordinatör.
- Birimler metre; araç ekseni: ön = +x, sol = +z, yukarı = +y; zemin y = 0. Araç: uzunluk 4.40, genişlik 1.85, yükseklik 1.88, dingil mesafesi 2.785 (ön aks x = 1.39, arka aks x = -1.395), iz genişliği 1.55, tekerlek yarıçapı 0.33.
- Motor enine (önden çekiş): blok merkezi (1.62, 0.78, 0); silindirler z ekseni boyunca z = [-0.27, -0.09, 0.09, 0.27] (1..4); emme tarafı +x, egzoz/turbo tarafı -x (kabin tarafı). Şanzıman z = -0.62 tarafında. Yakıt deposu x ∈ [-0.9, 0.1], y ≈ 0.28, z ∈ [-0.6, 0.4]. Egzoz hattı aracın altından arkaya x = -2.2'ye.
- Kesit sahnesi (Bölüm 3) aracın yanında ayrı grup: merkez (0, 1.2, 5).
- Ateşleme sırası 1-3-4-2; silindir i'nin çevrim fazı = (krankAci − FAZ[i]) mod 720, FAZ = {1:0, 3:180, 4:360, 2:540}; evreler: 0–180 iş(yanma), 180–360 egzoz, 360–540 emme, 540–720 sıkıştırma (faz 0 = ateşleme ÜÖN'si).
- Devir aralığı 800–4500 d/d; rölanti 800. Ateşleme/sn = devir/60 × 2.
- Metinler Türkçe, teknik değerler "≈" ile; logo/marka yazısı yok; ses yalnızca kullanıcı tıklamasıyla başlar.
- Model modülü sözleşmesi (tüm `js/modeller/*.js`):
  `export function olustur(): { grup: THREE.Group, parcalar: Parca[], guncelle(durum: Durum): void }`
  `Parca = { ad: string, nesne: THREE.Object3D, aciklama: string, montajSirasi: number, montajOfset: [x,y,z] }` (ad Türkçe, benzersiz; aciklama tek cümle)
  `Durum = { t: number /*sn*/, dt: number, krankAci: number /*0–720*/, devir: number, gaz: number /*0–1*/, bolum: number, bolumT: number /*bölüme girişten beri sn*/, rontgen: number /*0–1 gövde saydamlığı*/, vurgu: Set<string> /*parça adları*/, montaj: number /*0 dağınık … 1 monte*/ }`
  Vurgulanan parçalar emissive ile hafif parlar; `montaj < 1` iken parçalar `montajOfset` kadar dışarıda durur (sıraya göre kademeli yerine gelme bölüm motorunca hesaplanır: modül yalnızca `parcaMontaj(ad)` değerini `js/mantik/montaj.js`'ten okur).
- Malzemeler: `js/ortak.js` içindeki `RENK` ve `mat(renk, {metal, saydam})`; flat/low-poly; gölge masaüstünde açık.

## Review Focus

1. Telefon (360–700 px genişlik, dokunmatik): panel ve kontroller sahneyi kapatmamalı, 44 px dokunma hedefleri → Görev 7 Playwright 390×844 ekran görüntüsü kontrolü.
2. Ses: kapalıyken hiçbir AudioContext oluşmamalı; sessize al her an çalışmalı; bölüm değişince eski sesler susmalı → Görev 6 testi (sahte AudioContext sayacı).
3. Hız 0 (durdurulmuş) ve devir uç değerleri (800/4500): NaN yok, animasyon donar ama arayüz çalışır → Görev 1 testleri (`pistonKonumu`, `evre` tüm açılar).
4. Bölümler arası hızlı ileri-geri tıklama: kamera/görünürlük tutarlı son duruma oturmalı → Görev 7 Playwright ile 10 hızlı tıklama sonrası ekran görüntüsü + konsol hatası yok.
5. Teknik doğruluk: dizelde buji yok, kızdırma bujisi yalnızca soğuk çalıştırma; sıra 1-3-4-2 → Görev 7 içerik testi (metinlerde "buji ile ateşle" geçmez; ateşleme sırası metni "1-3-4-2").

---

### Task 1: İskelet, saf mantık, kamera, döngü (koordinatör)

**Files:** `index.html`, `css/stil.css`, `js/main.js`, `js/kamera.js`, `js/arayuz.js` (temel), `js/ortak.js`, `js/mantik/motor.js`, `js/mantik/montaj.js`, `js/mantik/mantik.test.js`, stub'lar: `js/modeller/{arac,motor,yakit,kesit,turbo,aktarma}.js`, `js/ses.js`, `js/bolumler.js`; `test/onizle.mjs` (Playwright ekran görüntüsü aracı), `package.json` (yalnızca `"type":"module"`, test komutu).

**Interfaces (Produces):**
- `mantik/motor.js`: `FAZ`, `ATESLEME_SIRASI = [1,3,4,2]`, `pistonKonumu(aci: number, strok=0.08, biyel=0.135): number` (ÜÖN'den aşağı mesafe, 0…strok), `evre(silindir: 1..4, krankAci): 'is'|'egzoz'|'emme'|'sikistirma'`, `evreIlerleme(silindir, krankAci): 0..1`, `atesHizi(devir): number` (ateşleme/sn), `aciAdimi(devir, dt, hiz=1): number` (derece), `sinirla(devir): number` (800–4500).
- `mantik/montaj.js`: `parcaMontaj(montaj: number, sira: number, toplam: number): number` (0…1, sıralı kademeli; her parça penceresi 1/toplam × 1.6, örtüşmeli).
- `kamera.js`: `kameraKur(renderer, dom)` → `{ aktif(): Camera, mod: 'izometrik'|'3d', gecis(mod, sure=1), git(hedef:[x,y,z], uzaklik, sure=1.2), guncelle(dt), kontroller }` (OrbitControls her iki kamerada; geçiş: perspektif fov'u daraltıp geri çekerek ortografiğe eşleşme).
- `main.js` her karede `Durum` üretir ve tüm modüllerin `guncelle`'sini çağırır; `window.__durum` test için açık.
- `arayuz.js`: `arayuzKur({ bolumler, onBolum, onKamera, onSes, onHiz, onDevir })`, `ipucuGoster(parca|null, x, y)`.

- [ ] Step 1: failing tests `mantik.test.js`: `pistonKonumu(0)===0`, `Math.abs(pistonKonumu(180)-0.08)<1e-9`, 0–720 arası her açıda 0 ≤ konum ≤ 0.08 ve NaN yok; `evre(1,10)==='is'`, `evre(1,200)==='egzoz'`, `evre(1,400)==='emme'`, `evre(1,600)==='sikistirma'`, `evre(3,190)==='is'`, `evre(4,370)==='is'`, `evre(2,550)==='is'`; her krank açısında tam bir silindir 'is' evresinde; `atesHizi(800)≈26.67`, `atesHizi(4500)===150`; `sinirla(100)===800`, `sinirla(9000)===4500`; `aciAdimi(800, 0, 1)===0`, `aciAdimi(1200,1/60,0)===0`; `parcaMontaj(0,…)===0`, `parcaMontaj(1,…)===1`, sıra arttıkça aynı montaj değerinde parcaMontaj azalır.
- [ ] Step 2: `node --test js/mantik/` → FAIL. Step 3: uygula. Step 4: PASS.
- [ ] Step 5: iskelet + stub'lar; `node test/onizle.mjs 1280x800 out/iskelet.png` → sahne, zemin, kontroller görünür, konsol hatası yok. Commit.

### Tasks 2–6: Modeller ve ses (paralel)

Her model görevi: önce `js/modeller/<ad>.test.js` (node:test, three'yi `node_modules/three` ile yükler — koordinatör `npm i three@0.170.0` kurar): `olustur()` hata vermez; `parcalar` en az N öğe, adlar benzersiz ve listedeki adları içerir; her `aciklama` 20–140 karakter; `guncelle` 3 farklı `Durum` ile (krankAci 0/250/600, montaj 0/0.5/1) NaN konum üretmez; grubun bounding box'ı Global Constraints'teki alanda. Sonra uygula, test PASS, `node test/onizle.mjs` ile 1 ekran görüntüsü (koordinatörün hazır sahnesine geçici olarak eklenmiş hâliyle; `?yalniz=<ad>` URL parametresi yalnızca o modülü gösterir).

| Task | Files | Zorunlu parça adları ve davranış |
|---|---|---|
| 2 | `js/modeller/arac.js`, `arac.test.js` | ≥ 14: "Gövde", "Kaput", "Tavan", "Ön tampon", "Arka tampon", "Kayar yan kapı" (sol+sağ), "Ön cam", "Arka bagaj kapısı", "Tavan rayları", "Farlar", "Stoplar", "Ön sol teker", "Ön sağ teker", "Arka sol teker", "Arka sağ teker". Rifter silueti (kutu gövde, yüksek tavan, kısa burun, plastik çamurluk kaplaması). `rontgen` 0→1 gövde/cam opaklığını 1→0.12'ye indirir (depthWrite false). Tekerler `durum.t` ve bölüm 6'da hızla döner (ilerleme `arac.ilerle(x)` ile — `olustur()` dönüşüne ek `ilerle(mesafe)` fonksiyonu). |
| 3 | `js/modeller/motor.js`, `motor.test.js` | ≥ 12: "Motor bloğu" (yarı saydam kesit), "Silindir kapağı", "Piston 1..4", "Biyel 1..4", "Krank mili", "Eksantrik mili", "Emme supapları", "Egzoz supapları", "Kızdırma bujileri", "Volan". Pistonlar `pistonKonumu(krankAci + FAZ)` ile, krank mili açıyla döner, eksantrik yarım hızda, supaplar evreye göre açılır. Silindir içi `evre` rengiyle hafif renk (emme mavi, sıkıştırma turuncu, iş parlak sarı-kırmızı + kısa ışık, egzoz gri). |
| 4 | `js/modeller/yakit.js`, `turbo.js`, `aktarma.js`, testleri | yakıt ≥ 6: "Yakıt deposu", "Alçak basınç pompası", "Yakıt filtresi", "Yüksek basınç pompası", "Ortak hat (common rail)", "Enjektör 1..4", "Yakıt hatları" — hatlarda akan parçacıklar (`vurgu` içinde "Yakıt hatları" varsa görünür). turbo ≥ 6: "Turbo türbini", "Turbo kompresörü", "Ara soğutucu", "Emme manifoldu", "Egzoz manifoldu", "Egzoz hattı", "Partikül filtresi" — türbin/kompresör hızı `devir × (0.5+gaz)` ile; hava akışı parçacıkları (mavi soğuk→turuncu sıcak→mavi soğutulmuş). aktarma ≥ 4: "Debriyaj", "Şanzıman", "Ön aks milleri", "Diferansiyel". |
| 5 | `js/modeller/kesit.js`, `kesit.test.js` | Bölüm 3'ün büyük tek silindir kesiti (merkez (0,1.2,5), boy ≈ 1.6): silindir (önü açık kesit), piston, biyel, krank, emme/egzoz supabı, enjektör, kızdırma bujisi; içerik: emme mavi hava parçacıkları, sıkıştırmada sıkışıp turuncuya dönen hava, enjektör sisi (parçacık konisi), tutuşma parlaması (nokta ışık + parlak küre), egzoz gri gaz. Ek dışa aktarım: `kesitBilgisi(krankAci) → { evre, sicaklikC: number, basincBar: number, aciklama: string }` (≈ değerler: emme ~30 °C/1 bar, sıkıştırma sonu ≈ 600 °C/≈ 50 bar, yanma tepesi ≈ 2000 °C/≈ 150 bar, egzoz ≈ 600 °C) — testli: değerler evre içinde sürekli, sıkıştırma boyunca artan. Ölü hacim abartılı; "≈16:1 (temsilî)" etiketi bölüm metninde. |
| 6 | `js/ses.js`, `ses.test.js` | `sesKur() → { ac(): Promise<void>, kapat(), acikMi(): boolean, klak(siddet=1), mars(sure=1.2), motor(devir, gaz), turbo(devir, gaz), sustur() }`. `ac()` çağrılana kadar AudioContext OLUŞTURULMAZ (test: global sahte AudioContext sayacı 0). Motor: ateşleme hızında darbe dizisi (gürültü patlaması + alçak geçiren filtre ≈ 180–900 Hz devirle) + dizel takırtısı (yüksek frekanslı kısa tık her ateşlemede) + gövde uğultusu (testere dalga, filtreli); devir değişimi 0.15 sn yumuşatılır. Klak: kısa metal tık + düşük "tok" (2 katman). Turbo: 2–6 kHz bant geçiren gürültü + ıslık sinüs, devir×gaz ile. Saf yardımcılar testli: `motorFrekans(devir) === atesHizi(devir)`, `turboFrekans(devir,gaz)` 2000–6000 aralığında ve monoton. |

### Task 7: Bölümler ve arayüz içeriği

**Files:** `js/bolumler.js`, `js/arayuz.js` (genişletme), `css/stil.css` (genişletme), `js/bolumler.test.js`
**Interfaces:** Consumes tüm modellerin parça adları, `kamera.git/gecis`, `ses`. Produces `BOLUMLER: { no, ad, baslik, metin, dene, kamera: { mod, hedef, uzaklik }, gorunur: string[] /*modül adları*/, vurgu: string[], kontroller: ('hiz'|'devir'|'evre')[], gir(ctx), cik(ctx), guncelle(ctx, dt) }[]` (7 öğe, no 0–6).

- [ ] Step 1 failing test: 7 bölüm; her `metin` 80–420 karakter; tüm metinlerde `/bujiyle ateşle|buji ile ateşle/i` yok; bölüm 3 metni "buji" geçiyorsa "yok" ile birlikte; bölüm 4 metninde "1-3-4-2"; kızdırma bujisi geçen metinde "soğuk" kelimesi; bölüm 2 metninde "bar"; her `vurgu` adı bir modelin parça adları arasında (modeller import edilerek). 
- [ ] Step 2–4: bölümleri spec'teki içerikle yaz; montaj bölümü `montaj` 0→1'i 9 sn'de ilerletir ve her parça oturduğunda `ses.klak()`; bölüm 3: hız kaydırıcısı (0–1), evre atlama düğmeleri, canlı gösterge (`kesitBilgisi`); bölüm 4: devir kaydırıcısı + `ses.motor`; bölüm 5: "Gaz ver" düğmesi (basılı tutunca gaz 1); bölüm 6: araç x yönünde yola çıkar, kamera takip eder. İpucu: raycast ile parça adı + açıklama.
- [ ] Step 5: Playwright: 1280×800 ve 390×844'te her bölümün ekran görüntüsü; 10 hızlı ileri/geri tıklama sonrası konsol hatası yok.

### Task 8: Son kontrol ve yayın (koordinatör)

- [ ] Tüm testler PASS (`node --test js/`); Playwright ekran görüntüleri gözle kontrol (Review Focus 1, 4).
- [ ] Son inceleme (ayrı yardımcı, en güçlü model) → Critical/Important düzelt (her biri RED→GREEN).
- [ ] Artifact olarak yayınla (`publish_files`: `index.html`, `css/*`, `js/**`; test dosyaları hariç), bağlantıyı kullanıcıya ver. Commit + push.
