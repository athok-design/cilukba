import { createClient } from "@/lib/supabase/server";
import { tgl } from "@/lib/format";
import { JudulHalaman, JudulKartu, Kartu, Kosong, StatusLencana } from "@/components/ui";
import FormLayanan from "./form-layanan";

export default async function P({ searchParams }: { searchParams: Promise<{ anak?: string }> }) {
  const { anak } = await searchParams;
  const supabase = await createClient();
  const [{ data: daftarAnak }, { data: layanan }] = await Promise.all([
    supabase.from("anak").select("id,nama,tanggal_lahir").eq("aktif", true).order("nama"),
    supabase.from("layanan").select("*, anak(nama)").order("created_at", { ascending: false }).limit(40),
  ]);
  return (
    <>
      <JudulHalaman judul="Imunisasi & Vitamin A" sub="Bidan mengonfirmasi layanan yang diberikan; Kader mencatatnya di Meja 5." />
      <div className="grid lg:grid-cols-5 gap-4 md:gap-5">
        <Kartu className="p-5 lg:col-span-2 h-fit">
          <JudulKartu>Konfirmasi layanan</JudulKartu>
          <FormLayanan anak={daftarAnak ?? []} awal={anak} />
        </Kartu>
        <Kartu className="p-5 lg:col-span-3">
          <JudulKartu>Riwayat konfirmasi</JudulKartu>
          {(layanan ?? []).length === 0 ? <Kosong judul="Belum ada layanan" /> : (
            <ul className="divide-y divide-line">
              {(layanan ?? []).map((l) => (
                <li key={l.id} className="py-3 flex justify-between items-center gap-3">
                  <div>
                    <div className="font-semibold text-primary-dark">{(l.anak as unknown as { nama: string }).nama}</div>
                    <div className="text-sm">{l.nama_layanan}</div>
                    <div className="text-sm text-muted">{tgl(l.tanggal)}</div>
                  </div>
                  <StatusLencana status={l.status} />
                </li>
              ))}
            </ul>
          )}
        </Kartu>
      </div>
    </>
  );
}
