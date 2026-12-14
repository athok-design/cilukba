import { createClient } from "@/lib/supabase/server";
import { hariIni } from "@/lib/format";
import type { Jadwal } from "@/lib/types";
import KelolaVitamin from "./kelola-vitamin";

export default async function P() {
  const supabase = await createClient();
  const [jadwal, log, grup, terakhir] = await Promise.all([
    supabase.from("jadwal").select("*").eq("jenis", "vitamin_a").order("tanggal", { ascending: false }),
    supabase.from("pengingat_wa").select("jadwal_id,jenis,tanggal_jadwal,dikirim_at"),
    supabase.from("pengaturan").select("wa_grup_nama,wa_grup_link").eq("id", 1).maybeSingle(),
    supabase.from("jadwal").select("lokasi").eq("jenis", "posyandu").order("tanggal", { ascending: false }).limit(1),
  ]);
  return <KelolaVitamin jadwal={(jadwal.data ?? []) as Jadwal[]} log={log.data ?? []} grup={grup.data} hariIni={hariIni()} lokasiAwal={terakhir.data?.[0]?.lokasi ?? "Balai RW 03"} />;
}
