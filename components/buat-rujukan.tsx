"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Stethoscope } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Bidang, Pesan, Tombol } from "@/components/ui";
import Konfirmasi from "@/components/konfirmasi";

const ALASAN_CEPAT = [
  "Berat badan tidak naik",
  "Berat badan di bawah garis merah",
  "Anak tampak sakit (demam/batuk/diare)",
  "Perkembangan perlu diperiksa",
];

/** Tombol Kader untuk membuat rujukan; rujukan masuk ke Daftar Rujukan Bidan. */
export default function BuatRujukan({ anakId, nama, kunjunganId, adaTerbuka = false, className = "", bukaPaksa, alasanAwal, onTutup, onTerkirim, tanpaTombol }: {
  anakId: string; nama: string; kunjunganId?: string; adaTerbuka?: boolean; className?: string;
  /** Dibuka dari luar (mis. pop-up anjuran rujuk) dengan alasan terisi. */
  bukaPaksa?: boolean; alasanAwal?: string; onTutup?: () => void; onTerkirim?: () => void; tanpaTombol?: boolean;
}) {
  const router = useRouter();
  const [bukaSendiri, setBuka] = useState(false);
  const [alasan, setAlasan] = useState("");
  const [awalTerpakai, setAwalTerpakai] = useState<string | undefined>(undefined);
  if (bukaPaksa && alasanAwal && awalTerpakai !== alasanAwal) { setAwalTerpakai(alasanAwal); setAlasan(alasanAwal); }
  const buka = bukaSendiri || !!bukaPaksa;
  const tutup = () => { setBuka(false); onTutup?.(); };
  const [proses, setProses] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const [sukses, setSukses] = useState(false);

  async function kirim() {
    if (alasan.trim().length < 5) { setGalat("Tulis alasan rujukan (minimal 5 karakter)."); return; }
    setProses(true);
    const { error } = await createClient().from("rujukan").insert({ anak_id: anakId, kunjungan_id: kunjunganId ?? null, alasan: alasan.trim() });
    setProses(false);
    if (error) { setGalat(error.message); return; }
    setSukses(true); onTerkirim?.(); tutup(); setAlasan("");
    router.refresh();
  }

  return (
    <div className={className}>
      {!tanpaTombol && (
        <Tombol type="button" varian="secondary" onClick={() => { setGalat(null); setSukses(false); setBuka(true); }}>
          <Stethoscope className="size-4" /> Buat Rujukan
        </Tombol>
      )}
      {sukses && !tanpaTombol && <div className="mt-2"><Pesan nada="hijau">Rujukan terkirim ke Bidan dan masuk ke Daftar Rujukan.</Pesan></div>}
      <Konfirmasi
        buka={buka}
        onBatal={tutup}
        onYa={kirim}
        proses={proses}
        labelYa="Kirim ke Bidan"
        judul={`Buat rujukan untuk ${nama}?`}
        isi={
          <div className="space-y-3">
            {adaTerbuka && <Pesan nada="kuning">{nama} masih punya rujukan yang belum selesai. Pastikan ini rujukan baru.</Pesan>}
            <div className="flex flex-wrap gap-1.5">
              {ALASAN_CEPAT.map((a) => (
                <button key={a} type="button" onClick={() => setAlasan(a)} className="rounded-full bg-primary-soft text-primary-dark text-xs font-semibold px-3 py-1.5">{a}</button>
              ))}
            </div>
            <Bidang label="Alasan rujukan" htmlFor={`alasan-rujuk-${anakId}`} galat={galat}>
              <textarea id={`alasan-rujuk-${anakId}`} rows={3} className="input" value={alasan} onChange={(e) => setAlasan(e.target.value)} placeholder="Contoh: Berat badan tidak naik 2 bulan" />
            </Bidang>
            <p className="text-xs text-muted">Bidan akan memeriksa dan mencatat tindak lanjut.</p>
          </div>
        }
      />
    </div>
  );
}
