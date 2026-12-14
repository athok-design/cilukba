import { createClient } from "@/lib/supabase/server";
import { hariIni } from "@/lib/format";
import type { Jadwal } from "@/lib/types";
import KelolaJadwal from "./kelola-jadwal";

export default async function P() {
  const supabase = await createClient();
  const [jadwal, log, grup] = await Promise.all([
    supabase.from("jadwal").select("*").order("tanggal", { ascending: false }).limit(60),
    supabase.from("pengingat_wa").select("jadwal_id,jenis,tanggal_jadwal,dikirim_at"),
    supabase.from("pengaturan").select("wa_grup_nama,wa_grup_link").eq("id", 1).maybeSingle(),
  ]);
  return <KelolaJadwal jadwal={(jadwal.data ?? []) as Jadwal[]} log={log.data ?? []} grup={grup.data} hariIni={hariIni()} />;
}
