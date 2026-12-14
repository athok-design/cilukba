"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertTriangle, ArrowLeft, Check, ClipboardEdit, Megaphone, Ruler, Scale, Syringe, ListChecks } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { angka, tgl, umurBulan, umurTeks } from "@/lib/format";
import type { Anak, Kunjungan, Layanan } from "@/lib/types";
import { BarisInfo, Bidang, Kartu, LencanaNT, Pesan, StatusLencana, Tombol } from "@/components/ui";
import Konfirmasi from "@/components/konfirmasi";
import BuatRujukan from "@/components/buat-rujukan";
import type { UkuranNormal } from "@/app/bidan/ukuran-normal/kelola-ukuran";

const LANGKAH = [
  { no: 1, nama: "Pendaftaran", ikon: ClipboardEdit },
  { no: 2, nama: "Penimbangan", ikon: Scale },
  { no: 3, nama: "Pencatatan", ikon: Ruler },
  { no: 4, nama: "Penyuluhan", ikon: Megaphone },
  { no: 5, nama: "Pelayanan", ikon: Syringe },
  { no: 6, nama: "Ringkasan", ikon: ListChecks },
];

type Luar = { label: string; nilai: string; normal: string; arah: "kurang" | "lebih" };

/** Bandingkan hasil ukur dengan kisaran normal yang ditetapkan Bidan (per jenis kelamin dan umur). */
function cekNormal(r: UkuranNormal | undefined, bb: string, tb: string, lk: string): Luar[] {
  if (!r) return [];
  const out: Luar[] = [];
  const cek = (label: string, v: string, mn: number | null, mx: number | null, sat: string) => {
    if (!v) return;
    const x = Number(v);
    if (mn != null && x < Number(mn)) out.push({ label, nilai: `${x} ${sat}`, normal: `${mn ?? "…"}–${mx ?? "…"} ${sat}`, arah: "kurang" });
    else if (mx != null && x > Number(mx)) out.push({ label, nilai: `${x} ${sat}`, normal: `${mn ?? "…"}–${mx ?? "…"} ${sat}`, arah: "lebih" });
  };
  cek("Berat badan", bb, r.bb_min_kg, r.bb_max_kg, "kg");
  cek("Panjang/tinggi badan", tb, r.tb_min_cm, r.tb_max_cm, "cm");
  cek("Lingkar kepala", lk, r.lk_min_cm, r.lk_max_cm, "cm");
  return out;
}

