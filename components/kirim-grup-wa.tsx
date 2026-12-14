"use client";

import { useState } from "react";
import { Copy, ExternalLink, MessageCircle, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { jam } from "@/lib/jadwal";
import { parseTanggal, tglPanjang, waktu } from "@/lib/format";
import { tautanWaGrup, type GrupWa, type LogPengingat } from "@/lib/wa";
import type { Jadwal } from "@/lib/types";
import { Bidang, Lencana, Pesan, Tombol } from "@/components/ui";

/** Jenis pengingat yang tepat untuk hari ini (H-3, H-1, atau pembatalan). */
export function jenisPengingat(j: Jadwal, hariIni: string): "H-3" | "H-1" | "pembatalan" | null {
  if (j.dibatalkan) return "pembatalan";
  const d = Math.round((parseTanggal(j.tanggal).getTime() - parseTanggal(hariIni).getTime()) / 86400000);
  if (d >= 2 && d <= 3) return "H-3";
  if (d >= 0 && d <= 1) return "H-1";
  return null;
}

export function pesanGrup(j: Jadwal, jenis: string): string {
  const salam = "Assalamu'alaikum Bapak/Ibu orang tua balita.";
  if (jenis === "pembatalan")
    return `${salam}\n\nKegiatan *${j.judul}* pada ${tglPanjang(j.tanggal)} *DIBATALKAN*. Jadwal pengganti akan diinfokan di grup ini dan di aplikasi Cilukba.\n\nTerima kasih.`;
  const vitA = j.jenis === "vitamin_a"
    ? "\nAkan diberikan kapsul Vitamin A gratis: kapsul biru untuk bayi 6–11 bulan dan kapsul merah untuk anak 12–59 bulan."
    : "";
  return `${salam}\n\nPengingat ${jenis}: *${j.judul}*\n📅 ${tglPanjang(j.tanggal)}\n🕗 ${jam(j.jam_mulai)}–${jam(j.jam_selesai)} WIB\n📍 ${j.lokasi}${vitA}\n\nMohon membawa Buku KIA.${j.keterangan ? ` ${j.keterangan}.` : ""} Jadwal lengkap ada di aplikasi Cilukba.\n\nTerima kasih.`;
}

/** Jendela kirim pengingat ke grup WhatsApp orang tua (grup adalah acuan penerima). */
export default function KirimGrupWa({ jadwal, grup, log, hariIni, onTutup, onTercatat, bisaAturGrup }: {
  jadwal: Jadwal; grup: GrupWa | null; log: LogPengingat[]; hariIni: string;
  onTutup: () => void; onTercatat: (l: LogPengingat) => void; bisaAturGrup?: boolean;
}) {
  const pilihan = jadwal.dibatalkan ? ["pembatalan"] : ["H-3", "H-1"];
  const [jenis, setJenis] = useState<string>(jenisPengingat(jadwal, hariIni) ?? pilihan[0]);
  const [teks, setTeks] = useState(pesanGrup(jadwal, jenis));
  const [info, setInfo] = useState<string | null>(null);
  const [galat, setGalat] = useState<string | null>(null);
  const adaGrup = !!grup?.wa_grup_link;
  const sudah = (je: string) => log.find((l) => l.jadwal_id === jadwal.id && l.jenis === je && l.tanggal_jadwal === jadwal.tanggal);

  function gantiJenis(je: string) { setJenis(je); setTeks(pesanGrup(jadwal, je)); setInfo(null); }

  async function catat() {
    if (sudah(jenis)) return;
    const baris = { jadwal_id: jadwal.id, jenis, tanggal_jadwal: jadwal.tanggal };
    const { error } = await createClient().from("pengingat_wa").insert(baris);
    if (!error || error.code === "23505") onTercatat({ ...baris, dikirim_at: new Date().toISOString() });
    else setGalat(error.message);
  }

  async function kirim() {
    window.open(tautanWaGrup(teks), "_blank", "noopener");
    await catat();
    setInfo(`WhatsApp terbuka dengan pesan siap kirim. Pilih grup "${grup?.wa_grup_nama || "orang tua"}", lalu tekan kirim.`);
  }

  async function salinBukaGrup() {
    try { await navigator.clipboard.writeText(teks); } catch { setGalat("Pesan gagal disalin. Salin manual dari kotak pesan."); return; }
    if (grup?.wa_grup_link) window.open(grup.wa_grup_link, "_blank", "noopener");
    await catat();
    setInfo("Pesan sudah disalin. Di grup WhatsApp, tempel (paste) pesan lalu tekan kirim.");
  }

  const tercatat = sudah(jenis);
  return (
    <div className="fixed inset-0 z-50 grid place-items-end md:place-items-center">
      <div className="absolute inset-0 bg-primary-dark/35" onClick={onTutup} />
      <div className="relative bg-white w-full md:w-[600px] max-h-[90dvh] overflow-y-auto rounded-t-3xl md:rounded-3xl p-5 md:p-6 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-primary-dark flex items-center gap-2"><MessageCircle className="size-5" /> Kirim ke Grup WhatsApp</h2>
          <p className="text-sm text-muted">{jadwal.judul} · {tglPanjang(jadwal.tanggal)}</p>
        </div>

        <div className="rounded-2xl border border-line p-3.5 flex items-center gap-3">
          <Users className="size-5 text-primary shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="text-xs text-muted">Grup acuan penerima</div>
            <div className="font-semibold truncate">{grup?.wa_grup_nama || "Belum diatur"}</div>
          </div>
          {adaGrup && <a href={grup!.wa_grup_link!} target="_blank" rel="noopener" className="text-sm font-semibold text-primary inline-flex items-center gap-1">Buka grup <ExternalLink className="size-3.5" /></a>}
        </div>
        {!adaGrup && <Pesan nada="kuning">{bisaAturGrup ? "Link grup belum diisi. Isi di kartu \"Grup WhatsApp Orang Tua\" agar tombol buka grup berfungsi. Tombol kirim tetap bisa dipakai." : "Link grup belum diisi Kader. Tombol kirim tetap bisa dipakai; pilih grup orang tua di WhatsApp."}</Pesan>}

        <div className="flex flex-wrap gap-2">
          {pilihan.map((je) => (
            <button key={je} type="button" onClick={() => gantiJenis(je)}
              className={`rounded-full px-4 py-2 text-sm font-bold border ${jenis === je ? "bg-primary text-white border-primary" : "border-line text-primary-dark"}`}>
              {je === "pembatalan" ? "Info pembatalan" : `Pengingat ${je}`}{sudah(je) && " ✓"}
            </button>
          ))}
        </div>

        <Bidang label="Pesan" htmlFor="pesan-grup" bantuan="Pesan bisa diubah sebelum dikirim.">
          <textarea id="pesan-grup" rows={9} className="input text-sm" value={teks} onChange={(e) => setTeks(e.target.value)} />
        </Bidang>

        {tercatat && <Lencana nada="hijau">{jenis} sudah dikirim ke grup · {waktu(tercatat.dikirim_at)}</Lencana>}
        {tercatat && <p className="text-xs text-muted">Pengingat ini sudah tercatat. Kirim ulang hanya jika pesan sebelumnya gagal terkirim.</p>}
        {info && <Pesan nada="hijau">{info}</Pesan>}
        {galat && <Pesan nada="merah">{galat}</Pesan>}

        <div className="flex flex-col sm:flex-row gap-2 sm:justify-end pt-1">
          <Tombol varian="ghost" onClick={onTutup}>Tutup</Tombol>
          <Tombol varian="secondary" onClick={salinBukaGrup}><Copy className="size-4" /> Salin pesan{adaGrup ? " & buka grup" : ""}</Tombol>
          <Tombol onClick={kirim}><MessageCircle className="size-4" /> {tercatat ? "Kirim ulang" : "Kirim ke Grup WA"}</Tombol>
        </div>
      </div>
    </div>
  );
}
