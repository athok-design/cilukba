import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { waktu } from "@/lib/format";
import type { Profil } from "@/lib/types";
import { JudulHalaman, Kartu, Kosong, StatusLencana } from "@/components/ui";
import AksiOrtu from "./aksi-ortu";

const TAB = [["menunggu", "Menunggu"], ["aktif", "Aktif"], ["perlu_perbaikan", "Perlu perbaikan"], ["nonaktif", "Nonaktif"]];

export default async function P({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const status = (await searchParams).status ?? "menunggu";
  const supabase = await createClient();
  const [{ data }, { data: semua }] = await Promise.all([
    supabase.from("profiles").select("*, anak_orang_tua(anak(id,nama))").eq("role", "orang_tua").eq("status", status).order("created_at", { ascending: false }),
    supabase.from("profiles").select("status").eq("role", "orang_tua"),
  ]);
  const hitung = (s: string) => (semua ?? []).filter((x) => x.status === s).length;
  const list = (data ?? []) as (Profil & { anak_orang_tua: { anak: { id: string; nama: string } }[] })[];

  return (
    <>
      <JudulHalaman judul="Akun Orang Tua" sub="Verifikasi pendaftaran, lalu hubungkan akun ke data anak dari Buku KIA." />
      <div className="flex gap-2 overflow-x-auto mb-4">
        {TAB.map(([v, l]) => (
          <Link key={v} href={`?status=${v}`} className={`rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap ${status === v ? "bg-primary text-white" : "bg-white border border-line text-primary-dark"}`}>
            {l} <span className="opacity-75">({hitung(v)})</span>
          </Link>
        ))}
      </div>
      {list.length === 0 ? <Kartu><Kosong judul="Tidak ada akun pada status ini" /></Kartu> : (
        <div className="grid md:grid-cols-2 gap-4">
          {list.map((o) => (
            <Kartu key={o.id} className="p-5">
              <div className="flex justify-between gap-2">
                <div>
                  <div className="font-semibold text-primary-dark text-lg">{o.nama}</div>
                  <div className="text-sm text-muted">@{o.username} · daftar {waktu(o.created_at)}</div>
                </div>
                <StatusLencana status={o.status} />
              </div>
              <div className="text-sm mt-3 space-y-1">
                <div>WhatsApp: <strong>{o.no_wa ?? "-"}</strong> {o.setuju_wa ? <span className="text-muted">(setuju pengingat)</span> : <span className="text-muted">(tidak menerima pengingat)</span>}</div>
                <div>Alamat: {o.alamat ?? "-"}</div>
                <div>Anak terhubung: {o.anak_orang_tua.length ? o.anak_orang_tua.map((a, i) => <span key={a.anak.id}>{i > 0 && ", "}<Link className="text-primary font-semibold" href={`/kader/balita/${a.anak.id}`}>{a.anak.nama}</Link></span>) : <span className="text-muted">belum ada</span>}</div>
                {o.catatan_verifikasi && <div className="text-muted">Catatan: {o.catatan_verifikasi}</div>}
              </div>
              <div className="mt-4"><AksiOrtu id={o.id} nama={o.nama} status={o.status} /></div>
            </Kartu>
          ))}
        </div>
      )}
    </>
  );
}
