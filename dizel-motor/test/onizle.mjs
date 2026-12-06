// Önizleme: sayfayı yerel sunucuda açar, ekran görüntüsü alır, konsol hatalarını yazar.
// Kullanım: node test/onizle.mjs "<sorgu>" <GxY> <cikti.png> [bekleme_ms]
//   örn. node test/onizle.mjs "bolum=3&krank=90&hiz=0" 1280x800 /tmp/x.png
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const [sorgu = "", boyut = "1280x800", cikti = "/tmp/onizle.png", bekle = "2500"] = process.argv.slice(2);
const [w, h] = boyut.split("x").map(Number);
const TUR = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png" };

const sunucu = http.createServer((req, res) => {
  const p = path.join(kok, decodeURIComponent(new URL(req.url, "http://x").pathname));
  const dosya = p.endsWith("/") ? path.join(p, "index.html") : p;
  if (!dosya.startsWith(kok) || !fs.existsSync(dosya)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": TUR[path.extname(dosya)] || "application/octet-stream" });
  fs.createReadStream(dosya).pipe(res);
});
await new Promise((r) => sunucu.listen(0, r));
const port = sunucu.address().port;

const tarayici = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const sayfa = await tarayici.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
const hatalar = [];
// yazılım GPU uyarılarını ve bilerek engellenen font isteğini gizle
const gurultu = /GL Driver Message|GPU stall|Failed to load resource: net::ERR_FAILED/;
sayfa.on("console", (m) => (m.type() === "error" || m.type() === "warning") && !gurultu.test(m.text()) && hatalar.push(`[${m.type()}] ${m.text()}`));
sayfa.on("pageerror", (e) => hatalar.push(`[pageerror] ${e.message}`));
await sayfa.route(/cdn\.jsdelivr\.net\/npm\/three@[^/]+\//, (r) => {
  const yol = new URL(r.request().url()).pathname.replace(/^\/npm\/three@[^/]+\//, "");
  r.fulfill({ path: path.join(kok, "node_modules/three", yol), contentType: "text/javascript" });
});
await sayfa.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());

await sayfa.goto(`http://127.0.0.1:${port}/index.html?onizle=1&${sorgu}`);
await sayfa.waitForFunction(() => document.documentElement.dataset.hazir === "1", null, { timeout: 30000 }).catch(() => hatalar.push("[zaman aşımı] sayfa hazır olmadı"));
await sayfa.waitForTimeout(Number(bekle));
await sayfa.screenshot({ path: cikti });
const ozet = await sayfa.evaluate(() => {
  const d = window.__durum;
  return d ? { bolum: d.bolum, krank: Math.round(d.krankAci), devir: d.devir } : null;
});
console.log(JSON.stringify({ cikti, ozet, hatalar }, null, 1));
await tarayici.close();
sunucu.close();
