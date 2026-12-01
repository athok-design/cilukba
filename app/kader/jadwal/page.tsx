import { createClient } from "@/lib/supabase/server";
import { hariIni } from "@/lib/format";
import type { Jadwal } from "@/lib/types";
import KelolaJadwal from "./kelola-jadwal";

export default async function P() {
  const supabase = await createClient();
  const [jadwal, ortu, log] = await Promise.all([
    supabase.from("jadwal").select("*").order("tanggal", { ascending: false }).limit(60),
    supabase.from("profiles").select("id,nama,no_wa,setuju_wa").eq("role", "orang_tua").eq("status", "aktif").order("nama"),
    supabase.from("pengingat_wa").select("jadwal_id,orang_tua_id,jenis,tanggal_jadwal,dikirim_at"),
  ]);
  return <KelolaJadwal jadwal={(jadwal.data ?? []) as Jadwal[]} ortu={ortu.data ?? []} log={log.data ?? []} hariIni={hariIni()} />;
}
