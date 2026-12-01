"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { hariIni, umurBulan } from "@/lib/format";
import { Bidang, Pesan, Tombol } from "@/components/ui";
import Konfirmasi from "@/components/konfirmasi";

const IMUNISASI = ["Hepatitis B0", "BCG", "Polio 1 (OPV)", "DPT-HB-Hib 1", "Polio 2 (OPV)", "PCV 1", "RV 1", "DPT-HB-Hib 2", "Polio 3 (OPV)", "PCV 2", "RV 2", "DPT-HB-Hib 3", "Polio 4 (OPV)", "IPV 1", "RV 3", "Campak-Rubela (MR)", "IPV 2", "PCV 3", "JE", "DPT-HB-Hib Lanjutan", "Campak-Rubela Lanjutan"];

export default function FormLayanan({ anak, awal }: { anak: { id: string; nama: string; tanggal_lahir: string }[]; awal?: string }) {
  const router = useRouter();
  const [f, setF] = useState({ anak_id: awal ?? "", jenis: "imunisasi", nama_layanan: "", tanggal: hariIni(), catatan: "" });
  const [dialog, setDialog] = useState(false);
  const [proses, setProses] = useState(false);
  const [pesan, setPesan] = useState<{ nada: "hijau" | "merah"; isi: string } | null>(null);
  const a = anak.find((x) => x.id === f.anak_id);
  const bln = a ? umurBulan(a.tanggal_lahir) : null;
  const vitA = bln != null && bln < 12 ? "Vitamin A Biru (100.000 IU)" : "Vitamin A Merah (200.000 IU)";

  function cek() {
    if (!f.anak_id || !(f.jenis === "vitamin_a" || f.nama_layanan)) { setPesan({ nada: "merah", isi: "Pilih anak dan jenis layanan." }); return; }
    setDialog(true);
  }
  async function simpan() {
    setProses(true);
    const nama = f.jenis === "vitamin_a" ? vitA : f.nama_layanan;
    const { error } = await createClient().from("layanan").insert({ anak_id: f.anak_id, jenis: f.jenis, nama_layanan: nama, tanggal: f.tanggal, catatan: f.catatan || null });
    setProses(false); setDialog(false);
    if (error) { setPesan({ nada: "merah", isi: error.message }); return; }
    setPesan({ nada: "hijau", isi: `${nama} untuk ${a?.nama} dikonfirmasi. Kader akan mencatatnya di Meja 5.` });
    setF({ ...f, nama_layanan: "", catatan: "" });
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <Bidang label="Anak" htmlFor="an">
        <select id="an" className="input" value={f.anak_id} onChange={(e) => setF({ ...f, anak_id: e.target.value })}>
          <option value="">Pilih anak…</option>
          {anak.map((x) => <option key={x.id} value={x.id}>{x.nama}</option>)}
        </select>
      </Bidang>
      <Bidang label="Jenis layanan">
        <div className="flex gap-2">
          {[["imunisasi", "Imunisasi"], ["vitamin_a", "Vitamin A"]].map(([v, l]) => (
            <label key={v} className={`flex-1 min-h-11 grid place-items-center rounded-xl border text-sm font-semibold cursor-pointer ${f.jenis === v ? "border-primary bg-primary-soft" : "border-line"}`}>
              <input type="radio" className="sr-only" checked={f.jenis === v} onChange={() => setF({ ...f, jenis: v })} />{l}
            </label>
          ))}
        </div>
      </Bidang>
      {f.jenis === "imunisasi" ? (
        <Bidang label="Nama imunisasi" htmlFor="im">
          <select id="im" className="input" value={f.nama_layanan} onChange={(e) => setF({ ...f, nama_layanan: e.target.value })}>
            <option value="">Pilih…</option>
            {IMUNISASI.map((i) => <option key={i}>{i}</option>)}
          </select>
        </Bidang>
      ) : (
        <Pesan nada="biru">{a ? <>Kapsul sesuai umur ({bln} bulan): <strong>{vitA}</strong></> : "Pilih anak untuk menentukan kapsul vitamin A."}</Pesan>
      )}
      <Bidang label="Tanggal diberikan" htmlFor="tg"><input id="tg" type="date" max={hariIni()} className="input" value={f.tanggal} onChange={(e) => setF({ ...f, tanggal: e.target.value })} /></Bidang>
      <Bidang label="Catatan" htmlFor="ct"><input id="ct" className="input" value={f.catatan} onChange={(e) => setF({ ...f, catatan: e.target.value })} placeholder="Opsional" /></Bidang>
      {pesan && <Pesan nada={pesan.nada}>{pesan.isi}</Pesan>}
      <Tombol className="w-full" onClick={cek}>Konfirmasi Layanan</Tombol>
      <Konfirmasi buka={dialog} onBatal={() => setDialog(false)} onYa={simpan} proses={proses} labelYa="Ya, Konfirmasi"
        judul="Konfirmasi layanan?" isi={<><strong>{f.jenis === "vitamin_a" ? vitA : f.nama_layanan}</strong> untuk <strong>{a?.nama}</strong>. Layanan baru tercatat di riwayat anak setelah Kader mencatatnya di Meja 5.</>} />
    </div>
  );
}
