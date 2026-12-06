# Animasyon Denemeleri

Claude Code ile three.js ve Remotion denemeleri.

## 1. three.js – Halkalı Gezegen (`threejs-sahne/`)

Tarayıcıda çalışan etkileşimli bir 3D sahne: halkalı bir gezegen, yörüngede uydular, yıldızlar ve parıltı (bloom) efekti.

Çalıştırmak için kurulum gerekmez. `threejs-sahne/index.html` dosyasını bir yerel sunucuyla açman yeterli:

```bash
cd threejs-sahne
npx serve .
```

## 2. Remotion – Intro videosu (`remotion-video/`)

React ile yazılmış, 10 saniyelik 1920x1080 bir intro videosu.

```bash
cd remotion-video
npm install
npm run studio   # tarayıcıda canlı önizleme ve düzenleme
npm run render   # out/intro.mp4 dosyasını oluşturur
```

Başlık ve alt başlık metinleri `src/Root.tsx` içindeki `defaultProps` alanından değiştirilebilir.
