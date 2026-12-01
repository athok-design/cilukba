import { hariIni } from "@/lib/format";
import type { Jadwal } from "@/lib/types";

export function statusJadwal(j: Jadwal): "akan_datang" | "berlangsung" | "selesai" | "dibatalkan" {
  if (j.dibatalkan) return "dibatalkan";
  const h = hariIni();
  if (j.tanggal > h) return "akan_datang";
  if (j.tanggal < h) return "selesai";
  const now = new Date();
  const jam = new Date(now.getTime() + (now.getTimezoneOffset() + 420) * 60000).toTimeString().slice(0, 5);
  if (jam < j.jam_mulai.slice(0, 5)) return "akan_datang";
  if (jam > j.jam_selesai.slice(0, 5)) return "selesai";
  return "berlangsung";
}

export const jam = (t: string) => t.slice(0, 5).replace(":", ".");
export const JENIS_JADWAL: Record<string, string> = { posyandu: "Posyandu", imunisasi: "Imunisasi", vitamin_a: "Vitamin A", lainnya: "Lainnya" };