export default function FormKunjungan({ kunjungan, anak, sebelum, layanan, topik, mejaAwal, ukuranNormal = [] }: {
  kunjungan: Kunjungan; anak: Anak; sebelum: Kunjungan | null; layanan: Layanan[]; topik: string[]; mejaAwal?: number; ukuranNormal?: UkuranNormal[];
}) {
  const router = useRouter();
  const selesai = kunjungan.status === "selesai";
  const [koreksi, setKoreksi] = useState(false);
  const [meja, setMeja] = useState(mejaAwal ?? (selesai ? 6 : kunjungan.berat_kg == null ? 2 : kunjungan.tinggi_cm == null ? 3 : 4));
  const bln = umurBulan(anak.tanggal_lahir, kunjungan.tanggal);
  const [f, setF] = useState({
    hadir: kunjungan.hadir,
    berat_kg: kunjungan.berat_kg?.toString() ?? "",
    tinggi_cm: kunjungan.tinggi_cm?.toString() ?? "",
    cara_ukur: kunjungan.cara_ukur ?? (bln < 24 ? "telentang" : "berdiri"),
    lingkar_kepala_cm: kunjungan.lingkar_kepala_cm?.toString() ?? "",
    penyuluhan: kunjungan.penyuluhan ?? "",
  });
  const [dicatat, setDicatat] = useState<Set<string>>(new Set(layanan.filter((l) => l.status === "dicatat").map((l) => l.id)));
  const [g, setG] = useState<Record<string, string>>({});
  const [info, setInfo] = useState<string | null>(null);
  const [proses, setProses] = useState(false);
  const [dialog, setDialog] = useState(false);
  const [anjuran, setAnjuran] = useState<Luar[] | null>(null);
  const [sudahDianjurkan, setSudahDianjurkan] = useState<string>("");
  const [rujukDariAnjuran, setRujukDariAnjuran] = useState(false);
  const acuan = ukuranNormal.find((r) => r.jenis_kelamin === anak.jenis_kelamin && bln >= r.umur_min_bulan && bln <= r.umur_max_bulan);
  const bisaUbah = !selesai || koreksi;
  const set = (k: keyof typeof f, v: string | boolean) => setF((x) => ({ ...x, [k]: v }));

  function validasi(sampai: number) {
    const e: Record<string, string> = {};
    const bb = Number(f.berat_kg), tb = Number(f.tinggi_cm), lk = Number(f.lingkar_kepala_cm);
    if (sampai >= 2 || sampai === 6) {
      if (!f.berat_kg) e.berat_kg = "Berat badan wajib diisi di meja penimbangan.";
      else if (bb < 1 || bb > 40) e.berat_kg = "Berat harus antara 1 dan 40 kg. Periksa kembali.";
    }
    if (f.tinggi_cm && (tb < 40 || tb > 130)) e.tinggi_cm = "Panjang/tinggi harus antara 40 dan 130 cm.";
    if (sebelum?.tinggi_cm && f.tinggi_cm && tb < Number(sebelum.tinggi_cm) - 1.5) e.tinggi_cm = `Lebih pendek dari bulan lalu (${sebelum.tinggi_cm} cm). Ukur ulang.`;
    if (f.lingkar_kepala_cm && (lk < 25 || lk > 60)) e.lingkar_kepala_cm = "Lingkar kepala harus antara 25 dan 60 cm.";
    setG(e);
    return Object.keys(e).length === 0;
  }

  const selisih = sebelum?.berat_kg != null && f.berat_kg ? Number(f.berat_kg) - Number(sebelum.berat_kg) : null;
  const peringatanBB = selisih != null && (selisih > 1.5 || selisih < -1) ? `Selisih ${selisih > 0 ? "+" : ""}${selisih.toFixed(2)} kg dari bulan lalu cukup besar. Pastikan timbangan dan angka sudah benar.` : null;

  async function simpan(lanjut?: number) {
    if (!validasi(meja === 2 || meja === 6 ? 2 : 0)) return false;
    setProses(true);
    const s = createClient();
    const { error } = await s.from("kunjungan").update({
      hadir: f.hadir,
      berat_kg: f.berat_kg ? Number(f.berat_kg) : null,
      tinggi_cm: f.tinggi_cm ? Number(f.tinggi_cm) : null,
      cara_ukur: f.tinggi_cm ? f.cara_ukur : null,
      lingkar_kepala_cm: f.lingkar_kepala_cm ? Number(f.lingkar_kepala_cm) : null,
      penyuluhan: f.penyuluhan || null,
    }).eq("id", kunjungan.id);
    if (!error) {
      for (const l of layanan) {
        const mau = dicatat.has(l.id);
        if (mau && l.status !== "dicatat") await s.from("layanan").update({ status: "dicatat", kunjungan_id: kunjungan.id }).eq("id", l.id);
      }
    }
    setProses(false);
    if (error) { setG({ umum: error.message }); return false; }
    setInfo(selesai ? "Koreksi tersimpan. Data akan diverifikasi ulang oleh Bidan." : "Draf tersimpan.");
    if (lanjut) setMeja(lanjut);
    if (meja === 2 || meja === 3) {
      // Meja 2 hanya memeriksa berat; Meja 3 memeriksa semua ukuran yang sudah diisi.
      const luar = cekNormal(acuan, f.berat_kg, meja === 3 ? f.tinggi_cm : "", meja === 3 ? f.lingkar_kepala_cm : "");
      const kunci = luar.map((l) => l.label + l.nilai).join("|");
      if (luar.length && kunci !== sudahDianjurkan) { setSudahDianjurkan(kunci); setAnjuran(luar); }
    }
    router.refresh();
    return true;
  }

  async function selesaikan() {
    if (!validasi(6)) { setDialog(false); return; }
    setProses(true);
    const ok = await simpan();
    if (!ok) { setProses(false); setDialog(false); return; }
    const { error } = await createClient().from("kunjungan").update({ status: "selesai" }).eq("id", kunjungan.id);
    setProses(false); setDialog(false);
    if (error) { setG({ umum: error.message }); return; }
    router.refresh();
    setMeja(6);
    setInfo("Kunjungan selesai dan tersimpan di riwayat.");
  }

  async function hapusDraf() {
    if (!confirm("Hapus draf kunjungan ini? Tindakan ini tidak dapat dibatalkan.")) return;
    await createClient().from("kunjungan").delete().eq("id", kunjungan.id);
    router.replace("/kader/kunjungan");
    router.refresh();
  }

  const alasanAnjuran = anjuran?.map((l) => `${l.label} ${l.nilai} (${l.arah === "kurang" ? "di bawah" : "di atas"} kisaran normal ${l.normal})`).join("; ");
  const layananBelum = layanan.filter((l) => l.status === "dikonfirmasi");
  const bulanVitA = ["02", "08"].includes(kunjungan.tanggal.slice(5, 7));

  return (
    <>
      <Link href="/kader/kunjungan" className="inline-flex items-center gap-1.5 text-sm text-muted mb-3"><ArrowLeft className="size-4" /> Riwayat kunjungan</Link>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 mb-5">
        <div>
          <h1 className="text-2xl md:text-[28px] font-bold text-primary-dark">{anak.nama}</h1>
          <p className="text-muted">{umurTeks(anak.tanggal_lahir, kunjungan.tanggal)} · {anak.jenis_kelamin === "L" ? "Laki-laki" : "Perempuan"} · Kunjungan {tgl(kunjungan.tanggal)}</p>
        </div>
        <div className="flex gap-2 items-center"><StatusLencana status={kunjungan.status} />{selesai && <StatusLencana status={kunjungan.verifikasi} />}</div>
      </div>

      {/* Stepper */}
      <div className="kartu p-2 mb-5 overflow-x-auto">
        <ol className="flex min-w-max">
          {LANGKAH.map((l) => (
            <li key={l.no} className="flex-1">
              <button onClick={() => setMeja(l.no)} className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold ${meja === l.no ? "bg-primary text-white" : "text-primary-dark hover:bg-primary-soft"}`} aria-current={meja === l.no ? "step" : undefined}>
                <l.ikon className="size-4" /> {l.no < 6 ? `Meja ${l.no} · ` : ""}{l.nama}
              </button>
            </li>
          ))}
        </ol>
      </div>

      {info && <div className="mb-4"><Pesan nada="hijau">{info}</Pesan></div>}
      {g.umum && <div className="mb-4"><Pesan nada="merah">{g.umum}</Pesan></div>}
      {selesai && !koreksi && meja !== 6 && <div className="mb-4"><Pesan nada="biru">Kunjungan sudah selesai. Tekan &quot;Koreksi Data&quot; di Ringkasan untuk mengubah.</Pesan></div>}

      <Kartu className="p-5 md:p-6">
        {meja === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-primary-dark">Meja 1 · Pendaftaran</h2>
            <p className="text-sm text-muted">Orang tua menunjukkan Buku KIA. Pastikan identitas anak cocok.</p>
            <BarisInfo label="Nama" nilai={anak.nama} />
            <BarisInfo label="Tanggal lahir" nilai={tgl(anak.tanggal_lahir)} />
            <BarisInfo label="Nama ibu" nilai={anak.nama_ibu ?? "-"} />
            <label className="flex items-center gap-3 rounded-xl border border-line p-4 cursor-pointer">
              <input type="checkbox" className="size-5 accent-[#4C91D4]" checked={f.hadir} disabled={!bisaUbah} onChange={(e) => set("hadir", e.target.checked)} />
              <span className="font-semibold">Anak hadir di Posyandu hari ini</span>
            </label>
          </div>
        )}

        {meja === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-primary-dark">Meja 2 · Penimbangan</h2>
            <Bidang label="Berat badan" satuan="kg" htmlFor="bb" galat={g.berat_kg} bantuan="Gunakan titik atau koma desimal, contoh 12.4">
              <input id="bb" name="berat-badan-baru" type="number" step="0.01" inputMode="decimal" autoComplete="off" onWheel={(e) => e.currentTarget.blur()} className="input pr-12 text-lg font-semibold" disabled={!bisaUbah}
                value={f.berat_kg} onChange={(e) => set("berat_kg", e.target.value.replace(",", "."))} aria-invalid={!!g.berat_kg} autoFocus />
            </Bidang>
            {sebelum && <p className="text-sm text-muted">Bulan sebelumnya ({tgl(sebelum.tanggal)}): <strong>{angka(sebelum.berat_kg, "kg", 2)}</strong>{selisih != null && <> · selisih <strong>{selisih > 0 ? "+" : ""}{selisih.toFixed(2)} kg</strong></>}</p>}
            {peringatanBB && <Pesan nada="kuning">{peringatanBB}</Pesan>}
          </div>
        )}

        {meja === 3 && (
          <div key="meja-3" className="space-y-4">
            <h2 className="text-lg font-semibold text-primary-dark">Meja 3 · Pencatatan</h2>
            <p className="text-sm text-muted">Berat badan sudah dicatat di meja penimbangan: <strong>{angka(f.berat_kg ? Number(f.berat_kg) : null, "kg", 2)}</strong></p>
            <Bidang label="Cara ukur">
              <div className="flex gap-2">
                {[["telentang", "Panjang badan (telentang)"], ["berdiri", "Tinggi badan (berdiri)"]].map(([v, l]) => (
                  <label key={v} className={`flex-1 text-center min-h-11 grid place-items-center rounded-xl border text-sm font-semibold cursor-pointer px-2 ${f.cara_ukur === v ? "border-primary bg-primary-soft" : "border-line"}`}>
                    <input type="radio" className="sr-only" checked={f.cara_ukur === v} disabled={!bisaUbah} onChange={() => set("cara_ukur", v)} />{l}
                  </label>
                ))}
              </div>
            </Bidang>
            <p className="text-xs text-muted">Anjuran: telentang untuk anak di bawah 24 bulan, berdiri untuk 24 bulan ke atas. Umur saat ini {bln} bulan.</p>
            <Bidang label={f.cara_ukur === "telentang" ? "Panjang badan" : "Tinggi badan"} satuan="cm" htmlFor="tb" galat={g.tinggi_cm}>
              <input key={`tb-${kunjungan.id}`} id="tb" name="tinggi-badan-baru" type="number" step="0.1" inputMode="decimal" autoComplete="off" onWheel={(e) => e.currentTarget.blur()} placeholder="Ketik hasil ukur" className="input pr-12" disabled={!bisaUbah} value={f.tinggi_cm} onChange={(e) => set("tinggi_cm", e.target.value.replace(",", "."))} aria-invalid={!!g.tinggi_cm} />
            </Bidang>
            <Bidang label="Lingkar kepala" satuan="cm" htmlFor="lk" galat={g.lingkar_kepala_cm}>
              <input key={`lk-${kunjungan.id}`} id="lk" name="lingkar-kepala-baru" type="number" step="0.1" inputMode="decimal" autoComplete="off" onWheel={(e) => e.currentTarget.blur()} placeholder="Ketik hasil ukur" className="input pr-12" disabled={!bisaUbah} value={f.lingkar_kepala_cm} onChange={(e) => set("lingkar_kepala_cm", e.target.value.replace(",", "."))} aria-invalid={!!g.lingkar_kepala_cm} />
            </Bidang>
            {sebelum && <p className="text-sm text-muted">Bulan sebelumnya: PB/TB {angka(sebelum.tinggi_cm, "cm")} · LK {angka(sebelum.lingkar_kepala_cm, "cm")}</p>}
          </div>
        )}

        {meja === 4 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-primary-dark">Meja 4 · Penyuluhan Umum</h2>
            {topik.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {topik.map((t) => (
                  <button key={t} type="button" disabled={!bisaUbah} onClick={() => set("penyuluhan", f.penyuluhan ? `${f.penyuluhan}; ${t}` : t)} className="rounded-full bg-primary-soft text-primary-dark text-sm px-3 py-1.5 font-medium">+ {t}</button>
                ))}
              </div>
            )}
            <Bidang label="Materi edukasi yang disampaikan" htmlFor="peny" bantuan="Penyuluhan individual dicatat oleh Bidan.">
              <textarea id="peny" rows={4} className="input" disabled={!bisaUbah} value={f.penyuluhan} onChange={(e) => set("penyuluhan", e.target.value)} />
            </Bidang>
          </div>
        )}

        {meja === 5 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-primary-dark">Meja 5 · Pelayanan</h2>
            <p className="text-sm text-muted">Catat imunisasi atau vitamin A yang sudah dikonfirmasi Bidan.</p>
            {bulanVitA ? (
              <Pesan nada="biru">Bulan ini bulan vitamin A (Februari/Agustus). Meja 5 untuk vitamin A dan imunisasi sesuai umur.</Pesan>
            ) : (
              <Pesan nada="abu">Bulan ini bukan bulan vitamin A. Meja 5 hanya untuk imunisasi sesuai umur.</Pesan>
            )}
            {layanan.length === 0 ? (
              <Pesan nada="abu">Tidak ada layanan untuk anak ini bulan ini, lanjut ke Ringkasan.</Pesan>
            ) : (
              <ul className="space-y-2">
                {layanan.map((l) => {
                  const sudah = l.status === "dicatat";
                  return (
                    <li key={l.id}>
                      <label className={`flex items-center gap-3 rounded-xl border p-3.5 ${dicatat.has(l.id) ? "border-teal bg-teal-soft" : "border-line"}`}>
                        <input type="checkbox" className="size-5 accent-[#64B89B]" disabled={sudah || !bisaUbah} checked={dicatat.has(l.id)}
                          onChange={(e) => setDicatat((s) => { const n = new Set(s); if (e.target.checked) n.add(l.id); else n.delete(l.id); return n; })} />
                        <div className="flex-1">
                          <div className="font-semibold">{l.nama_layanan}</div>
                          <div className="text-sm text-muted">{l.jenis === "imunisasi" ? "Imunisasi" : "Vitamin A"} · dikonfirmasi {tgl(l.tanggal)}</div>
                        </div>
                        <StatusLencana status={sudah ? "dicatat" : "dikonfirmasi"} />
                      </label>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        {meja === 6 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-primary-dark">Ringkasan Kunjungan</h2>
            <div>
              <BarisInfo label="Kehadiran" nilai={f.hadir ? "Hadir" : "Belum hadir"} />
              <BarisInfo label="Berat badan" nilai={angka(f.berat_kg ? Number(f.berat_kg) : null, "kg", 2)} />
              <BarisInfo label={f.cara_ukur === "telentang" ? "Panjang badan" : "Tinggi badan"} nilai={angka(f.tinggi_cm ? Number(f.tinggi_cm) : null, "cm")} />
              <BarisInfo label="Lingkar kepala" nilai={angka(f.lingkar_kepala_cm ? Number(f.lingkar_kepala_cm) : null, "cm")} />
              <BarisInfo label="Penyuluhan" nilai={f.penyuluhan || "-"} />
              <BarisInfo label="Layanan dicatat" nilai={layanan.filter((l) => dicatat.has(l.id)).map((l) => l.nama_layanan).join(", ") || "-"} />
              {selesai && <BarisInfo label="Status berat badan" nilai={<LencanaNT s={kunjungan.status_bb} />} />}
              {selesai && kunjungan.catatan_bidan && <BarisInfo label="Catatan Bidan" nilai={kunjungan.catatan_bidan} />}
            </div>
            {g.berat_kg && <Pesan nada="merah">{g.berat_kg}</Pesan>}
            {!f.tinggi_cm && <Pesan nada="kuning">Panjang/tinggi badan belum diisi.</Pesan>}
            {layananBelum.length > 0 && layananBelum.some((l) => !dicatat.has(l.id)) && <Pesan nada="kuning">Ada layanan dikonfirmasi Bidan yang belum dicatat di Meja 5.</Pesan>}
            {selesai && kunjungan.status_bb === "T" && <Pesan nada="kuning">Berat badan tidak naik dibanding bulan lalu, anak ditandai perlu dipantau. Jika bulan lalu juga tidak naik, sistem otomatis membuat rujukan untuk Bidan.</Pesan>}
            <div className="pt-2 border-t border-line">
              <p className="text-sm text-muted mb-2">Perlu pemeriksaan Bidan? Kirim rujukan dari sini.</p>
              <BuatRujukan anakId={anak.id} nama={anak.nama} kunjunganId={kunjungan.id} />
            </div>
            {selesai && !koreksi && <Tombol varian="secondary" onClick={() => { setKoreksi(true); setMeja(2); }}>Koreksi Data</Tombol>}
          </div>
        )}

        {/* Navigasi bawah form */}
        {bisaUbah && (
          <div className="flex flex-col-reverse sm:flex-row gap-2 justify-between mt-6 pt-5 border-t border-line">
            <div className="flex gap-2">
              {meja > 1 && <Tombol varian="ghost" onClick={() => setMeja(meja - 1)}>Kembali</Tombol>}
              {!selesai && <Tombol varian="danger" onClick={hapusDraf}>Hapus Draf</Tombol>}
            </div>
            <div className="flex gap-2">
              <Tombol varian="secondary" onClick={() => simpan()} disabled={proses}>{selesai ? "Simpan Koreksi" : "Simpan Draf"}</Tombol>
              {meja < 6 ? (
                <Tombol onClick={() => simpan(meja + 1)} disabled={proses}>Simpan & Lanjut</Tombol>
              ) : !selesai ? (
                <Tombol onClick={() => validasi(6) && setDialog(true)} disabled={proses}><Check className="size-4" /> Selesaikan Kunjungan</Tombol>
              ) : null}
            </div>
          </div>
        )}
      </Kartu>

      {anjuran && !rujukDariAnjuran && (
        <div className="fixed inset-0 z-50 grid place-items-end md:place-items-center" role="alertdialog" aria-labelledby="judul-anjuran">
          <div className="absolute inset-0 bg-primary-dark/35" />
          <div className="relative bg-white w-full md:w-[480px] rounded-t-3xl md:rounded-3xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="size-11 rounded-full bg-warning-soft grid place-items-center shrink-0"><AlertTriangle className="size-5 text-[#a26b0f]" /></div>
              <h2 id="judul-anjuran" className="text-lg font-bold text-primary-dark">Anjuran: rujuk ke Bidan</h2>
            </div>
            <p className="text-[15px]">Hasil ukur {anak.nama} di luar kisaran normal yang ditetapkan Bidan untuk {anak.jenis_kelamin === "L" ? "laki-laki" : "perempuan"} umur {acuan?.umur_min_bulan}–{acuan?.umur_max_bulan} bulan:</p>
            <ul className="space-y-2">
              {anjuran.map((l) => (
                <li key={l.label} className="rounded-xl bg-warning-soft px-4 py-2.5 text-sm">
                  <strong>{l.label}: {l.nilai}</strong> · {l.arah === "kurang" ? "di bawah" : "di atas"} normal ({l.normal})
                </li>
              ))}
            </ul>
            <p className="text-xs text-muted">Ini anjuran, bukan diagnosis. Periksa ulang angka timbangan/ukur. Jika sudah benar, sebaiknya anak diperiksa Bidan.</p>
            <div className="flex flex-col-reverse sm:flex-row gap-2 sm:justify-end">
              <Tombol varian="secondary" onClick={() => setAnjuran(null)}>Lanjutkan tanpa rujukan</Tombol>
              <Tombol onClick={() => setRujukDariAnjuran(true)}>Buat Rujukan ke Bidan</Tombol>
            </div>
          </div>
        </div>
      )}
      {rujukDariAnjuran && (
        <BuatRujukan tanpaTombol anakId={anak.id} nama={anak.nama} kunjunganId={kunjungan.id} bukaPaksa alasanAwal={alasanAnjuran}
          onTerkirim={() => setInfo("Rujukan terkirim ke Bidan dan masuk ke Daftar Rujukan.")}
          onTutup={() => { setRujukDariAnjuran(false); setAnjuran(null); }} />
      )}

      <Konfirmasi buka={dialog} onBatal={() => setDialog(false)} onYa={selesaikan} proses={proses} labelYa="Ya, Simpan Kunjungan"
        judul="Selesaikan kunjungan?"
        isi={<>Data {anak.nama} akan disimpan sebagai kunjungan selesai dan dikirim ke Bidan untuk diverifikasi. Pastikan berat <strong>{f.berat_kg} kg</strong> sudah benar.</>} />
    </>
  );
}
