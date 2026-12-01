"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Rujukan, StatusRujukan } from "@/lib/types";
import { Bidang, Pesan, Tombol } from "@/components/ui";
import Konfirmasi from "@/components/konfirmasi";

const OPSI: [StatusRujukan, string][] = [["menunggu_pemeriksaan", "Menunggu pemeriksaan"], ["sedang_ditangani", "Sedang ditangani"], ["perlu_tindak_lanjut", "Perlu tindak lanjut"], ["selesai", "Selesai"]];

export default function FormRujukan({ r }: { r: Rujukan }) {
  const router = useRouter();
  const [f, setF] = useState({ status: r.status, hasil_pemeriksaan: r.hasil_pemeriksaan ?? "", tindak_lanjut: r.tindak_lanjut ?? "" });
  const [dialog, setDialog] = useState(false);
  const [proses, setProses] = useState(false);
  const [pesan, setPesan] = useState<{ nada: "hijau" | "merah"; isi: string } | null>(null);

  async function simpan() {
    setProses(true);
    const { data: { user } } = await createClient().auth.getUser();
    const { error } = await createClient().from("rujukan").update({ ...f, hasil_pemeriksaan: f.hasil_pemeriksaan || null, tindak_lanjut: f.tindak_lanjut || null, ditangani_oleh: user!.id }).eq("id", r.id);
    setProses(false); setDialog(false);
    setPesan(error ? { nada: "merah", isi: error.message } : { nada: "hijau", isi: "Status rujukan diperbarui." });
    router.refresh();
  }
  function kirim() {
    if (f.status === "selesai" && !f.tindak_lanjut.trim()) { setPesan({ nada: "merah", isi: "Isi tindak lanjut sebelum menandai rujukan selesai." }); return; }
    if (f.status === "selesai") setDialog(true); else simpan();
  }

  return (
    <div className="space-y-4">
      <Bidang label="Status rujukan">
        <div className="grid grid-cols-2 gap-2">
          {OPSI.map(([v, l]) => (
            <label key={v} className={`min-h-11 rounded-xl border px-3 py-2 text-sm font-semibold cursor-pointer flex items-center gap-2 ${f.status === v ? "border-primary bg-primary-soft text-primary-dark" : "border-line"}`}>
              <input type="radio" className="accent-[#4C91D4]" checked={f.status === v} onChange={() => setF({ ...f, status: v })} />{l}
            </label>
          ))}
        </div>
      </Bidang>
      <Bidang label="Hasil pemeriksaan" htmlFor="hp"><textarea id="hp" rows={3} className="input" value={f.hasil_pemeriksaan} onChange={(e) => setF({ ...f, hasil_pemeriksaan: e.target.value })} /></Bidang>
      <Bidang label="Tindak lanjut" htmlFor="tl" bantuan="Contoh: konseling gizi, kunjungan rumah, rujuk ke Puskesmas, kontrol 2 minggu."><textarea id="tl" rows={3} className="input" value={f.tindak_lanjut} onChange={(e) => setF({ ...f, tindak_lanjut: e.target.value })} /></Bidang>
      {pesan && <Pesan nada={pesan.nada}>{pesan.isi}</Pesan>}
      <Tombol onClick={kirim} disabled={proses}>Simpan Tindak Lanjut</Tombol>
      <Konfirmasi buka={dialog} onBatal={() => setDialog(false)} onYa={simpan} proses={proses} labelYa="Ya, Tandai Selesai" judul="Tandai rujukan selesai?" isi="Rujukan akan dipindahkan ke riwayat. Rujukan otomatis baru bisa muncul lagi jika berat badan kembali tidak naik dua bulan berturut-turut." />
    </div>
  );
}
