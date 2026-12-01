"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { hariIni } from "@/lib/format";
import { Bidang, Pesan, Tombol } from "@/components/ui";

export default function FormPenyuluhan({ anak, awal }: { anak: { id: string; nama: string }[]; awal?: string }) {
  const router = useRouter();
  const kosong = { anak_id: awal ?? "", tanggal: hariIni(), topik: "", catatan: "", tindak_lanjut: "" };
  const [f, setF] = useState(kosong);
  const [pesan, setPesan] = useState<{ nada: "hijau" | "merah"; isi: string } | null>(null);
  const [proses, setProses] = useState(false);

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    if (!f.anak_id || !f.topik.trim() || !f.catatan.trim()) { setPesan({ nada: "merah", isi: "Pilih anak, isi topik, dan catatan." }); return; }
    setProses(true);
    const { error } = await createClient().from("penyuluhan_individu").insert({ ...f, tindak_lanjut: f.tindak_lanjut || null });
    setProses(false);
    if (error) { setPesan({ nada: "merah", isi: error.message }); return; }
    setPesan({ nada: "hijau", isi: "Catatan penyuluhan tersimpan." });
    setF({ ...kosong, anak_id: "" });
    router.refresh();
  }

  return (
    <form onSubmit={simpan} className="space-y-4">
      <Bidang label="Anak" htmlFor="an">
        <select id="an" className="input" value={f.anak_id} onChange={(e) => setF({ ...f, anak_id: e.target.value })}>
          <option value="">Pilih anak…</option>
          {anak.map((a) => <option key={a.id} value={a.id}>{a.nama}</option>)}
        </select>
      </Bidang>
      <Bidang label="Tanggal" htmlFor="tg"><input id="tg" type="date" max={hariIni()} className="input" value={f.tanggal} onChange={(e) => setF({ ...f, tanggal: e.target.value })} /></Bidang>
      <Bidang label="Topik" htmlFor="tp"><input id="tp" className="input" value={f.topik} onChange={(e) => setF({ ...f, topik: e.target.value })} placeholder="Contoh: Pola makan" /></Bidang>
      <Bidang label="Catatan edukasi" htmlFor="ct"><textarea id="ct" rows={4} className="input" value={f.catatan} onChange={(e) => setF({ ...f, catatan: e.target.value })} /></Bidang>
      <Bidang label="Tindak lanjut" htmlFor="tl"><input id="tl" className="input" value={f.tindak_lanjut} onChange={(e) => setF({ ...f, tindak_lanjut: e.target.value })} placeholder="Opsional" /></Bidang>
      {pesan && <Pesan nada={pesan.nada}>{pesan.isi}</Pesan>}
      <Tombol type="submit" disabled={proses} className="w-full">Simpan Catatan</Tombol>
    </form>
  );
}
