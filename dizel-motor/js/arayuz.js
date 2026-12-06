// Sayfanın HTML arayüzü: bölüm sekmeleri, metin kartı, alt kontroller, ipucu.
const $ = (id) => document.getElementById(id);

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
      $("panelMetin").textContent = b.metin;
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
