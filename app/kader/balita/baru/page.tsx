import { createClient } from "@/lib/supabase/server";
import { JudulHalaman, Kartu } from "@/components/ui";
import FormAnak from "@/components/form-anak";

export default async function P() {
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("id,nama,username").eq("role", "orang_tua").eq("status", "aktif").order("nama");
  return (
    <>
      <JudulHalaman judul="Tambah Balita" sub="Data anak didaftarkan oleh Kader berdasarkan Buku KIA." />
      <Kartu className="p-5 md:p-6"><FormAnak daftarOrtu={data ?? []} /></Kartu>
    </>
  );
}
