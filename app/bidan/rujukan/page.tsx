import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { tgl, umurTeks } from "@/lib/format";
import type { Rujukan } from "@/lib/types";
import { JudulHalaman, Kartu, Kosong, Lencana, StatusLencana } from "@/components/ui";

const TAB = [["aktif", "Belum selesai"], ["menunggu_pemeriksaan", "Menunggu pemeriksaan"], ["sedang_ditangani", "Sedang ditangani"], ["perlu_tindak_lanjut", "Perlu tindak lanjut"], ["selesai", "Selesai"]];

export default async function P({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const s = (await searchParams).s ?? "aktif";
  const supabase = await createClient();
  let q = supabase.from("rujukan").select("*, anak(nama,tanggal_lahir)").order("created_at", { ascending: false });
  q = s === "aktif" ? q.neq("status", "selesai") : q.eq("status", s);
  const { data } = await q;
  const list = (data ?? []) as (Rujukan & { anak: { nama: string; tanggal_lahir: string } })[];
  return (
    <>
      <JudulHalaman judul="Daftar Rujukan" sub="Rujukan dari Kader dan rujukan otomatis (berat badan tidak naik 2 bulan berturut-turut)." />
      <div className="flex gap-2 overflow-x-auto mb-4">
        {TAB.map(([k, l]) => <Link key={k} href={`?s=${k}`} className={`rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap ${s === k ? "bg-primary text-white" : "bg-white border border-line text-primary-dark"}`}>{l}</Link>)}
      </div>
      {list.length === 0 ? <Kartu><Kosong judul="Tidak ada rujukan" /></Kartu> : (
        <div className="grid md:grid-cols-2 gap-4">
          {list.map((r) => (
            <Link key={r.id} href={`/bidan/rujukan/${r.id}`} className="kartu p-5 hover:border-primary/50">
              <div className="flex justify-between gap-2">
                <div>
                  <div className="font-semibold text-primary-dark text-lg">{r.anak.nama}</div>
                  <div className="text-sm text-muted">{umurTeks(r.anak.tanggal_lahir)} · dibuat {tgl(r.created_at)}</div>
                </div>
                <StatusLencana status={r.status} />
              </div>
              <p className="mt-3 text-[15px]">{r.alasan}</p>
              <div className="mt-2 flex gap-2">{r.otomatis ? <Lencana nada="kuning">Peringatan otomatis</Lencana> : <Lencana nada="abu">Manual</Lencana>}</div>
              {r.tindak_lanjut && <p className="text-sm text-muted mt-2">Tindak lanjut: {r.tindak_lanjut}</p>}
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
