# Osmanlı'dan Günümüze Teknoloji Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** ~158 sn, 1920×1080 izometrik 3D maket videosu: 1299'dan 2026'ya teknoloji, ekranda yazılı anlatım + kodla bestelenmiş müzik.

**Architecture:** Tek Remotion kompozisyonu. `src/veri/` saf veri ve zaman fonksiyonları (dönemler, kare aralıkları, kamera, yerleşim bölgeleri). `src/sahne/` ortografik izometrik kamera, ışık, zemin adası ve "büyüme" yardımcıları. `src/modeller/donemN.tsx` her dönemin low-poly yapıları (kendi bölgesinde, kendi başlangıç karesinde büyür). `src/arayuz/` 2D yazılar ve zaman çizgisi. `tools/make_music.py` WAV üretir. Görev 1 iskeleti ve sabit arayüzleri kurar; Görev 2–8 paralel; Görev 9 birleştirir ve render eder.

**Tech Stack:** Remotion 4.0.548, @remotion/three 4.0.548, @react-three/fiber 9.1.2, three 0.170.0, React 19.1.0, TypeScript 5.8.3, tsx 4.19.4 (`node:test`), Python 3 + numpy.

**Spec:** `docs/superpowers/specs/2026-12-06-osmanli-teknoloji-design.md`

## Global Constraints

- Kök: `/home/user/animasyon-denemeleri/osmanli-teknoloji/`. Her görev yalnızca kendi "Files" listesindeki dosyalara yazar.
- 1920×1080, 30 fps. Giriş 180 kare, 9 dönem × 480 kare, kapanış 240 kare → `TOPLAM = 4740` (158 sn).
- Render: `--browser-executable=/opt/pw-browsers/chromium_headless_shell --gl=swangle`; yazı tipleri `public/fonts/` içinde gömülü.
- Dış model/görsel dosyası yok; her şey three.js temel geometrileriyle. Marka logosu, gerçek kişi yüzü, siyasi yorum yok.
- Ölçek: 1 birim = 1 zemin karesi; ada x,z ∈ [-14, 14]; su kanalı x ∈ [6, 10] (z boyunca); doğu kıyısı x ∈ [10, 14].
- Malzeme: yalnızca `src/sahne/ortak.tsx` içindeki `RENK` paleti ve `Mat` bileşeni (flat-shaded `meshStandardMaterial`). Gölge: her mesh `castShadow receiveShadow`.
- Metinler (tarih ve ifadeler) birebir `src/veri/donemler.ts` içinden; spec'teki düzeltilmiş tarihler geçerli (1299 "geleneksel", cep telefonu 1986/GSM 1994, TV 1952/TRT 1968, Karabük temel 1937/üretim 1939, Türksat 1B 1994, TOGG fabrika 2022/teslimat 2023 — markasız "yerli elektrikli otomobil").
- Coğrafya: 1922'ye kadar "Osmanlı coğrafyası", sonrası "Türkiye".

## Review Focus

