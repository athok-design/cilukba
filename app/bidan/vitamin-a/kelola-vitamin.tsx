"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CalendarPlus, MessageCircle, Pencil, XCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { tglPanjang } from "@/lib/format";
import type { GrupWa, LogPengingat } from "@/lib/wa";
import type { Jadwal } from "@/lib/types";
import { Bidang, JudulHalaman, JudulKartu, Kartu, Kosong, Lencana, Pesan, Tombol } from "@/components/ui";
import KartuJadwal from "@/components/kartu-jadwal";
import Konfirmasi from "@/components/konfirmasi";
import KirimGrupWa, { jenisPengingat } from "@/components/kirim-grup-wa";

type Form = { id?: string; judul: string; tanggal: string; jam_mulai: string; jam_selesai: string; lokasi: string; keterangan: string };
const NAMA = ["Februari", "Agustus"];

/** Dua periode Vitamin A berikutnya (Februari & Agustus) yang belum lewat. */
function periodeBerikut(hariIni: string) {
  const th = Number(hariIni.slice(0, 4));
  const out: { tahun: number; bulan: 2 | 8 }[] = [];
  for (const t of [th, th + 1]) for (const b of [2, 8] as const) {
    const akhir = `${t}-${String(b).padStart(2, "0")}-31`;
    if (akhir >= hariIni) out.push({ tahun: t, bulan: b });
  }
  return out.slice(0, 2);
}

