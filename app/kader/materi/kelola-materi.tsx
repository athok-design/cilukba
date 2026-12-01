"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { tgl } from "@/lib/format";
import type { Materi } from "@/lib/types";
import { Bidang, JudulHalaman, JudulKartu, Kartu, Kosong, Lencana, Pesan, Tombol } from "@/components/ui";
import Konfirmasi from "@/components/konfirmasi";

const KAT: Record<string, string> = { penyuluhan: "Materi penyuluhan", informasi: "Informasi Posyandu", tips: "Tips parenting" };
type F = { id?: string; judul: string; kategori: string; ringkasan: string; isi: string; terbit: boolean };

export default function KelolaMateri({ data }: { data: Materi[] }) {
  const router = useRouter();
  const [f, setF] = useState<F | null>(null);
  const [hapus, setHapus] = useState<Materi | null>(null);
  const [galat, setGalat] = useState<string | null>(null);
  const [proses, setProses] = useState(false);

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    if (!f) return;
    if (!f.judul.trim() || !f.isi.trim()) { setGalat("Judul dan isi wajib diisi."); return; }
    setProses(true);
    const { id, ...isi } = f;
    const s = createClient();
    const { error } = id ? await s.from("materi").update(isi).eq("id", id) : await s.from("materi").insert(isi);
    setProses(false);
    if (error) { setGalat(error.message); return; }
    setF(null); router.refresh();
  }
  async function jalankanHapus() {
    if (!hapus) return;
    setProses(true);
    await createClient().from("materi").delete().eq("id", hapus.id);
    setProses(false); setHapus(null); router.refresh();
  }

  return (
    <>
      <JudulHalaman judul="Penyuluhan Umum & Informasi" sub="Kelola materi edukasi, informasi Posyandu, dan tips parenting."
        aksi={!f && <Tombol onClick={() => { setF({ judul: "", kategori: "penyuluhan", ringkasan: "", isi: "", terbit: true }); setGalat(null); }}><Plus className="size-4" /> Tambah Materi</Tombol>} />
      {f && (
        <Kartu className="p-5 md:p-6 mb-5">
          <JudulKartu>{f.id ? "Ubah Materi" : "Materi Baru"}</JudulKartu>
          <form onSubmit={simpan} className="space-y-4">
            <Bidang label="Judul" htmlFor="j"><input id="j" className="input" value={f.judul} onChange={(e) => setF({ ...f, judul: e.target.value })} /></Bidang>
            <Bidang label="Kategori" htmlFor="k">
              <select id="k" className="input" value={f.kategori} onChange={(e) => setF({ ...f, kategori: e.target.value })}>
                {Object.entries(KAT).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </Bidang>
            <Bidang label="Ringkasan singkat" htmlFor="r"><input id="r" className="input" value={f.ringkasan} onChange={(e) => setF({ ...f, ringkasan: e.target.value })} /></Bidang>
            <Bidang label="Isi" htmlFor="i"><textarea id="i" rows={6} className="input" value={f.isi} onChange={(e) => setF({ ...f, isi: e.target.value })} /></Bidang>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-[#4C91D4]" checked={f.terbit} onChange={(e) => setF({ ...f, terbit: e.target.checked })} /> Tampilkan ke orang tua</label>
            {galat && <Pesan nada="merah">{galat}</Pesan>}
            <div className="flex gap-2 justify-end">
              <Tombol type="button" varian="secondary" onClick={() => setF(null)}>Batal</Tombol>
              <Tombol type="submit" disabled={proses}>Simpan Materi</Tombol>
            </div>
          </form>
        </Kartu>
      )}
      {data.length === 0 ? <Kartu><Kosong judul="Belum ada materi" /></Kartu> : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {data.map((m) => (
            <Kartu key={m.id} className="p-5 flex flex-col">
              <div className="flex gap-2 mb-2"><Lencana nada="biru">{KAT[m.kategori]}</Lencana>{!m.terbit && <Lencana nada="abu">Disembunyikan</Lencana>}</div>
              <h3 className="font-semibold text-primary-dark">{m.judul}</h3>
              <p className="text-sm text-muted mt-1 flex-1">{m.ringkasan ?? m.isi.slice(0, 120)}</p>
              <div className="text-xs text-muted mt-3">{tgl(m.created_at)}</div>
              <div className="flex gap-2 mt-3">
                <Tombol varian="secondary" className="!min-h-10 !text-sm" onClick={() => setF({ id: m.id, judul: m.judul, kategori: m.kategori, ringkasan: m.ringkasan ?? "", isi: m.isi, terbit: m.terbit })}>Ubah</Tombol>
                <Tombol varian="danger" className="!min-h-10 !text-sm" onClick={() => setHapus(m)}>Hapus</Tombol>
              </div>
            </Kartu>
          ))}
        </div>
      )}
      <Konfirmasi buka={!!hapus} onBatal={() => setHapus(null)} onYa={jalankanHapus} proses={proses} varian="danger" labelYa="Ya, Hapus Materi"
        judul="Hapus materi?" isi={<>Materi <strong>{hapus?.judul}</strong> akan dihapus permanen. Untuk menyembunyikan sementara, gunakan &quot;Ubah&quot; lalu matikan &quot;Tampilkan ke orang tua&quot;.</>} />
    </>
  );
}
