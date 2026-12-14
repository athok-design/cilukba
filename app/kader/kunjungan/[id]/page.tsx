import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Anak, Kunjungan, Layanan } from "@/lib/types";
import FormKunjungan from "./form-kunjungan";
import type { UkuranNormal } from "@/app/bidan/ukuran-normal/kelola-ukuran";

export default async function P({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ meja?: string }> }) {
  const { id } = await params;
  const { meja } = await searchParams;
  const supabase = await createClient();
  const { data: k } = await supabase.from("kunjungan").select("*").eq("id", id).single<Kunjungan>();
  if (!k) notFound();
  const [anak, sebelum, layanan, materi, normal] = await Promise.all([
    supabase.from("anak").select("*").eq("id", k.anak_id).single<Anak>(),
    supabase.from("kunjungan").select("*").eq("anak_id", k.anak_id).eq("status", "selesai").lt("bulan", k.bulan ?? k.tanggal).order("tanggal", { ascending: false }).limit(1),
    supabase.from("layanan").select("*").eq("anak_id", k.anak_id).or(`status.eq.dikonfirmasi,kunjungan_id.eq.${k.id}`).order("tanggal"),
    supabase.from("materi").select("judul").eq("kategori", "penyuluhan").eq("terbit", true),
    supabase.from("ukuran_normal").select("*"),
  ]);
  return (
    <FormKunjungan
      kunjungan={k}
      anak={anak.data!}
      sebelum={(sebelum.data?.[0] as Kunjungan) ?? null}
      layanan={(layanan.data ?? []) as Layanan[]}
      topik={(materi.data ?? []).map((m) => m.judul)}
      mejaAwal={meja ? Number(meja) : undefined}
      ukuranNormal={(normal.data ?? []) as UkuranNormal[]}
    />
  );
}