1. Bölge çakışması: bir dönemin yapıları başka dönemin bölgesine ya da su kanalına taşmamalı → her model görevi, bileşeninin bounding box'ını `bolgeIcinde()` ile test eder (Görev 2–6 Step 1).
2. Okunabilirlik: anlatım metni dönem süresi içinde okunabilmeli → `metin.length <= 170` testi (Görev 1).
3. Sonraki dönemlerde eski yapıların görünür kalması (köy → şehir) — yapılar kaybolmamalı, yalnızca `kaldir` alanı olanlar söner → Görev 9 still kontrolü (kare 4600'de 9 dönemin hepsinden öğe görünür).
4. Türkçe karakterler (İ, ı, ş, ğ, ç, ö, ü) yazı tipinde → Görev 7 still kontrolü.
5. Müzik süresi = video süresi (158,0 sn ± 0,05) ve sonda sessizlik → Görev 8 testi.

---

### Task 1: İskelet, veri, zaman ve sahne çekirdeği

**Files:**
- Create: `package.json`, `tsconfig.json`, `remotion.config.ts`, `.gitignore` (node_modules, out), `public/fonts/*` (Playfair Display 700 normal + Inter 400/600, latin + latin-ext, @fontsource'tan)
- Create: `src/index.ts`, `src/Root.tsx`, `src/Video.tsx`, `src/font.ts`
- Create: `src/veri/donemler.ts`, `src/veri/zaman.ts`, `src/veri/yerlesim.ts`, `src/veri/veri.test.ts`
- Create: `src/sahne/IzometrikSahne.tsx`, `src/sahne/ortak.tsx`, `src/sahne/buyume.ts`
- Create (stub, `return null`): `src/modeller/donem1.tsx` … `donem9.tsx`, `src/modeller/kapanis.tsx`; `src/arayuz/Yazilar.tsx`, `src/arayuz/ZamanCizgisi.tsx`, `src/arayuz/Giris.tsx`

**Interfaces (Produces):**
- `donemler.ts`: `export type Donem = { no: 1..9; yil: string; baslik: string; metin: string; kod: string }`, `export const DONEMLER: Donem[]` (9 kayıt, spec tablosundaki sıra, metinler bu görevde yazılır, Türkçe, tarafsız).
- `zaman.ts`: `FPS=30, GIRIS=180, DONEM_SURE=480, KAPANIS=240, TOPLAM=4740`; `donemBaslangic(no: number): number` (= 180 + (no-1)*480); `aktifDonem(frame): 0|1..9|10` (0 giriş, 10 kapanış); `donemIlerleme(no, frame): number` (0–1, dönem içi); `kamera(frame): { hedef: [number,number,number]; zoom: number; aci: number }` — `aci` radyan, adayı y ekseninde yavaş döndürmek için; her dönemde hedef o dönemin bölge merkezine kayar, kapanışta tüm ada (zoom küçük).
- `yerlesim.ts`: `export type Bolge = { x: [number, number]; z: [number, number] }`; `export const BOLGE: Record<1..9, Bolge>` = 1: x[-12,-4] z[2,10]; 2: x[-13,-3] z[-13,-6]; 3: x[-2,4.5] z[-13,-5]; 4: x[-3,3] z[0,5]; 5: x[-14,6] z[11,14] + su kanalı (vapur) — ayrıca `TELGRAF_HATTI: z = -3.5, x[-14,6]`; 6: x[0,4.5] z[-4,-1] (+ gökyüzü uçaklar, y>6 serbest); 7: x[10,14] z[-13,0]; 8: köprü x[5,11] z[5.5,7] + x[10,14] z[2,12]; 9: x[-2,4.5] z[6,10] + yol x[5,6] z[-14,10] (köprüye bağlanır) + gökyüzü (y>8). `export function bolgeIcinde(no, kutu: {min:[n,n,n],max:[n,n,n]}): boolean`.
- `buyume.ts`: `buyu(frame: number, baslangic: number, gecikme = 0): number` — 0→1 yaylı (overshoot ≤ 1.08), 20 kare; `sonum(frame, bitis): number` 1→0.
- `ortak.tsx`: `RENK` (toprak, cimen, su, ahsap, tas, kiremit, beyaz, demir, altin, cam, yol), `<Mat renk={...}/>`, yardımcılar `<Kutu boyut={[w,h,d]} konum renk/>`, `<Cati>` (üçgen prizma), `<Kubbe>`, `<Silindir>`, `<Agac>`, `<Buyuyen baslangic gecikme>` (y-ölçek 0→1, tabandan büyür).
- `IzometrikSahne.tsx`: `<IzometrikSahne>{children}</IzometrikSahne>` — `ThreeCanvas` + `OrthographicCamera` (konum yönü (1, 0.82, 1)·60 etrafında `aci` döner, `zoom` kamera()'dan), yönlü güneş ışığı + gölge haritası 2048, hemisphere ışık, zemin adası (çimen üst + toprak kenar kalınlığı 1,5), su kanalı (hafif dalgalı renk), deniz-gökyüzü arka plan 2D gradient (`Video.tsx`'te).
- `Video.tsx`: tüm dönem bileşenlerini, kapanışı, arayüzü ve `<Audio src={staticFile("muzik.wav")}/>` (dosya yoksa atla) birleştirir. Model bileşen imzası: `export const DonemN: React.FC = () => …` (props yok; başlangıcı `donemBaslangic(N)`'den okur). Arayüz: `Yazilar`, `ZamanCizgisi`, `Giris` — props yok.
- Remotion kompozisyonları: `Video` (tam) ve `Onizleme` (aynı, kullanım: still render).

- [ ] **Step 1: Write failing tests** `src/veri/veri.test.ts`: `TOPLAM === 4740`; `DONEMLER.length === 9` ve yıllar sırasıyla `["1299","1453","1500'ler","1727","1850'ler","1900–1914","1923–1940","1950–2000","2000–2026"]`; her `metin.length <= 170` ve `> 40`; `aktifDonem(0)===0, aktifDonem(180)===1, aktifDonem(4499)===9, aktifDonem(4500)===10`; `donemBaslangic(5)===2100`; kamera sürekliliği (ardışık karelerde hedef farkı < 0,3, zoom farkı < 0,5); `bolgeIcinde(1, {min:[-11,0,3],max:[-5,2,9]}) === true`, `bolgeIcinde(1, {min:[-3,0,3],max:[0,2,9]}) === false`; bölgeler (1–4, 6, 7) çiftler hâlinde x–z'de çakışmaz.
- [ ] **Step 2: Run** `npx tsx --test src/veri/veri.test.ts` → FAIL (modül yok).
- [ ] **Step 3: Implement** veri/zaman/yerlesim, sahne çekirdeği, stub'lar, fontlar; `npm install`.
- [ ] **Step 4: Run** testler → PASS; `npx tsc --noEmit` temiz; `npx remotion still Onizleme out/t1.png --frame=300 …` → ada, su, gökyüzü görünür (gözle).
- [ ] **Step 5: Commit** `feat: iskelet, veri ve izometrik sahne`.

### Tasks 2–6: Dönem modelleri (paralel; her biri aynı kalıp)

| Task | Files (yalnızca bunlar) | İçerik (spec tablosu) |
|---|---|---|
| 2 | `src/modeller/donem1.tsx`, `donem2.tsx`, `src/modeller/donem12.test.ts` | 1: ahşap evler (6–8), demirci (duman), su değirmeni (dönen çark), at arabası (hareketli), ağaçlar. 2: kale surları + kuleler, büyük döküm top (ateşler: ışık parlaması + duman), sancak yok. |
| 3 | `donem3.tsx`, `donem4.tsx`, `donem34.test.ts` | 3: kubbeli cami + 2 minare, rasathane (dönen gözlem aleti), harita masası. 4: matbaa binası, uçuşan kâğıtlar (parçacık), kitap yığını. |
| 4 | `donem5.tsx`, `donem6.tsx`, `donem56.test.ts` | 5: telgraf direkleri + tel (`TELGRAF_HATTI`), ray + buharlı tren (raylar boyunca gider, duman), buharlı vapur (kanalda gider). 6: istasyon + ikinci tren (Hicaz), santral binası + bacalar (duman), elektrik direkleri, 2 çift kanatlı uçak (gökyüzünde daire çizer). |
| 5 | `donem7.tsx`, `donem8.tsx`, `donem78.test.ts` | 7: 3 fabrika (testere çatı, bacalar), uçak fabrikası hangarı, radyo kulesi (yanıp sönen ışık). 8: asma köprü (kuleler + kablolar, üstünde araçlar), TV anteni, apartmanlar, cep telefonu sinyal halkaları (genişleyen torus). |
| 6 | `donem9.tsx`, `kapanis.tsx`, `donem9.test.ts` | 9: hızlı tren (beyaz, aerodinamik, rayda hızlı), tünel girişi (Marmaray), yol + markasız elektrikli otomobiller, gökdelenler (cam), İHA (gökyüzünde süzülür), uydu (yörüngede döner), roket fırlatma (kapanıştan önce). Kapanış: adanın üstünde yükselen ışık parçacıkları. |

**Interfaces:** Consumes Task 1: `donemBaslangic`, `buyu`, `sonum`, `BOLGE`, `TELGRAF_HATTI`, `bolgeIcinde`, `RENK`, `Mat`, `Kutu`, `Cati`, `Kubbe`, `Silindir`, `Agac`, `Buyuyen`. Produces: `export const DonemN: React.FC` (stub'ın yerine) ve her dosyada `export const YERLESIM_N: { ad: string; kutu: {min:[n,n,n]; max:[n,n,n]}; baslangicGecikme: number }[]` — bileşen yapıları bu listeden yerleştirir (test edilebilirlik için).

- [ ] **Step 1: Write failing test**: her `YERLESIM_N` öğesi `bolgeIcinde(N, kutu) === true` (gökyüzü öğeleri `kutu.min[1] > 6` ise bölge dışı serbest); öğe sayısı ≥ 4; `baslangicGecikme` 0–300 arası ve sıralı büyüme (yapılar dönemin ilk 10 sn'sinde çıkar).
- [ ] **Step 2: Run** `npx tsx --test src/modeller/<test>` → FAIL.
- [ ] **Step 3: Implement** — yapılar `Buyuyen` ile kendi `donemBaslangic(N) + baslangicGecikme` karesinde yükselir; hareketli öğeler `useCurrentFrame` ile deterministik (Math.random yok; `random()` from remotion).
- [ ] **Step 4: Run** test → PASS; `npx tsc --noEmit` temiz; still render: dönemin sonu (`donemBaslangic(N)+470`) — `out/donemN.png`; gözle kontrol: yapılar bölgede, gölgeler var, anlaşılır.
- [ ] **Step 5: Commit** `feat: dönem N modelleri`.

### Task 7: Arayüz (yazılar, zaman çizgisi, giriş)

**Files:** `src/arayuz/Yazilar.tsx`, `src/arayuz/ZamanCizgisi.tsx`, `src/arayuz/Giris.tsx`, `src/arayuz/arayuz.test.ts`
**Interfaces:** Consumes `DONEMLER`, `aktifDonem`, `donemIlerleme`, `donemBaslangic`, font. Produces `arayuzOpaklik(no, frame): number` (export, test için) + 3 bileşen.

- [ ] **Step 1: Failing test**: `arayuzOpaklik(1, donemBaslangic(1)) < 0.1`; `arayuzOpaklik(1, donemBaslangic(1)+60) > 0.9`; `arayuzOpaklik(1, donemBaslangic(2)-1) < 0.1`.
- [ ] **Step 2–4:** Yazilar: sol üstte yarı saydam koyu panel; büyük yıl (Playfair 700, ~110 px), başlık (Inter 600, ~44 px), metin (Inter 400, ~30 px, max 620 px genişlik); kayarak girer/çıkar. ZamanCizgisi: altta 9 noktalı çizgi, aktif nokta büyür ve yıl yazar, ilerleme dolgusu. Giriş: ortada "Osmanlı'dan Günümüze Teknoloji" + alt başlık "1299 – 2026", 180 karede açılıp söner. Still kontrol: kare 90 ve 2400 — Türkçe karakterler düzgün.
- [ ] **Step 5: Commit**.

### Task 8: Müzik

**Files:** `tools/make_music.py`, `tools/test_music.py`, output `public/muzik.wav`
- [ ] **Step 1: Failing test** (unittest): 44100 Hz, stereo, 16-bit, süre `abs(n/44100 - 158.0) < 0.05`; tepe < 0.98 tam ölçek; son 0,5 sn RMS < 0,01; ilk 6 sn RMS 0,8 sn'den sonra > 0,02 (sessiz değil).
- [ ] **Step 2–4:** numpy sentez, sabit tohum. Türk havası esintisi: Hicaz benzeri dizi (D–E♭–F♯–G–A–B♭–C–D) melodiler, ney benzeri nefesli ton (sinüs + nefes gürültüsü + vibrato), kanun/ud benzeri tel (Karplus-Strong), def benzeri ritim; her dönem sınırında (giriş 6 sn, sonra her 16 sn) hafif vurgu (davul/zil); dönemler ilerledikçe katmanlar artar (1–3 sade, 4–6 + ritim, 7–9 + sentez ped/bas, modern); kapanışta yükselip 4 sn'de söner. Tepe 0,9'a normalize.
- [ ] **Step 5: Commit**.

### Task 9: Birleştirme, kontrol, render

- [ ] **Step 1:** `npx tsx --test src/**/*.test.ts` ve `python3 tools/test_music.py` → hepsi PASS; `npx tsc --noEmit` temiz.
- [ ] **Step 2:** Still kareler 90, her dönemin ortası ve sonu, 4600 → `out/kontrol/`. Kontrol: Review Focus 1, 3, 4; yazılar ve maket çakışmıyor.
- [ ] **Step 3:** `npx remotion render Video out/osmanli-teknoloji.mp4 --browser-executable=… --gl=swangle --concurrency=4` → ffprobe: 1920×1080, 158,0 sn ± 0,1, aac ses var.
- [ ] **Step 4:** Son gözden geçirme (subagent, tüm proje), sonra MP4'ü kullanıcıya gönder; MP4 repoya girmez (`out/` gitignore). Commit + push.
