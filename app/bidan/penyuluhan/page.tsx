import { createClient } from "@/lib/supabase/server";
import { tgl } from "@/lib/format";
import { JudulHalaman, JudulKartu, Kartu, Kosong } from "@/components/ui";
import FormPenyuluhan from "./form-penyuluhan";

export default async function P({ searchParams }: { searchParams: Promise<{ anak?: string }> }) {
  const { anak } = await searchParams;
  const supabase = await createClient();
  const [{ data: daftarAnak }, { data: catatan }] = await Promise.all([
    supabase.from("anak").select("id,nama").eq("aktif", true).order("nama"),
    supabase.from("penyuluhan_individu").select("*, anak(nama)").order("tanggal", { ascending: false }).order("created_at", { ascending: false }).limit(30),
  ]);
  return (
    <>
      <JudulHalaman judul="Penyuluhan Individual" sub="Catatan edukasi khusus untuk satu anak. Tampil di catatan kesehatan orang tua." />
      <div className="grid lg:grid-cols-5 gap-4 md:gap-5">
        <Kartu className="p-5 lg:col-span-2 h-fit">
          <JudulKartu>Catatan baru</JudulKartu>
          <FormPenyuluhan anak={daftarAnak ?? []} awal={anak} />
        </Kartu>
        <Kartu className="p-5 lg:col-span-3">
          <JudulKartu>Catatan terbaru</JudulKartu>
          {(catatan ?? []).length === 0 ? <Kosong judul="Belum ada catatan" /> : (
            <ul className="divide-y divide-line">
              {(catatan ?? []).map((c) => (
                <li key={c.id} className="py-3">
                  <div className="flex justify-between gap-2"><span className="font-semibold text-primary-dark">{(c.anak as unknown as { nama: string }).nama} · {c.topik}</span><span className="text-sm text-muted whitespace-nowrap">{tgl(c.tanggal)}</span></div>
                  <p className="text-sm mt-1">{c.catatan}</p>
                  {c.tindak_lanjut && <p className="text-sm text-muted mt-1">Tindak lanjut: {c.tindak_lanjut}</p>}
                </li>
              ))}
            </ul>
          )}
        </Kartu>
      </div>
    </>
  );
}
