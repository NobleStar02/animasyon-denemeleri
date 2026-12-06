// Görev 6: Web Audio efekt sesleri (şimdilik sessiz stub).
export function sesKur() {
  let acik = false;
  return {
    async ac() { acik = true; },
    kapat() { acik = false; },
    acikMi: () => acik,
    klak() {}, mars() {}, motor() {}, turbo() {}, sustur() {},
  };
}
