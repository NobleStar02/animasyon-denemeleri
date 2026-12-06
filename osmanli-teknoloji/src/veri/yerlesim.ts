// Adanın bölgeleri: her dönem yapılarını yalnızca kendi bölgesine koyar.
// Ada x,z ∈ [-14, 14]. Su kanalı x ∈ [6, 10]. Doğu kıyısı x ∈ [10, 14].
export type Bolge = { x: [number, number]; z: [number, number] };
export type Kutu = { min: [number, number, number]; max: [number, number, number] };

export const ADA = 14;
export const KANAL: Bolge = { x: [6, 10], z: [-14, 14] };
export const RAY: Bolge = { x: [-14, 6], z: [11, 14] };
export const TELGRAF_HATTI = { x: [-14, -1] as [number, number], z: -4 };
export const YOL: Bolge = { x: [5, 6], z: [-14, 5.2] }; // köprü ayağından önce biter
export const GOKYUZU_Y = 6; // bu yükseklikten yukarısı herkese serbest

export const BOLGE: Record<number, Bolge[]> = {
  1: [{ x: [-12, -4], z: [2, 10] }],
  2: [{ x: [-13, -3], z: [-13, -6] }],
  3: [{ x: [-2, 4.5], z: [-13, -5] }],
  4: [{ x: [-3, 3], z: [0, 5] }],
  5: [RAY, KANAL, { x: TELGRAF_HATTI.x, z: [TELGRAF_HATTI.z - 0.5, TELGRAF_HATTI.z + 0.5] }],
  6: [{ x: [0, 4.5], z: [-4, -1] }, RAY],
  7: [{ x: [10, 14], z: [-13, 0] }],
  8: [{ x: [5, 11], z: [5.5, 7] }, { x: [10, 14], z: [2, 12] }],
  9: [{ x: [-2, 4.5], z: [6, 10] }, YOL, RAY, KANAL],
};

/** Kutu, dönemin bölgelerinden birinin içinde mi? Gökyüzündeki öğeler serbesttir. */
export function bolgeIcinde(no: number, k: Kutu): boolean {
  if (k.min[1] > GOKYUZU_Y) return true;
  return BOLGE[no].some(
    (b) => k.min[0] >= b.x[0] && k.max[0] <= b.x[1] && k.min[2] >= b.z[0] && k.max[2] <= b.z[1]
  );
}
