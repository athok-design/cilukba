"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MessageCircle, Pencil, Plus, XCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { jam, statusJadwal } from "@/lib/jadwal";
import { parseTanggal, tglPanjang } from "@/lib/format";
import { tautanWa } from "@/lib/wa";
import type { Jadwal } from "@/lib/types";
import { Bidang, JudulHalaman, JudulKartu, Kartu, Kosong, Lencana, Pesan, Tombol } from "@/components/ui";
import KartuJadwal from "@/components/kartu-jadwal";
import Konfirmasi from "@/components/konfirmasi";

type Ortu = { id: string; nama: string; no_wa: string | null; setuju_wa: boolean };
type Log = { jadwal_id: string; orang_tua_id: string; jenis: string; tanggal_jadwal: string; dikirim_at: string };
const KOSONG = { judul: "Posyandu Bulanan", jenis: "posyandu", tanggal: "", jam_mulai: "08:00", jam_selesai: "11:00", lokasi: "Balai RW 03", keterangan: "" };

function selisihHari(a: string, b: string) {
  return Math.round((parseTanggal(a).getTime() - parseTanggal(b).getTime()) / 86400000);
}

export default function KelolaJadwal({ jadwal, ortu, log, hariIni }: { jadwal: Jadwal[]; ortu: Ortu[]; log: Log[]; hariIni: string }) {
  const router = useRouter();
  const [form, setForm] = useState<typeof KOSONG & { id?: string } | null>(null);
  const [g, setG] = useState<Record<string, string>>({});
  const [proses, setProses] = useState(false);
  const [batal, setBatal] = useState<Jadwal | null>(null);
  const [waJadwal, setWaJadwal] = useState<Jadwal | null>(null);
  const [terkirim, setTerkirim] = useState<Log[]>(log);

  const aktif = jadwal.filter((j) => ["akan_datang", "berlangsung"].includes(statusJadwal(j))).sort((a, b) => a.tanggal.localeCompare(b.tanggal));
  const riwayat = jadwal.filter((j) => !["akan_datang", "berlangsung"].includes(statusJadwal(j)));

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    const err: Record<string, string> = {};
    if (!form.judul.trim()) err.judul = "Judul wajib diisi.";
    if (!form.tanggal) err.tanggal = "Tanggal wajib diisi.";
    else if (form.tanggal < hariIni) err.tanggal = "Tanggal tidak boleh di masa lalu.";
    if (form.jam_selesai <= form.jam_mulai) err.jam_selesai = "Jam selesai harus setelah jam mulai.";
    if (!form.lokasi.trim()) err.lokasi = "Lokasi wajib diisi.";
    setG(err);
    if (Object.keys(err).length) return;
    setProses(true);
    const { id, ...data } = form;
    const isi = { ...data, keterangan: data.keterangan || null };
    const s = createClient();
    const { error } = id ? await s.from("jadwal").update(isi).eq("id", id) : await s.from("jadwal").insert(isi);
    setProses(false);
    if (error) { setG({ umum: error.message }); return; }
    setForm(null); router.refresh();
  }

  async function batalkan() {
    if (!batal) return;
    setProses(true);
    await createClient().from("jadwal").update({ dibatalkan: true }).eq("id", batal.id);
    setProses(false); setBatal(null); router.refresh();
  }

  function jenisPengingat(j: Jadwal): "H-3" | "H-1" | "pembatalan" | null {
    if (j.dibatalkan) return "pembatalan";
    const d = selisihHari(j.tanggal, hariIni);
    if (d >= 2 && d <= 3) return "H-3";
    if (d >= 0 && d <= 1) return "H-1";
    return null;
  }

  function pesan(j: Jadwal, o: Ortu, jenis: string) {
    if (jenis === "pembatalan") return `Assalamu'alaikum Bapak/Ibu ${o.nama}. Kegiatan ${j.judul} pada ${tglPanjang(j.tanggal)} DIBATALKAN. Jadwal pengganti akan diinfokan melalui aplikasi Cilukba. Terima kasih.`;
    return `Assalamu'alaikum Bapak/Ibu ${o.nama}. Pengingat ${jenis}: ${j.judul} pada ${tglPanjang(j.tanggal)}, pukul ${jam(j.jam_mulai)}–${jam(j.jam_selesai)} WIB di ${j.lokasi}. Mohon membawa Buku KIA. Jadwal lengkap dapat dilihat di aplikasi Cilukba. Terima kasih.`;
  }

  async function kirim(j: Jadwal, o: Ortu, jenis: string) {
    const url = tautanWa(o.no_wa, pesan(j, o, jenis));
    if (!url) return;
    window.open(url, "_blank", "noopener");
    const baris = { jadwal_id: j.id, orang_tua_id: o.id, jenis, tanggal_jadwal: j.tanggal };
    const { error } = await createClient().from("pengingat_wa").insert(baris);
    if (!error || error.code === "23505") setTerkirim((t) => [...t, { ...baris, dikirim_at: new Date().toISOString() }]);
  }

  const penerima = ortu.filter((o) => o.setuju_wa && o.no_wa);

  return (
    <>
      <JudulHalaman judul="Jadwal Kegiatan" sub="Jadwal tampil di aplikasi orang tua. Pengingat WhatsApp dikirim manual H-3 dan H-1."
        aksi={!form && <Tombol onClick={() => { setForm({ ...KOSONG }); setG({}); }}><Plus className="size-4" /> Tambah Jadwal</Tombol>} />

      {form && (
        <Kartu className="p-5 md:p-6 mb-5">
          <JudulKartu>{form.id ? "Ubah Jadwal" : "Jadwal Baru"}</JudulKartu>
          <form onSubmit={simpan} className="grid md:grid-cols-2 gap-4" noValidate>
            <Bidang label="Judul kegiatan" htmlFor="jd" galat={g.judul}><input id="jd" className="input" value={form.judul} onChange={(e) => setForm({ ...form, judul: e.target.value })} /></Bidang>
            <Bidang label="Jenis" htmlFor="jn">
              <select id="jn" className="input" value={form.jenis} onChange={(e) => setForm({ ...form, jenis: e.target.value })}>
                <option value="posyandu">Posyandu</option><option value="imunisasi">Imunisasi</option><option value="vitamin_a">Vitamin A</option><option value="lainnya">Lainnya</option>
              </select>
            </Bidang>
            <Bidang label="Tanggal" htmlFor="tg" galat={g.tanggal}><input id="tg" type="date" min={hariIni} className="input" value={form.tanggal} onChange={(e) => setForm({ ...form, tanggal: e.target.value })} /></Bidang>
            <div className="grid grid-cols-2 gap-3">
              <Bidang label="Mulai" htmlFor="jm"><input id="jm" type="time" className="input" value={form.jam_mulai} onChange={(e) => setForm({ ...form, jam_mulai: e.target.value })} /></Bidang>
              <Bidang label="Selesai" htmlFor="js" galat={g.jam_selesai}><input id="js" type="time" className="input" value={form.jam_selesai} onChange={(e) => setForm({ ...form, jam_selesai: e.target.value })} /></Bidang>
            </div>
            <Bidang label="Lokasi" htmlFor="lk" galat={g.lokasi}><input id="lk" className="input" value={form.lokasi} onChange={(e) => setForm({ ...form, lokasi: e.target.value })} /></Bidang>
            <Bidang label="Keterangan" htmlFor="kt"><input id="kt" className="input" value={form.keterangan} onChange={(e) => setForm({ ...form, keterangan: e.target.value })} placeholder="Contoh: bawa Buku KIA" /></Bidang>
            {form.id && <div className="md:col-span-2"><Pesan nada="kuning">Jika tanggal atau jam diubah, orang tua mendapat notifikasi di aplikasi dan pengingat H-3/H-1 dihitung ulang dari tanggal baru.</Pesan></div>}
            {g.umum && <div className="md:col-span-2"><Pesan nada="merah">{g.umum}</Pesan></div>}
            <div className="md:col-span-2 flex gap-2 justify-end">
              <Tombol type="button" varian="secondary" onClick={() => setForm(null)}>Batal</Tombol>
              <Tombol type="submit" disabled={proses}>{proses ? "Menyimpan..." : "Simpan Jadwal"}</Tombol>
            </div>
          </form>
        </Kartu>
      )}

      <div className="grid lg:grid-cols-2 gap-4 md:gap-5">
        <Kartu className="p-5">
          <JudulKartu>Akan datang</JudulKartu>
          {aktif.length === 0 ? <Kosong judul="Belum ada jadwal mendatang" /> : (
            <div className="space-y-5">
              {aktif.map((j) => {
                const jp = jenisPengingat(j);
                return (
                  <div key={j.id} className="pb-5 border-b border-line last:border-0 last:pb-0">
                    <KartuJadwal j={j} aksi={jp && <Lencana nada="kuning">Waktunya kirim pengingat {jp}</Lencana>} />
                    <div className="flex flex-wrap gap-2 mt-3 pl-20">
                      <Tombol varian="secondary" className="!min-h-10 !text-sm" onClick={() => setWaJadwal(j)}><MessageCircle className="size-4" /> Pengingat WA</Tombol>
                      <Tombol varian="ghost" className="!min-h-10 !text-sm" onClick={() => { setForm({ id: j.id, judul: j.judul, jenis: j.jenis, tanggal: j.tanggal, jam_mulai: j.jam_mulai.slice(0, 5), jam_selesai: j.jam_selesai.slice(0, 5), lokasi: j.lokasi, keterangan: j.keterangan ?? "" }); setG({}); window.scrollTo({ top: 0, behavior: "smooth" }); }}><Pencil className="size-4" /> Ubah</Tombol>
                      <Tombol varian="danger" className="!min-h-10 !text-sm" onClick={() => setBatal(j)}><XCircle className="size-4" /> Batalkan</Tombol>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Kartu>

        <Kartu className="p-5">
          <JudulKartu>Riwayat</JudulKartu>
          {riwayat.length === 0 ? <Kosong judul="Belum ada riwayat" /> : (
            <div className="space-y-4">
              {riwayat.map((j) => (
                <div key={j.id} className="pb-4 border-b border-line last:border-0">
                  <KartuJadwal j={j} aksi={j.dibatalkan && <Tombol varian="ghost" className="!min-h-9 !text-sm" onClick={() => setWaJadwal(j)}><MessageCircle className="size-4" /> Info pembatalan</Tombol>} />
                </div>
              ))}
            </div>
          )}
        </Kartu>
      </div>

      {waJadwal && (
        <div className="fixed inset-0 z-50 grid place-items-end md:place-items-center">
          <div className="absolute inset-0 bg-primary-dark/35" onClick={() => setWaJadwal(null)} />
          <div className="relative bg-white w-full md:w-[640px] max-h-[88dvh] overflow-y-auto rounded-t-3xl md:rounded-3xl p-5 md:p-6">
            <h2 className="text-lg font-bold text-primary-dark">Pengingat WhatsApp</h2>
            <p className="text-sm text-muted mb-3">{waJadwal.judul} · {tglPanjang(waJadwal.tanggal)}. Tombol membuka WhatsApp dengan pesan siap kirim; tekan kirim di WhatsApp. Pengingat yang sudah tercatat tidak bisa dikirim ganda.</p>
            {penerima.length === 0 && <Pesan nada="abu">Belum ada orang tua aktif yang menyetujui pengingat WhatsApp.</Pesan>}
            <ul className="divide-y divide-line">
              {penerima.map((o) => (
                <li key={o.id} className="py-3 flex flex-col sm:flex-row sm:items-center gap-2 justify-between">
                  <div><div className="font-semibold">{o.nama}</div><div className="text-sm text-muted">{o.no_wa}</div></div>
                  <div className="flex gap-2">
                    {(waJadwal.dibatalkan ? ["pembatalan"] : ["H-3", "H-1"]).map((jenis) => {
                      const sudah = terkirim.find((t) => t.jadwal_id === waJadwal.id && t.orang_tua_id === o.id && t.jenis === jenis && t.tanggal_jadwal === waJadwal.tanggal);
                      return sudah ? (
                        <Lencana key={jenis} nada="hijau">{jenis} terkirim</Lencana>
                      ) : (
                        <Tombol key={jenis} varian="secondary" className="!min-h-10 !text-sm" onClick={() => kirim(waJadwal, o, jenis)}>Kirim {jenis}</Tombol>
                      );
                    })}
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex justify-end"><Tombol varian="secondary" onClick={() => setWaJadwal(null)}>Tutup</Tombol></div>
          </div>
        </div>
      )}

      <Konfirmasi buka={!!batal} onBatal={() => setBatal(null)} onYa={batalkan} proses={proses} varian="danger" labelYa="Ya, Batalkan Jadwal"
        judul="Batalkan jadwal ini?" isi={<>Jadwal <strong>{batal?.judul}</strong> pada {batal && tglPanjang(batal.tanggal)} akan ditandai dibatalkan dan orang tua mendapat notifikasi. Anda bisa mengirim info pembatalan via WhatsApp dari riwayat.</>} />
    </>
  );
}
