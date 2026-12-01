import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { angka, tgl, umurTeks, waktu } from "@/lib/format";
import type { Anak, Kunjungan, Rujukan } from "@/lib/types";
import { JudulKartu, Kartu, Lencana, LencanaNT, StatusLencana } from "@/components/ui";
import FormRujukan from "./form-rujukan";

export default async function P({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: r } = await supabase.from("rujukan").select("*").eq("id", id).single<Rujukan>();
  if (!r) notFound();
  const [{ data: anak }, { data: kj }, { data: ortu }] = await Promise.all([
    supabase.from("anak").select("*").eq("id", r.anak_id).single<Anak>(),
    supabase.from("kunjungan").select("*").eq("anak_id", r.anak_id).eq("status", "selesai").order("tanggal", { ascending: false }).limit(4),
    supabase.from("anak_orang_tua").select("profiles(nama,no_wa)").eq("anak_id", r.anak_id),
  ]);
  return (
    <>
      <Link href="/bidan/rujukan" className="inline-flex items-center gap-1.5 text-sm text-muted mb-3"><ArrowLeft className="size-4" /> Daftar rujukan</Link>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 mb-5">
        <div>
          <h1 className="text-2xl md:text-[28px] font-bold text-primary-dark">Rujukan · {anak!.nama}</h1>
          <p className="text-muted">{umurTeks(anak!.tanggal_lahir)} · dibuat {waktu(r.created_at)}</p>
        </div>
        <div className="flex gap-2 items-center"><StatusLencana status={r.status} />{r.otomatis && <Lencana nada="kuning">Otomatis</Lencana>}</div>
      </div>
      <div className="grid lg:grid-cols-5 gap-4 md:gap-5">
        <div className="lg:col-span-2 space-y-4 md:space-y-5">
          <Kartu className="p-5">
            <JudulKartu>Alasan rujukan</JudulKartu>
            <p>{r.alasan}</p>
          </Kartu>
          <Kartu className="p-5">
            <JudulKartu aksi={<Link href={`/bidan/balita/${anak!.id}`} className="text-sm text-primary font-semibold">Detail anak</Link>}>Pengukuran terakhir</JudulKartu>
            <ul className="divide-y divide-line">
              {((kj ?? []) as Kunjungan[]).map((k) => (
                <li key={k.id} className="py-2.5 flex justify-between items-center text-sm">
                  <span>{tgl(k.tanggal)}</span><span className="font-semibold">{angka(k.berat_kg, "kg", 2)}</span><LencanaNT s={k.status_bb} />
                </li>
              ))}
            </ul>
          </Kartu>
          <Kartu className="p-5">
            <JudulKartu>Orang tua</JudulKartu>
            {(ortu ?? []).length === 0 ? <p className="text-sm text-muted">Belum terhubung.</p> : (ortu ?? []).map((o, i) => {
              const p = o.profiles as unknown as { nama: string; no_wa: string | null };
              return <p key={i} className="text-sm"><strong>{p.nama}</strong> · {p.no_wa ?? "-"}</p>;
            })}
          </Kartu>
        </div>
        <Kartu className="p-5 lg:col-span-3 h-fit">
          <JudulKartu>Pemeriksaan & tindak lanjut</JudulKartu>
          <FormRujukan r={r} />
        </Kartu>
      </div>
    </>
  );
}
