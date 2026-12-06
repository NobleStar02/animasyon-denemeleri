// Sayfanın HTML arayüzü: bölüm sekmeleri, metin kartı, alt kontroller, ipucu.
const $ = (id) => document.getElementById(id);

/** Metni yazar; "1-3-4-2", "1600–2000" gibi tireli sayılar satır sonunda bölünmesin diye sarılır. */
function metinYaz(el, metin) {
  el.textContent = "";
  for (const [i, parca] of metin.split(/(\S*\d[-–]\d\S*)/).entries()) {
    if (!parca) continue;
    if (i % 2) {
      const s = document.createElement("span");
      s.className = "bolunmez";
      s.textContent = parca;
      el.appendChild(s);
    } else el.appendChild(document.createTextNode(parca));
  }
}

export function arayuzKur({ bolumler, onBolum, onKamera, onSes }) {
  const sekmeler = $("bolumler");
  sekmeler.innerHTML = "";
  const dugmeler = bolumler.map((b) => {
    const d = document.createElement("button");
    d.type = "button";
    d.textContent = `${b.no}. ${b.ad}`;
    d.addEventListener("click", () => onBolum(b.no));
    sekmeler.appendChild(d);
    return d;
  });
  let aktifNo = 0;
  $("onceki").addEventListener("click", () => onBolum(Math.max(0, aktifNo - 1)));
  $("sonraki").addEventListener("click", () => onBolum(Math.min(bolumler.length - 1, aktifNo + 1)));
  $("kameraBtn").addEventListener("click", onKamera);
  $("sesBtn").addEventListener("click", onSes);
  addEventListener("keydown", (e) => {
    if (e.target instanceof HTMLInputElement) return;
    if (e.key === "ArrowRight") onBolum(Math.min(bolumler.length - 1, aktifNo + 1));
    if (e.key === "ArrowLeft") onBolum(Math.max(0, aktifNo - 1));
  });

  const ipucu = $("ipucu");
  return {
    kontrolAlani: $("bolumKontrolleri"),
    bolumGoster(b) {
      aktifNo = b.no;
      dugmeler.forEach((d, i) => (i === b.no ? d.setAttribute("aria-current", "step") : d.removeAttribute("aria-current")));
      dugmeler[b.no]?.scrollIntoView({ block: "nearest", inline: "nearest" });
      $("panelNo").textContent = `Bölüm ${b.no} / ${bolumler.length - 1}`;
      $("panelBaslik").textContent = b.baslik;
      metinYaz($("panelMetin"), b.metin);
      const dene = $("panelDene");
      dene.hidden = !b.dene;
      dene.textContent = b.dene ? `Bunu dene: ${b.dene}` : "";
      $("bolumKontrolleri").innerHTML = "";
      $("onceki").disabled = b.no === 0;
      $("sonraki").disabled = b.no === bolumler.length - 1;
    },
    sesDurumu(acik) {
      $("sesBtn").setAttribute("aria-pressed", String(acik));
      $("sesBtn").textContent = acik ? "Sesi kapat" : "Sesi aç";
    },
    kameraDurumu(mod) {
      $("kameraBtn").setAttribute("aria-pressed", String(mod === "izometrik"));
      $("kameraBtn").textContent = mod === "izometrik" ? "3D görünüm" : "İzometrik";
    },
    /** parca: { ad, aciklama } veya null */
    ipucuGoster(parca, x, y) {
      if (!parca) {
        ipucu.hidden = true;
        return;
      }
      ipucu.querySelector("b").textContent = parca.ad;
      ipucu.querySelector("span").textContent = parca.aciklama;
      ipucu.hidden = false;
      const w = ipucu.offsetWidth, h = ipucu.offsetHeight;
      ipucu.style.left = `${Math.min(innerWidth - w - 8, x + 14)}px`;
      ipucu.style.top = `${Math.min(innerHeight - h - 8, y + 14)}px`;
    },
  };
}

// ---------------------------------------------------------------- bölüm kontrolleri
// Bölümlerin panelde kullandığı küçük yapı taşları. Hepsi verilen kapsayıcıya ekler.

/** Etiketli kaydırıcı. bicim(v) değeri yazıya çevirir. */
export function kaydirici(alan, { etiket, min, max, adim = 1, deger, bicim = String, degisti }) {
  const l = document.createElement("label");
  const ust = document.createElement("span");
  ust.className = "kaydirici-ust";
  const ad = document.createElement("span");
  ad.textContent = etiket;
  const cikti = document.createElement("output");
  ust.append(ad, cikti);
  const i = document.createElement("input");
  Object.assign(i, { type: "range", min, max, step: adim, value: deger });
  const yaz = () => (cikti.textContent = bicim(Number(i.value)));
  i.addEventListener("input", () => {
    yaz();
    degisti?.(Number(i.value));
  });
  yaz();
  l.append(ust, i);
  alan.appendChild(l);
  return { girdi: i, ayarla(v) { i.value = v; yaz(); } };
}

/** Düğme satırı (ızgara). sutun: sütun sayısı. */
export function dugmeSirasi(alan, sutun = 2) {
  const d = document.createElement("div");
  d.className = "dugme-sirasi";
  d.style.setProperty("--sutun", sutun);
  alan.appendChild(d);
  return d;
}

export function dugme(alan, metin, { ana = false, tik } = {}) {
  const d = document.createElement("button");
  d.type = "button";
  d.textContent = metin;
  if (ana) d.className = "ana";
  if (tik) d.addEventListener("click", tik);
  alan.appendChild(d);
  return d;
}

/** Canlı gösterge: hucreler = [{ ad, etiket }]. yaz(ad, deger, alt?) */
export function gosterge(alan, hucreler) {
  const k = document.createElement("div");
  k.className = "gosterge";
  k.setAttribute("aria-live", "off");
  const harita = {};
  for (const h of hucreler) {
    const d = document.createElement("div");
    const b = document.createElement("b");
    const s = document.createElement("span");
    s.textContent = h.etiket;
    d.append(b, s);
    k.appendChild(d);
    harita[h.ad] = { d, b, s, etiket: h.etiket };
  }
  alan.appendChild(k);
  return {
    kap: k,
    yaz(ad, deger, alt) {
      const h = harita[ad];
      if (!h) return;
      if (h.b.textContent !== deger) h.b.textContent = deger;
      const a = alt ?? h.etiket;
      if (h.s.textContent !== a) h.s.textContent = a;
    },
    renk(ad, renk) { if (harita[ad]) harita[ad].d.style.borderColor = renk || ""; },
  };
}

/** Kısa açıklama satırı (evrenin cümlesi gibi). */
export function bilgi(alan) {
  const p = document.createElement("p");
  p.className = "canli-bilgi";
  alan.appendChild(p);
  return { yaz(m) { if (p.textContent !== m) p.textContent = m; } };
}

/** Dört silindirin anlık evresi için 4 renkli kutu. */
export function silindirSirasi(alan) {
  const k = document.createElement("div");
  k.className = "silindirler";
  const kutular = [1, 2, 3, 4].map((n) => {
    const d = document.createElement("div");
    d.innerHTML = `<b>${n}</b><span></span>`;
    k.appendChild(d);
    return d;
  });
  alan.appendChild(k);
  return {
    yaz(i, evreAd, sinif) {
      const d = kutular[i];
      const s = d.querySelector("span");
      if (s.textContent !== evreAd) s.textContent = evreAd;
      if (d.dataset.evre !== sinif) d.dataset.evre = sinif;
    },
  };
}
