// Montaj animasyonu: parçalar sırayla, biraz örtüşerek yerine oturur.
const sinir = (x) => Math.min(1, Math.max(0, x));

/** montaj 0 (dağınık) … 1 (monte); sira 0'dan başlar. Parçanın yerine oturma oranı (0–1). */
export function parcaMontaj(montaj, sira, toplam) {
  const w = Math.min(1, 1.6 / Math.max(1, toplam));
  const bas = toplam > 1 ? (sira / (toplam - 1)) * (1 - w) : 0;
  return sinir((montaj - bas) / w);
}
