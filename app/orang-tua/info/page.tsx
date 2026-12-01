import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { tgl } from "@/lib/format";
import type { Materi } from "@/lib/types";
import { JudulHalaman, Kartu, Kosong, Lencana } from "@/components/ui";

const KAT: Record<string, string> = { semua: "Semua", informasi: "Informasi Posyandu", tips: "Tips Parenting", penyuluhan: "Edukasi Kesehatan" };

export default async function Info({ searchParams }: { searchParams: Promise<{ k?: string }> }) {
  const k = (await searchParams).k ?? "semua";
  let q = (await createClient()).from("materi").select("*").eq("terbit", true).order("created_at", { ascending: false });
  if (k !== "semua") q = q.eq("kategori", k);
  const { data } = await q;
  const list = (data ?? []) as Materi[];
  return (
    <>
      <JudulHalaman judul="Informasi & Tips" sub="Bacaan singkat dari Kader Posyandu." />
      <div className="flex gap-2 overflow-x-auto mb-4">
        {Object.entries(KAT).map(([v, l]) => <Link key={v} href={`?k=${v}`} className={`rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap ${k === v ? "bg-primary text-white" : "bg-white border border-line text-primary-dark"}`}>{l}</Link>)}
      </div>
      {list.length === 0 ? <Kartu><Kosong judul="Belum ada bacaan" /></Kartu> : (
        <div className="grid md:grid-cols-2 gap-4">
          {list.map((m) => (
            <Link key={m.id} href={`/orang-tua/info/${m.id}`} className="kartu p-5 hover:border-primary/50">
              <Lencana nada={m.kategori === "tips" ? "kuning" : m.kategori === "informasi" ? "biru" : "hijau"}>{KAT[m.kategori]}</Lencana>
              <h2 className="font-semibold text-primary-dark text-lg mt-2">{m.judul}</h2>
              <p className="text-sm text-muted mt-1">{m.ringkasan ?? m.isi.slice(0, 100)}</p>
              <p className="text-xs text-muted mt-3">{tgl(m.created_at)}</p>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
