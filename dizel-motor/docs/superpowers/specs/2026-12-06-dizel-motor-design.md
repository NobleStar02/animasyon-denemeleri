# Dizel Motor Nasıl Çalışır — Etkileşimli 3D Sayfa — Tasarım

## Amaç ve neden
Kullanıcının kendisi için: hem three.js denemesi hem de dizel motorun çalışma mantığını **gerçekten anlamak**. Kendi hızında ilerleyip durdurup kurcalayarak keşfedeceği, tarayıcıda açılan etkileşimli bir sayfa. Başarı = kullanıcı sayfayı bitirdiğinde dört zamanı, sıkıştırmayla ateşlemeyi, common-rail'i ve turboyu kendi cümleleriyle anlatabilmesi; sahnenin keyifli ve "vay" dedirtici olması.

## Hedefler
- **Biçim:** Tek sayfalık web uygulaması (HTML + JS modülleri), Claude artifact olarak yayınlanır (claude.ai bağlantısı). Masaüstünde ve telefonda çalışır.
- **Araç:** Peugeot Rifter tarzı, stilize low-poly hafif ticari/MPV: uzun kutu gövde, yüksek tavan, kısa burun, kayar yan kapı çizgisi, tavan rayları, büyük camlar, plastik çamurluk kaplamaları. **Marka logosu/yazısı yok**; "Rifter'dan esinlenen araç".
- **Motor:** Sıralı 4 silindirli turbo dizel, common-rail (Rifter'ın 1.5 dizeli gibi). Parçalar: blok (kesit/şeffaf), 4 piston, biyeller, krank mili, eksantrik mili, emme/egzoz supapları, 4 enjektör, ortak yakıt hattı (rail), yüksek basınç pompası, yakıt deposu ve hatlar, kızdırma bujileri, turbo (türbin + kompresör), ara soğutucu (intercooler), emme ve egzoz manifoldu, egzoz hattı, volan, şanzıman, aks milleri, tekerlekler.
- **Görünüm geçişleri:** İki kamera modu — **İzometrik** (ortografik, maket gibi) ve **3D** (perspektif). Bir düğmeyle ve bölüm geçişlerinde yumuşak animasyonla (≈1 sn) geçer; fareyle/dokunarak döndürme ve yakınlaştırma her iki modda da çalışır.
- **Bölümler (adım adım; Önceki/Sonraki düğmeleri, ← → tuşları, üstte bölüm çubuğu):**
  0. **Giriş:** araç sahnede; "Başla".
  1. **Montaj:** parçalar dağınık hâlden (patlatılmış görünüm) tek tek yerine uçup oturur; her oturuşta "klak/tık" sesi. Sonra gövde şeffaflaşır (röntgen) ve motor görünür.
  2. **Yakıtın yolu:** depo → düşük basınç pompası/filtre → yüksek basınç pompası → ortak hat (rail, ~2000 bar'a kadar) → enjektörler. Yakıt hatlarında akan parçacıklar; ilgili parçalar vurgulanır.
  3. **Dört zaman (tek silindir, büyük kesit görünüm):** Emme (supap açık, mavi hava girer) → Sıkıştırma (hava ~1/16 hacme sıkışır, renk turuncuya döner, sıcaklık göstergesi yükselir) → Yanma/İş (enjektör yakıtı püskürtür, buji olmadan kendiliğinden tutuşur, parlama, piston aşağı itilir) → Egzoz (gri gaz çıkar). **Hız kaydırıcısı (0 = dur … 1× ), adım düğmeleri (her zamana atla), krank açısı göstergesi**, anlık zamanın adı ve kısa açıklaması. Benzinli motorla farkı kutusu (buji yok, daha yüksek sıkıştırma, ateşleme sıcaklıkla).
  4. **Dört silindir birlikte:** ateşleme sırası 1-3-4-2, her silindirin o anki zamanı renkli etiketle; krank mili dönüşü; **devir kaydırıcısı (rölanti ≈ 800 – 4500 d/d)** animasyonu ve sesi değiştirir. Kısa not: kızdırma bujileri yalnızca soğuk çalıştırmada yanma odasını ısıtır; normal ateşlemenin parçası değildir (dizelde ateşleme bujisi yoktur).
  5. **Turbo ve hava yolu:** egzoz gazı türbini çevirir → aynı mildeki kompresör havayı sıkıştırır → ara soğutucu → emme manifoldu. Gaz verince turbo ıslığı.
  6. **Güç tekerleğe:** krank → volan → debriyaj/şanzıman → aks milleri → tekerlekler; araç yola çıkar ve uzaklaşır, motor sesi yükselir.
- **Etkileşim:** Parçanın üzerine gelince/dokununca Türkçe adı ve bir cümlelik görevi (ipucu kutusu). Her bölümde kısa metin paneli (2–4 cümle), "Bunu dene" önerisi (ör. "Hızı sıfıra çek, sıkıştırmanın sonunda dur").
- **Ses (müzik yok, yalnızca efekt; Web Audio ile kodla sentez):** parça oturma "klak"ları, marş motoru, motorun çalışma sesi (4 silindirde krank turu başına 2 ateşleme: ateşleme sayısı/sn = devir/60 × 2; dizel "takırtı" karakteri), devirle değişen ses, turbo ıslığı, egzoz. Ses kapalı başlar; "Sesi aç" düğmesiyle açılır (tarayıcı kuralı), sessize alma her zaman erişilebilir.

## Kapsam dışı / anti-hedefler
- Gerçek Rifter'ın birebir kopyası, logo, marka yazısı, gerçek ses kaydı, seslendirme, müzik.
- Mühendislik simülasyonu (gerçek termodinamik hesap) değil; değerler yaklaşık ve "yaklaşık" diye etiketli.
- Yanlış teknik bilgi = başarısızlık (ör. dizelde buji ile ateşleme demek).

## Kısıtlar
- Artifact kuralları: kütüphaneler yalnızca izinli CDN'lerden (three.js 0.170.0, `cdn.jsdelivr.net/npm/`), başka sunucuya istek yok, ses yalnızca tıklamayla başlar, indirme yok. Sayfa kendi dosyalarını göreli yolla yükleyebilir.
- Dış 3D model/doku dosyası yok; her şey kodla (three.js geometrileri).
- Performans: telefonda akıcı olmalı (low-poly, piksel oranı ≤ 2, gölge haritası makul).
- `prefers-reduced-motion`: otomatik kamera uçuşları kısalır, animasyon varsayılan yavaş.
- Yer: `animasyon-denemeleri/dizel-motor/` (repo kuralı gereği commit + push). Artifact olarak yayınlanır, bağlantı kullanıcıya verilir.

## Yaklaşımlar
1. Remotion videosu — akıcı ama durdurup kurcalanamaz.
2. **Etkileşimli three.js sayfası — seçildi** (kullanıcı tercihi): keşfetme ve anlama amacına en uygun.
3. İkisi birden — şimdilik değil.

## Teknik değerler (doğrulanmış genel bilgiler; "yaklaşık" etiketli gösterilir)
- Dizel sıkıştırma oranı ≈ 15–18:1 (benzinli ≈ 9–12:1); sıkıştırma sonu hava sıcaklığı ≈ 500–700 °C, motorinin kendiliğinden tutuşma sıcaklığı ≈ 210–250 °C.
- Common-rail basıncı ≈ 1600–2000+ bar.
- Dört zamanlı motor: bir çevrim = krankın 2 turu (720°); 4 silindirde her 180°'de bir ateşleme; sıra 1-3-4-2.
- Rölanti ≈ 750–850 d/d.

## Tasarım kontrolünden sonra verilen kararlar (koordinatör kararı)
- **Yayın:** çok dosyalı artifact (index.html + `js/*.js` ES modülleri, göreli yolla yüklenir); `<script type="importmap">` ile `three` ve `three/addons/` jsdelivr'dan (0.170.0) — OrbitControls vb. eklentiler serbest. Derleme/bundle adımı yok.
- **Performans hedefi:** masaüstünde 60 fps, orta seviye telefonda ≥ 30 fps. Telefonda (genişlik < 700 px veya düşük fps algılanırsa) gölgeler ve parlama (bloom) kapanır, parçacık sayısı yarıya iner. Saydam röntgen gövde tek katman ve `depthWrite: false`.
- **Sıkıştırma gösterimi:** Bölüm 3'teki tek silindir stilizedir; ölü hacim okunabilirlik için abartılır, ekranda "≈16:1 (temsilî çizim)" yazar. Piston konumu gerçek krank-biyel formülüyle hesaplanır, oranlar görsel.
- Rifter 1.5 dizel için rail basıncı ≈ 1750 bar olarak anılabilir; genel aralık 1600–2000+ bar.

## Kurucuya bırakılanlar
Dosya/modül yapısı, renk paleti ve tipografi (tasarım rehberine uygun), modellerin detay düzeyi, kamera yolları, ses sentezi ayrıntıları, telefon yerleşimi, testlerin biçimi (saf mantık modülleri — piston konumu, zaman evresi, ateşleme sırası, ses frekansı — birim testli olmalı).
