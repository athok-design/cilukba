"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Check, Search } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { samarkanNik, tgl, umurTeks } from "@/lib/format";
import { Bidang, Kartu, Pesan, StatusLencana, Tombol } from "@/components/ui";

type A = { id: string; nama: string; nik: string | null; tanggal_lahir: string; jenis_kelamin: string; nama_ibu: string | null };

export default function PilihBalita({ anak, kunjungan, jadwal, hariIni, awalAnak }: {
  anak: A[]; kunjungan: { id: string; anak_id: string; status: string }[]; jadwal: { id: string; judul: string; tanggal: string }[]; hariIni: string; awalAnak?: string;
}) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [pilih, setPilih] = useState<A | null>(anak.find((a) => a.id === awalAnak) ?? null);
  const jadwalHariIni = jadwal.find((j) => j.tanggal === hariIni);
  const [jadwalId, setJadwalId] = useState(jadwalHariIni?.id ?? "");
  const [galat, setGalat] = useState<string | null>(null);
  const [proses, setProses] = useState(false);
  const peta = new Map(kunjungan.map((k) => [k.anak_id, k]));

  const hasil = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? anak.filter((a) => a.nama.toLowerCase().includes(s) || (a.nik ?? "").includes(s) || (a.nama_ibu ?? "").toLowerCase().includes(s)) : anak;
  }, [q, anak]);

  async function tandaiHadir() {
    if (!pilih) return;
    const ada = peta.get(pilih.id);
    if (ada) { router.push(`/kader/kunjungan/${ada.id}`); return; }
    setProses(true);
    const { data, error } = await createClient().from("kunjungan")
      .insert({ anak_id: pilih.id, jadwal_id: jadwalId || null, tanggal: hariIni, hadir: true, status: "draf" }).select("id").single();
    if (error || !data) { setGalat(error?.message.includes("duplicate") ? "Anak ini sudah punya kunjungan bulan ini." : error?.message ?? "Gagal menyimpan."); setProses(false); return; }
    router.push(`/kader/kunjungan/${data.id}?meja=2`);
  }

  return (
    <div className="grid lg:grid-cols-5 gap-4 md:gap-5">
      <Kartu className="p-4 lg:col-span-3">
        <div className="relative mb-3">
          <Search className="size-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input autoFocus className="input !pl-10" placeholder="Ketik nama anak, nama ibu, atau NIK" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari balita" />
        </div>
        <ul className="divide-y divide-line max-h-[60dvh] overflow-y-auto">
          {hasil.map((a) => {
            const k = peta.get(a.id);
            const dipilih = pilih?.id === a.id;
            return (
              <li key={a.id}>
                <button onClick={() => setPilih(a)} className={`w-full text-left flex items-center gap-3 p-3 rounded-xl ${dipilih ? "bg-primary-soft" : "hover:bg-[#f7faff]"}`} aria-pressed={dipilih}>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-primary-dark">{a.nama}</div>
                    <div className="text-sm text-muted">{umurTeks(a.tanggal_lahir)} · Ibu: {a.nama_ibu ?? "-"}</div>
                  </div>
                  {k ? <StatusLencana status={k.status === "selesai" ? "hadir" : "draf"} /> : <StatusLencana status="belum_hadir" />}
                  {dipilih && <Check className="size-5 text-primary" />}
                </button>
              </li>
            );
          })}
          {hasil.length === 0 && <li className="p-4 text-sm text-muted">Tidak ditemukan. Jika anak belum terdaftar, tambahkan di menu Data Balita.</li>}
        </ul>
      </Kartu>

      <Kartu className="p-5 lg:col-span-2 h-fit lg:sticky lg:top-20">
        {!pilih ? (
          <p className="text-muted text-sm">Pilih balita dari daftar untuk memulai pendaftaran.</p>
        ) : (
          <div className="space-y-4">
            <div>
              <p className="text-sm text-muted">Cocokkan dengan Buku KIA</p>
              <h2 className="text-xl font-bold text-primary-dark">{pilih.nama}</h2>
              <p className="text-sm">{pilih.jenis_kelamin === "L" ? "Laki-laki" : "Perempuan"} · lahir {tgl(pilih.tanggal_lahir)} ({umurTeks(pilih.tanggal_lahir)})</p>
              <p className="text-sm text-muted">NIK {samarkanNik(pilih.nik)} · Ibu {pilih.nama_ibu ?? "-"}</p>
            </div>
            {peta.get(pilih.id) ? (
              <Pesan nada="biru">Anak ini sudah tercatat bulan ini. Lanjutkan kunjungan yang ada.</Pesan>
            ) : (
              <Bidang label="Kegiatan" htmlFor="jadwal" bantuan="Pilih jadwal Posyandu hari ini bila ada.">
                <select id="jadwal" className="input" value={jadwalId} onChange={(e) => setJadwalId(e.target.value)}>
                  <option value="">Tanpa jadwal (kunjungan di luar jadwal)</option>
                  {jadwal.map((j) => <option key={j.id} value={j.id}>{j.judul} · {tgl(j.tanggal)}</option>)}
                </select>
              </Bidang>
            )}
            {galat && <Pesan nada="merah">{galat}</Pesan>}
            <Tombol className="w-full" onClick={tandaiHadir} disabled={proses}>
              {peta.get(pilih.id) ? "Buka Kunjungan" : proses ? "Menyimpan..." : "Tandai Hadir & Lanjut ke Meja 2"}
            </Tombol>
          </div>
        )}
      </Kartu>
    </div>
  );
}
