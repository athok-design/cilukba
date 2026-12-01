import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { tgl, umurTeks } from "@/lib/format";
import type { Rujukan } from "@/lib/types";
import { JudulHalaman, JudulKartu, Kartu, Kosong, Lencana, StatusLencana } from "@/components/ui";
import PilihRujuk from "./pilih-rujuk";

export default async function RujukanKader({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const s = (await searchParams).s ?? "aktif";
  const supabase = await createClient();
  let q = supabase.from("rujukan").select("*, anak(id,nama,tanggal_lahir)").order("created_at", { ascending: false }).limit(100);
  q = s === "aktif" ? q.neq("status", "selesai") : q.eq("status", "selesai");
  const [{ data }, { data: anak }, { data: buka }] = await Promise.all([
    q,
    supabase.from("anak").select("id,nama").eq("aktif", true).order("nama"),
    supabase.from("rujukan").select("anak_id").neq("status", "selesai"),
  ]);
  const list = (data ?? []) as (Rujukan & { anak: { id: string; nama: string; tanggal_lahir: string } })[];
  return (
    <>
      <JudulHalaman judul="Rujukan" sub="Kader membuat rujukan; Bidan memeriksa dan mencatat tindak lanjut." />
      <div className="grid lg:grid-cols-5 gap-4 md:gap-5">
        <Kartu className="p-5 lg:col-span-2 h-fit">
          <JudulKartu>Buat rujukan baru</JudulKartu>
          <PilihRujuk anak={anak ?? []} terbuka={[...new Set((buka ?? []).map((r) => r.anak_id))]} />
          <p className="text-xs text-muted mt-4">Rujukan juga dibuat otomatis bila berat badan tidak naik 2 bulan berturut-turut.</p>
        </Kartu>
        <div className="lg:col-span-3">
          <div className="flex gap-2 mb-3">
            {[["aktif", "Berjalan"], ["selesai", "Selesai"]].map(([k, l]) => (
              <Link key={k} href={`?s=${k}`} className={`rounded-full px-4 py-2 text-sm font-semibold ${s === k ? "bg-primary text-white" : "bg-white border border-line text-primary-dark"}`}>{l}</Link>
            ))}
          </div>
          {list.length === 0 ? <Kartu><Kosong judul="Tidak ada rujukan" /></Kartu> : (
            <div className="space-y-3">
              {list.map((r) => (
                <Kartu key={r.id} className="p-5">
                  <div className="flex justify-between gap-2">
                    <div>
                      <Link href={`/kader/balita/${r.anak.id}`} className="font-bold text-primary-dark text-lg">{r.anak.nama}</Link>
                      <div className="text-sm text-muted">{umurTeks(r.anak.tanggal_lahir)} · dibuat {tgl(r.created_at)}</div>
                    </div>
                    <StatusLencana status={r.status} />
                  </div>
                  <p className="mt-2 text-[15px]">{r.alasan}</p>
                  <div className="mt-2">{r.otomatis ? <Lencana nada="kuning">Otomatis (T2)</Lencana> : <Lencana nada="abu">Dibuat Kader</Lencana>}</div>
                  {r.hasil_pemeriksaan && <p className="text-sm mt-2"><strong>Hasil pemeriksaan:</strong> {r.hasil_pemeriksaan}</p>}
                  {r.tindak_lanjut && <p className="text-sm mt-1"><strong>Tindak lanjut Bidan:</strong> {r.tindak_lanjut}</p>}
                </Kartu>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
