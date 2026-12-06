# Osmanlı'dan Günümüze Teknoloji — Tasarım

## Amaç ve neden
Kullanıcının deneme projesi: Remotion + three.js ile daha büyük, çok sahneli bir 3D animasyon yapmayı öğrenmek. İzometrik açıdan görülen, zamanla gelişen bir maket üzerinden 1299'dan 2026'ya bu topraklardaki teknoloji gelişimini anlatan bir video. Başarı = kullanıcının izleyip "vay" dediği, tarihsel olarak doğru, akıcı bir video.

## Hedefler
- **Çıktı:** MP4, 1920×1080 (yatay), 30 fps, yaklaşık 2,5 dakika (9 dönem × ~16 sn + giriş/kapanış).
- **Görsel dil:** izometrik (ortografik kamera, ~35° yukarıdan, 45° çapraz), low-poly, yumuşak gölgeli "maket/diorama" görünümü. Kare bir zemin adası (ızgara karolar) sabit kalır; her dönemde üzerine yeni yapılar "büyüyerek" çıkar (yerden yükselme/ölçek animasyonu), eskiler kısmen kalır → köy zamanla şehre dönüşür. Kamera her dönemde yavaşça döner/yaklaşır; gün ışığı rengi döneme göre değişebilir.
- **Anlatım:** sessiz; ekranda yazı. Her dönem: büyük yıl, kısa başlık, 1–2 cümle anlatım (okunabilir sürede kalır). Alt kısımda tüm dönemleri gösteren ilerleme çizgisi (zaman çizelgesi) aktif dönemi işaretler.
- **Müzik:** kodla bestelenmiş, telifsiz, ~2,5 dk; makam/Türk havası esintili ama modern, dönemler ilerledikçe enstrümantasyon zenginleşir (önceki aile videosundaki numpy sentez yaklaşımı).
- **Seslendirme yok (şimdilik).** Anlatım metinleri tek bir veri dosyasında tutulur ki ileride ses eklenebilsin.

## Dönemler (içerik — tarihler doğrulanmış olmalı)
| # | Yıl etiketi | Başlık | Maketteki yeni öğeler |
|---|---|---|---|
| 0 | — | Giriş: başlık "Osmanlı'dan Günümüze Teknoloji" | boş zemin adası, bulutlar |
| 1 | 1299 | Kuruluş — Söğüt (geleneksel tarih) | ahşap evler, demirci, su değirmeni, at arabası |
| 2 | 1453 | İstanbul'un Fethi | Rumeli Hisarı benzeri kale, büyük döküm top (Şahi), surlar |
| 3 | 1500'ler | Bilim ve Mimarlık | kubbeli cami (Sinan tarzı), rasathane (Takiyüddin, 1577), harita masası (Piri Reis, 1513) |
| 4 | 1727 | Matbaa | matbaa binası (İbrahim Müteferrika), uçuşan kâğıtlar |
| 5 | 1850'ler–1870'ler | Telgraf, buharlı gemi, demiryolu | telgraf direkleri ve hat (1855), buharlı vapur (Şirket-i Hayriye 1851), tren ve ray (İzmir–Aydın hattı, 1850'ler), Tünel (1875) |
| 6 | 1900–1914 | Elektrik ve havacılık | Hicaz Demiryolu (1900–1908), elektrik santrali bacası (Silahtarağa 1914), ilk uçaklar (Osmanlı havacılığı 1912) |
| 7 | 1923–1940 | Cumhuriyet ve sanayi | fabrikalar (Sümerbank 1933, Karabük Demir Çelik temeli 1937, üretim 1939), uçak fabrikası (Kayseri 1926), radyo kulesi (1927) |
| 8 | 1950–2000 | Köprüler, televizyon, internet | asma köprü (Boğaziçi 1973), TV anteni (ilk yayın İTÜ 1952, TRT 1968), internet (1993 ODTÜ), cep telefonu (1986; GSM 1994) |
| 9 | 2000–2026 | Günümüz | hızlı tren (2009), Marmaray (2013), yerli elektrikli otomobil (fabrika 2022, teslimatlar 2023), İHA, uydu (Türksat 1B, 1994), uzay (ilk Türk astronot 2024) |
| 10 | — | Kapanış: "Geçmişten geleceğe…" | kamera geri çekilir, tüm maket görünür |

**Coğrafya:** 1922'ye kadar "Osmanlı coğrafyası" (Hicaz Demiryolu dahil), sonrasında "Türkiye" denir. Bu bir kurucu kararıdır.

Kurucu her tarihi yazmadan önce doğrular; şüpheli olanı yumuşatır ("1850'lerde") ya da çıkarır.

## Kapsam dışı / anti-hedefler
- Seslendirme yok. Telifli müzik, gerçek logo ya da marka görseli yok (TOGG vb. genel, markasız biçimde).
- Gerçek kişilerin yüzleri/portreleri yok; kişiler yalnızca metinde anılır.
- Tarihsel olarak yanlış ya da abartılı iddia yok (başarısızlık sayılır).
- Siyasi yorum yok; anlatım tarafsız ve bilgilendirici.

## Kısıtlar
- Remotion 4.0.548 + @remotion/three, three 0.170.0 (aile videosu projesiyle aynı sürümler).
- Render: `/opt/pw-browsers/chromium_headless_shell`, `--gl=swangle`; yazı tipleri projeye gömülü (render tarayıcısı internete çıkamaz).
- Dış 3D model dosyası indirilmez; tüm modeller kodla, three.js temel şekillerinden (kutu, silindir, koni…) kurulur.
- Konum: `/home/user/animasyon-denemeleri/osmanli-teknoloji/` (kullanıcının deneme reposu). Kullanıcı istemedikçe GitHub'a push yok.

## Yaklaşımlar
1. Etkileşimli three.js sayfası — önerildi, kullanıcı şimdilik istemedi.
2. **Remotion videosu — seçildi** (kullanıcı tercihi).
3. İkisi birden — kapsam büyük, şimdilik değil.

## Tasarım kontrolünden sonra verilen kararlar
- Bkz. Coğrafya notu; tarih düzeltmeleri tabloya işlendi (1299 geleneksel, cep telefonu 1986/GSM 1994, Karabük 1937/1939, TV 1952/1968, Türksat 1B 1994).

## Kurucuya bırakılanlar
Model detayları ve renk paleti, kamera yolları, geçiş efektleri, yazı tipi (Türkçe karakter destekli), müziğin notaları, dönem başına kesin süre (toplam 2–3 dk aralığında), görevlerin yardımcılar arasında nasıl paylaştırılacağı.
