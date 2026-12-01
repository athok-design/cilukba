"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { garisReferensi, INDIKATOR, tinggiTerkoreksi, type Indikator } from "@/lib/antropometri";
import { tgl, umurBulan } from "@/lib/format";

const NAMA_TAB: Record<Indikator, string> = { bbu: "Berat Badan", pbu: "Tinggi Badan", lku: "Lingkar Kepala", bbpb: "BB/TB" };
const BLN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

type Ukur = { tanggal: string; berat_kg: number | null; tinggi_cm: number | null; cara_ukur: string | null; lingkar_kepala_cm: number | null; verifikasi?: string };

export default function GrafikPertumbuhan({
  jk, tanggalLahir, data, ringkas = false,
}: { jk: "L" | "P"; tanggalLahir: string; data: Ukur[]; ringkas?: boolean }) {
  const [ind, setInd] = useState<Indikator>("bbu");
  const [ref, setRef] = useState<{ x: number; sd: number[] }[]>([]);
  const [rentang, setRentang] = useState<"6" | "12" | "semua">("semua");

  const titik = useMemo(() => {
    const urut = [...data].sort((a, b) => a.tanggal.localeCompare(b.tanggal));
    const terakhir = urut.at(-1)?.tanggal;
    const batas = rentang === "semua" || !terakhir ? null : umurBulan(tanggalLahir, terakhir) - Number(rentang);
    return urut
      .map((d) => {
        const bln = umurBulan(tanggalLahir, d.tanggal);
        const tinggi = d.tinggi_cm != null ? tinggiTerkoreksi(Number(d.tinggi_cm), d.cara_ukur, bln) : null;
        let x: number | null = bln, y: number | null = null;
        if (ind === "bbu") y = d.berat_kg;
        if (ind === "pbu") y = tinggi;
        if (ind === "lku") y = d.lingkar_kepala_cm;
        if (ind === "bbpb") { x = tinggi; y = d.berat_kg; }
        return { x: x == null ? null : Number(x), y: y == null ? null : Number(y), d, bln };
      })
      .filter((t) => t.x != null && t.y != null && (batas == null || t.bln >= batas)) as { x: number; y: number; d: Ukur; bln: number }[];
  }, [data, ind, rentang, tanggalLahir]);

  useEffect(() => {
    if (ind === "bbpb" || titik.length === 0) { setRef([]); return; }
    const minB = Math.max(0, Math.floor(Math.min(...titik.map((t) => t.x))) - 1);
    const maxB = Math.min(60, Math.ceil(Math.max(...titik.map((t) => t.x))) + 1);
    garisReferensi(createClient(), jk, ind, minB, maxB).then(setRef);
  }, [ind, jk, titik]);

  const W = 440, H = ringkas ? 240 : 280, P = { l: 58, r: 16, t: 64, b: 34 };
  const semuaY = [...titik.map((t) => t.y), ...ref.flatMap((r) => [r.sd[0], r.sd[4]])];
  const semuaX = [...titik.map((t) => t.x), ...ref.map((r) => r.x)];
  const minX = semuaX.length ? Math.min(...semuaX) : 0, maxX = semuaX.length ? Math.max(...semuaX) : 1;
  let minY = semuaY.length ? Math.min(...semuaY) : 0, maxY = semuaY.length ? Math.max(...semuaY) : 1;
  const pad = (maxY - minY) * 0.12 || 1; minY = Math.max(0, minY - pad); maxY += pad;
  const sx = (x: number) => P.l + ((x - minX) / (maxX - minX || 1)) * (W - P.l - P.r);
  const sy = (y: number) => H - P.b - ((y - minY) / (maxY - minY || 1)) * (H - P.t - P.b);
  const garis = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${sx(x).toFixed(1)},${sy(y).toFixed(1)}`).join("");
  const ticksY = Array.from({ length: 5 }, (_, i) => minY + ((maxY - minY) * i) / 4);
  const satuan = INDIKATOR[ind].satuan;

  const pita = (a: number, b: number) =>
    ref.length > 1 ? `${garis(ref.map((r) => [r.x, r.sd[a]]))}L${ref.slice().reverse().map((r) => `${sx(r.x).toFixed(1)},${sy(r.sd[b]).toFixed(1)}`).join("L")}Z` : "";

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <div className="flex gap-1 rounded-full bg-[#eef5fe] p-1 max-w-full overflow-x-auto [scrollbar-width:none]" role="tablist" aria-label="Pilih indikator">
          {(["bbu", "pbu", "lku", "bbpb"] as Indikator[]).map((k) => (
            <button key={k} role="tab" aria-selected={ind === k} onClick={() => setInd(k)} title={INDIKATOR[k].pendek}
              className={`shrink-0 whitespace-nowrap rounded-full px-3 sm:px-3.5 py-1.5 text-[12.5px] sm:text-[13px] font-bold transition ${ind === k ? "tombol-gradasi text-white" : "text-primary-dark/80 hover:bg-white"}`}>
              {NAMA_TAB[k]}
            </button>
          ))}
        </div>
        {!ringkas && (
          <select value={rentang} onChange={(e) => setRentang(e.target.value as typeof rentang)} className="hidden sm:block input !w-auto !py-1.5 !rounded-full ml-auto text-sm font-semibold" aria-label="Rentang waktu">
            <option value="6">6 bulan terakhir</option>
            <option value="12">12 bulan terakhir</option>
            <option value="semua">Semua</option>
          </select>
        )}
      </div>
      <p className="text-xs text-muted mb-1">{INDIKATOR[ind].label} · satuan {satuan} · sumbu X: {INDIKATOR[ind].sumbuX}</p>

      {titik.length === 0 ? (
        <div className="h-40 grid place-items-center text-muted text-sm bg-[#f3f8ff] rounded-2xl">Belum ada data pengukuran untuk indikator ini.</div>
      ) : (
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={`Grafik ${INDIKATOR[ind].label}`}>
          {ref.length > 1 && (
            <>
              <path d={pita(0, 1)} fill="#FBE9E9" />
              <path d={pita(1, 3)} fill="#E1F3EC" />
              <path d={pita(3, 4)} fill="#FDF3DC" />
              {[0, 1, 2, 3, 4].map((i) => (
                <path key={i} d={garis(ref.map((r) => [r.x, r.sd[i]]))} fill="none" stroke={i === 2 ? "#64B89B" : "#c9d6e6"} strokeWidth={i === 2 ? 1.5 : 1} strokeDasharray={i === 2 ? "" : "4 4"} />
              ))}
            </>
          )}
          {ticksY.map((t) => (
            <g key={t}>
              <line x1={P.l} x2={W - P.r} y1={sy(t)} y2={sy(t)} stroke="#E3ECF8" strokeDasharray="4 5" />
              <text x={P.l - 8} y={sy(t) + 4} textAnchor="end" fontSize="13" fontWeight="600" fill="#6B7F99">{t.toFixed(ind === "bbu" || ind === "bbpb" ? 1 : 0)} {satuan}</text>
            </g>
          ))}
          <path d={garis(titik.map((t) => [t.x, t.y]))} fill="none" stroke="#3B86DC" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
          {titik.map((t, i) => (
            <g key={i}>
              <circle cx={sx(t.x)} cy={sy(t.y)} r="6.5" fill="#3B86DC" stroke="#fff" strokeWidth="2.5" />
              <title>{`${tgl(t.d.tanggal)} · ${t.y.toFixed(1)} ${satuan}`}</title>
              {(titik.length <= 7 || i % Math.ceil(titik.length / 6) === 0 || i === titik.length - 1) && (
                <text x={sx(t.x)} y={H - P.b + 20} textAnchor="middle" fontSize="13" fontWeight="700" fill="#1D3A66">
                  {ind === "bbpb" ? t.x.toFixed(0) : BLN[Number(t.d.tanggal.slice(5, 7)) - 1]}
                </text>
              )}
            </g>
          ))}
          {(() => {
            const t = titik.at(-1)!;
            const bx = Math.min(Math.max(sx(t.x) - 50, P.l), W - P.r - 100);
            const by = Math.max(sy(t.y) - 58, 2);
            return (
              <g>
                <rect x={bx} y={by} width="100" height="48" rx="13" fill="#2F77CF" />
                <path d={`M${sx(t.x) - 6},${by + 48}L${sx(t.x)},${by + 55}L${sx(t.x) + 6},${by + 48}Z`} fill="#2F77CF" />
                <text x={bx + 50} y={by + 22} textAnchor="middle" fontSize="17" fontWeight="800" fill="#fff">{t.y.toFixed(1)} {satuan}</text>
                <text x={bx + 50} y={by + 39} textAnchor="middle" fontSize="12" fontWeight="600" fill="#DCEBFD">{BLN[Number(t.d.tanggal.slice(5, 7)) - 1]} {t.d.tanggal.slice(0, 4)}</text>
              </g>
            );
          })()}
        </svg>
      )}
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted mt-2">
        {ref.length > 1 ? (
          <>
            <span className="inline-flex items-center gap-1.5"><span className="size-3 rounded bg-teal-soft border border-teal/40" /> -2 s.d. +2 SD</span>
            <span className="inline-flex items-center gap-1.5"><span className="size-3 rounded bg-danger-soft" /> -3 s.d. -2 SD</span>
            <span className="inline-flex items-center gap-1.5"><span className="size-3 rounded bg-warning-soft" /> +2 s.d. +3 SD</span>
            <span>Garis hijau: median WHO</span>
          </>
        ) : ind !== "bbpb" ? (
          <span>Garis referensi WHO belum dimuat.</span>
        ) : (
          <span>Grafik BB/PB menampilkan berat terhadap panjang/tinggi.</span>
        )}
      </div>
      <p className="text-xs text-muted mt-2">Hasil otomatis perlu diverifikasi Bidan dan bukan diagnosis.</p>
    </div>
  );
}
