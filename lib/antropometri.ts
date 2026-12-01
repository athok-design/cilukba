import type { SupabaseClient } from "@supabase/supabase-js";
import { umurBulan, umurHari } from "@/lib/format";
import type { Anak, Kunjungan } from "@/lib/types";

export type Indikator = "bbu" | "pbu" | "bbpb" | "lku";

export const INDIKATOR: Record<Indikator, { label: string; pendek: string; satuan: string; sumbuX: string }> = {
  bbu: { label: "Berat badan menurut umur", pendek: "BB/U", satuan: "kg", sumbuX: "Umur (bulan)" },
  pbu: { label: "Panjang/tinggi badan menurut umur", pendek: "PB/U atau TB/U", satuan: "cm", sumbuX: "Umur (bulan)" },
  bbpb: { label: "Berat badan menurut panjang/tinggi", pendek: "BB/PB atau BB/TB", satuan: "kg", sumbuX: "Panjang/tinggi (cm)" },
  lku: { label: "Lingkar kepala menurut umur", pendek: "LK/U", satuan: "cm", sumbuX: "Umur (bulan)" },
};

export interface LMS { x: number; l: number; m: number; s: number }

export function zScore(y: number, r: LMS, terbatas: boolean): number {
  const { l, m, s } = r;
  let z = Math.abs(l) < 1e-6 ? Math.log(y / m) / s : (Math.pow(y / m, l) - 1) / (s * l);
  if (terbatas) {
    const sd = (k: number) => m * Math.pow(1 + l * s * k, 1 / l);
    if (z > 3) z = 3 + (y - sd(3)) / (sd(3) - sd(2));
    else if (z < -3) z = -3 + (y - sd(-3)) / (sd(-2) - sd(-3));
  }
  return Math.round(z * 100) / 100;
}

export function nilaiSD(r: LMS, k: number): number {
  const { l, m, s } = r;
  return Math.abs(l) < 1e-6 ? m * Math.exp(s * k) : m * Math.pow(1 + l * s * k, 1 / l);
}

/** Kategori mengikuti ambang Permenkes No. 2 Tahun 2020. Ini hasil hitung, bukan diagnosis. */
export function kategori(ind: Indikator, z: number): { label: string; nada: "baik" | "perhatian" | "risiko" } {
  if (ind === "bbu") {
    if (z < -3) return { label: "Berat badan sangat kurang", nada: "risiko" };
    if (z < -2) return { label: "Berat badan kurang", nada: "perhatian" };
    if (z <= 1) return { label: "Berat badan normal", nada: "baik" };
    return { label: "Risiko berat badan lebih", nada: "perhatian" };
  }
  if (ind === "pbu") {
    if (z < -3) return { label: "Sangat pendek", nada: "risiko" };
    if (z < -2) return { label: "Pendek", nada: "perhatian" };
    if (z <= 3) return { label: "Normal", nada: "baik" };
    return { label: "Tinggi", nada: "perhatian" };
  }
  if (ind === "bbpb") {
    if (z < -3) return { label: "Gizi buruk", nada: "risiko" };
    if (z < -2) return { label: "Gizi kurang", nada: "perhatian" };
    if (z <= 1) return { label: "Gizi baik", nada: "baik" };
    if (z <= 2) return { label: "Berisiko gizi lebih", nada: "perhatian" };
    if (z <= 3) return { label: "Gizi lebih", nada: "perhatian" };
    return { label: "Obesitas", nada: "risiko" };
  }
  if (z < -2) return { label: "Di bawah -2 SD", nada: "perhatian" };
  if (z > 2) return { label: "Di atas +2 SD", nada: "perhatian" };
  return { label: "Dalam rentang -2 s.d. +2 SD", nada: "baik" };
}

/** Panjang terkoreksi WHO: <24 bln diukur berdiri +0,7; >=24 bln diukur telentang -0,7 */
export function tinggiTerkoreksi(tinggi: number, cara: string | null, bulan: number) {
  if (bulan < 24 && cara === "berdiri") return tinggi + 0.7;
  if (bulan >= 24 && cara === "telentang") return tinggi - 0.7;
  return tinggi;
}

export interface HasilZ {
  indikator: Indikator;
  z: number | null;
  kategori: ReturnType<typeof kategori> | null;
}

function bulat5(x: number) {
  return Math.round(x * 10) / 10;
}

/** Hitung z-score satu kunjungan. Mengembalikan z null jika tabel referensi belum dimuat. */
export async function hitungZ(
  supabase: SupabaseClient,
  anak: Pick<Anak, "jenis_kelamin" | "tanggal_lahir">,
  k: Pick<Kunjungan, "tanggal" | "berat_kg" | "tinggi_cm" | "cara_ukur" | "lingkar_kepala_cm">
): Promise<{ siap: boolean; hasil: HasilZ[] }> {
  const hari = umurHari(anak.tanggal_lahir, k.tanggal);
  const bln = umurBulan(anak.tanggal_lahir, k.tanggal);
  const jk = anak.jenis_kelamin;
  const tinggi = k.tinggi_cm != null ? tinggiTerkoreksi(Number(k.tinggi_cm), k.cara_ukur, bln) : null;
  const indBP = bln < 24 ? "bbpb" : "bbtb";

  const { data, error } = await supabase
    .from("who_lms")
    .select("indikator,x,l,m,s")
    .eq("jk", jk)
    .or(
      [
        `and(indikator.in.(bbu,pbu,lku),x.eq.${hari})`,
        tinggi != null ? `and(indikator.eq.${indBP},x.eq.${bulat5(tinggi)})` : null,
      ]
        .filter(Boolean)
        .join(",")
    );

  if (error || !data || data.length === 0) {
    return { siap: false, hasil: [] };
  }
  const cari = (ind: string) => data.find((r) => r.indikator === ind) as LMS | undefined;
  const buat = (ind: Indikator, y: number | null, ref: LMS | undefined, terbatas: boolean): HasilZ => {
    if (y == null || !ref) return { indikator: ind, z: null, kategori: null };
    const z = zScore(Number(y), { x: ref.x, l: Number(ref.l), m: Number(ref.m), s: Number(ref.s) }, terbatas);
    return { indikator: ind, z, kategori: kategori(ind, z) };
  };
  return {
    siap: true,
    hasil: [
      buat("bbu", k.berat_kg, cari("bbu"), true),
      buat("pbu", tinggi, cari("pbu"), false),
      buat("bbpb", k.berat_kg, cari(indBP), true),
      buat("lku", k.lingkar_kepala_cm, cari("lku"), false),
    ],
  };
}

/** Garis referensi (-3,-2,0,+2,+3 SD) per bulan untuk grafik */
export async function garisReferensi(
  supabase: SupabaseClient,
  jk: "L" | "P",
  ind: Indikator,
  dariBulan: number,
  sampaiBulan: number
): Promise<{ x: number; sd: number[] }[]> {
  if (ind === "bbpb") return [];
  const xs: number[] = [];
  for (let b = dariBulan; b <= sampaiBulan; b++) xs.push(Math.round(b * 30.4375));
  const { data } = await supabase.from("who_lms").select("x,l,m,s").eq("jk", jk).eq("indikator", ind).in("x", xs);
  if (!data) return [];
  return data
    .map((r) => {
      const ref = { x: Number(r.x), l: Number(r.l), m: Number(r.m), s: Number(r.s) };
      return { x: ref.x / 30.4375, sd: [-3, -2, 0, 2, 3].map((k) => nilaiSD(ref, k)) };
    })
    .sort((a, b) => a.x - b.x);
}
