// Ekranda gösterilen anlatım metinleri. İleride seslendirme eklenirse bu metinler okunur.
export type Donem = {
  no: number; // 1..9
  yil: string;
  baslik: string;
  metin: string;
};

export const DONEMLER: Donem[] = [
  {
    no: 1,
    yil: "1299",
    baslik: "Kuruluş — Söğüt",
    metin:
      "Geleneksel kabule göre 1299'da küçük bir beylik olarak doğdu. Ahşap evler, demirci ocakları ve su değirmenleri günlük hayatın teknolojisiydi.",
  },
  {
    no: 2,
    yil: "1453",
    baslik: "İstanbul'un Fethi",
    metin:
      "Rumeli Hisarı birkaç ayda yükseldi. Dev döküm toplar, dönemin en güçlü surlarını aştı ve İstanbul fethedildi.",
  },
  {
    no: 3,
    yil: "1500'ler",
    baslik: "Bilim ve Mimarlık",
    metin:
      "Piri Reis 1513'te dünya haritasını çizdi. Mimar Sinan kubbeleri göğe taşıdı, Takiyüddin 1577'de İstanbul'da rasathane kurdu.",
  },
  {
    no: 4,
    yil: "1727",
    baslik: "Matbaa",
    metin:
      "İbrahim Müteferrika, Türkçe kitap basan ilk matbaayı kurdu. 1729'da basılan Vankulu Lügati ile bilgi daha hızlı yayılmaya başladı.",
  },
  {
    no: 5,
    yil: "1850'ler",
    baslik: "Buhar ve Telgraf",
    metin:
      "Şirket-i Hayriye vapurları 1851'de Boğaz'da çalışmaya başladı. İlk telgraf hattı 1855'te kuruldu. İzmir–Aydın demiryolu için 1856'da imtiyaz verildi.",
  },
  {
    no: 6,
    yil: "1900–1914",
    baslik: "Demiryolu, Elektrik ve Havacılık",
    metin:
      "Hicaz Demiryolu 1908'de Medine'ye ulaştı. 1912'de Osmanlı havacılığı doğdu, 1914'te Silahtarağa santrali İstanbul'a elektrik verdi.",
  },
  {
    no: 7,
    yil: "1923–1940",
    baslik: "Cumhuriyet ve Sanayi",
    metin:
      "Cumhuriyet'le fabrikalar kuruldu: 1926'da Kayseri uçak fabrikası, 1933'te Sümerbank, 1937'de Karabük. 1927'de ilk radyo yayını yapıldı.",
  },
  {
    no: 8,
    yil: "1950–2000",
    baslik: "Köprüler ve İletişim",
    metin:
      "İlk televizyon yayını 1952'de yapıldı, TRT 1968'de başladı. Boğaziçi Köprüsü 1973'te açıldı. 1993'te internet geldi, cep telefonları yayıldı.",
  },
  {
    no: 9,
    yil: "2000–2026",
    baslik: "Günümüz",
    metin:
      "Hızlı tren 2009'da, Marmaray 2013'te hizmete girdi. Yerli elektrikli otomobiller, insansız hava araçları, uydular ve 2024'te uzaya giden ilk Türk astronot.",
  },
];
