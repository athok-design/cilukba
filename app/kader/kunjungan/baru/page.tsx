import { createClient } from "@/lib/supabase/server";
import { awalBulan, hariIni } from "@/lib/format";
import { JudulHalaman } from "@/components/ui";
import PilihBalita from "./pilih-balita";

export default async function P({ searchParams }: { searchParams: Promise<{ anak?: string }> }) {
  const sp = await searchParams;
  const supabase = await createClient();
  const [anak, kj, jadwal] = await Promise.all([
    supabase.from("anak").select("id,nama,nik,tanggal_lahir,jenis_kelamin,nama_ibu").eq("aktif", true).order("nama"),
    supabase.from("kunjungan").select("id,anak_id,status").eq("bulan", awalBulan()),
    supabase.from("jadwal").select("id,judul,tanggal").eq("dibatalkan", false).gte("tanggal", awalBulan()).order("tanggal").limit(6),
  ]);
  return (
    <>
      <JudulHalaman judul="Mulai Kunjungan" sub="Meja 1 · Pendaftaran: cari balita sesuai Buku KIA, lalu tandai hadir." />
      <PilihBalita anak={anak.data ?? []} kunjungan={kj.data ?? []} jadwal={jadwal.data ?? []} hariIni={hariIni()} awalAnak={sp.anak} />
    </>
  );
}