export default function KelolaVitamin({ jadwal, log, grup, hariIni, lokasiAwal }: { jadwal: Jadwal[]; log: LogPengingat[]; grup: GrupWa | null; hariIni: string; lokasiAwal: string }) {
  const router = useRouter();
  const [f, setF] = useState<Form | null>(null);
  const [g, setG] = useState<Record<string, string>>({});
  const [proses, setProses] = useState(false);
  const [batal, setBatal] = useState<Jadwal | null>(null);
  const [wa, setWa] = useState<Jadwal | null>(null);
  const [terkirim, setTerkirim] = useState<LogPengingat[]>(log);

  const periode = periodeBerikut(hariIni).map((p) => ({
    ...p,
    j: jadwal.find((j) => !j.dibatalkan && j.tanggal.startsWith(`${p.tahun}-${String(p.bulan).padStart(2, "0")}`)),
  }));
  const lainnya = jadwal.filter((j) => !periode.some((p) => p.j?.id === j.id));

  function baru(tahun: number, bulan: 2 | 8) {
    const tgl = `${tahun}-${String(bulan).padStart(2, "0")}-10`;
    setG({});
    setF({ judul: `Pemberian Vitamin A ${NAMA[bulan === 2 ? 0 : 1]} ${tahun}`, tanggal: tgl < hariIni ? hariIni : tgl, jam_mulai: "08:00", jam_selesai: "11:00", lokasi: lokasiAwal, keterangan: "Untuk balita 6–59 bulan" });
  }

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    if (!f) return;
    const err: Record<string, string> = {};
    if (!f.judul.trim()) err.judul = "Judul wajib diisi.";
    if (!f.tanggal) err.tanggal = "Tanggal wajib diisi.";
    else if (f.tanggal < hariIni) err.tanggal = "Tanggal tidak boleh di masa lalu.";
    if (f.jam_selesai <= f.jam_mulai) err.jam_selesai = "Jam selesai harus setelah jam mulai.";
    if (!f.lokasi.trim()) err.lokasi = "Lokasi wajib diisi.";
    setG(err);
    if (Object.keys(err).length) return;
    setProses(true);
    const { id, ...d } = f;
    const isi = { ...d, jenis: "vitamin_a", keterangan: d.keterangan || null };
    const s = createClient();
    const { error } = id ? await s.from("jadwal").update(isi).eq("id", id) : await s.from("jadwal").insert(isi);
    setProses(false);
    if (error) { setG({ umum: error.message }); return; }
    setF(null); router.refresh();
  }

  async function batalkan() {
    if (!batal) return;
    setProses(true);
    await createClient().from("jadwal").update({ dibatalkan: true }).eq("id", batal.id);
    setProses(false); setBatal(null); router.refresh();
  }

  const tombolJadwal = (j: Jadwal) => {
    const jp = jenisPengingat(j, hariIni);
    const perlu = jp && !terkirim.some((t) => t.jadwal_id === j.id && t.jenis === jp && t.tanggal_jadwal === j.tanggal);
    return (
      <div className="mt-3 sm:pl-20 space-y-2">
        {perlu && <Lencana nada="kuning">Waktunya kirim pengingat {jp}</Lencana>}
        <div className="flex flex-wrap gap-2">
          <Tombol varian="secondary" className="!min-h-10 !text-sm" onClick={() => setWa(j)}><MessageCircle className="size-4" /> Kirim ke Grup WA</Tombol>
          {!j.dibatalkan && j.tanggal >= hariIni && <>
            <Tombol varian="ghost" className="!min-h-10 !text-sm" onClick={() => { setG({}); setF({ id: j.id, judul: j.judul, tanggal: j.tanggal, jam_mulai: j.jam_mulai.slice(0, 5), jam_selesai: j.jam_selesai.slice(0, 5), lokasi: j.lokasi, keterangan: j.keterangan ?? "" }); window.scrollTo({ top: 0, behavior: "smooth" }); }}><Pencil className="size-4" /> Ubah tanggal</Tombol>
            <Tombol varian="danger" className="!min-h-10 !text-sm" onClick={() => setBatal(j)}><XCircle className="size-4" /> Batalkan</Tombol>
          </>}
        </div>
      </div>
    );
  };

  return (
    <>
      <JudulHalaman judul="Jadwal Vitamin A" sub="Vitamin A diberikan setiap Februari dan Agustus (bawaan tanggal 10). Saat jadwal disimpan, semua orang tua mendapat notifikasi di aplikasi; pengingat WhatsApp dikirim ke grup orang tua." />

      {f && (
        <Kartu className="p-5 md:p-6 mb-5">
          <JudulKartu>{f.id ? "Ubah jadwal Vitamin A" : "Jadwalkan Vitamin A"}</JudulKartu>
          <form onSubmit={simpan} className="grid md:grid-cols-2 gap-4" noValidate>
            <Bidang label="Judul" htmlFor="vj" galat={g.judul}><input id="vj" className="input" value={f.judul} onChange={(e) => setF({ ...f, judul: e.target.value })} /></Bidang>
            <Bidang label="Tanggal" htmlFor="vt" galat={g.tanggal} bantuan="Bawaan tanggal 10, boleh diubah."><input id="vt" type="date" min={hariIni} className="input" value={f.tanggal} onChange={(e) => setF({ ...f, tanggal: e.target.value })} /></Bidang>
            <div className="grid grid-cols-2 gap-3">
              <Bidang label="Mulai" htmlFor="vm"><input id="vm" type="time" className="input" value={f.jam_mulai} onChange={(e) => setF({ ...f, jam_mulai: e.target.value })} /></Bidang>
              <Bidang label="Selesai" htmlFor="vs" galat={g.jam_selesai}><input id="vs" type="time" className="input" value={f.jam_selesai} onChange={(e) => setF({ ...f, jam_selesai: e.target.value })} /></Bidang>
            </div>
            <Bidang label="Lokasi" htmlFor="vl" galat={g.lokasi}><input id="vl" className="input" value={f.lokasi} onChange={(e) => setF({ ...f, lokasi: e.target.value })} /></Bidang>
            <div className="md:col-span-2"><Bidang label="Keterangan" htmlFor="vk"><input id="vk" className="input" value={f.keterangan} onChange={(e) => setF({ ...f, keterangan: e.target.value })} /></Bidang></div>
            {f.id && <div className="md:col-span-2"><Pesan nada="kuning">Jika tanggal diubah, semua orang tua mendapat notifikasi perubahan di aplikasi. Kirim juga info ke grup WhatsApp.</Pesan></div>}
            {g.umum && <div className="md:col-span-2"><Pesan nada="merah">{g.umum}</Pesan></div>}
            <div className="md:col-span-2 flex justify-end gap-2">
              <Tombol type="button" varian="secondary" onClick={() => setF(null)}>Batal</Tombol>
              <Tombol type="submit" disabled={proses}>{proses ? "Menyimpan..." : "Simpan Jadwal"}</Tombol>
            </div>
          </form>
        </Kartu>
      )}

      <div className="grid lg:grid-cols-2 gap-4 md:gap-5">
        {periode.map((p) => (
          <Kartu key={`${p.tahun}-${p.bulan}`} className="p-5">
            <JudulKartu>Periode {NAMA[p.bulan === 2 ? 0 : 1]} {p.tahun}</JudulKartu>
            {p.j ? (<><KartuJadwal j={p.j} />{tombolJadwal(p.j)}</>) : (
              <div className="space-y-3">
                <Pesan nada="abu">Belum dijadwalkan. Bawaan: {tglPanjang(`${p.tahun}-${String(p.bulan).padStart(2, "0")}-10`)}.</Pesan>
                {!f && <Tombol onClick={() => baru(p.tahun, p.bulan)}><CalendarPlus className="size-4" /> Jadwalkan</Tombol>}
              </div>
            )}
          </Kartu>
        ))}
      </div>

      <Kartu className="p-5 mt-5">
        <JudulKartu>Jadwal Vitamin A lainnya</JudulKartu>
        {lainnya.length === 0 ? <Kosong judul="Belum ada riwayat" /> : (
          <div className="space-y-5">
            {lainnya.map((j) => (
              <div key={j.id} className="pb-5 border-b border-line last:border-0 last:pb-0"><KartuJadwal j={j} />{tombolJadwal(j)}</div>
            ))}
          </div>
        )}
      </Kartu>

      {wa && <KirimGrupWa jadwal={wa} grup={grup} log={terkirim} hariIni={hariIni} onTutup={() => setWa(null)} onTercatat={(l) => setTerkirim((t) => [...t, l])} />}

      <Konfirmasi buka={!!batal} onBatal={() => setBatal(null)} onYa={batalkan} proses={proses} varian="danger" labelYa="Ya, Batalkan"
        judul="Batalkan jadwal Vitamin A?" isi={<>Jadwal <strong>{batal?.judul}</strong> ({batal && tglPanjang(batal.tanggal)}) dibatalkan dan orang tua mendapat notifikasi. Setelah itu Anda bisa membuat jadwal pengganti.</>} />
    </>
  );
}
