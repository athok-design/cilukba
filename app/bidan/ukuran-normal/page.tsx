import { createClient } from "@/lib/supabase/server";
import { JudulHalaman } from "@/components/ui";
import KelolaUkuran, { type UkuranNormal } from "./kelola-ukuran";

export default async function P() {
  const supabase = await createClient();
  const { data } = await supabase.from("ukuran_normal").select("*").order("jenis_kelamin").order("umur_min_bulan");
  return (
    <>
      <JudulHalaman judul="Ukuran Normal Balita" sub="Kisaran berat, tinggi/panjang, dan lingkar kepala yang dianggap normal. Saat Kader mencatat kunjungan, hasil di luar kisaran ini memunculkan anjuran rujuk ke Bidan." />
      <KelolaUkuran data={(data ?? []) as UkuranNormal[]} />
    </>
  );
}
