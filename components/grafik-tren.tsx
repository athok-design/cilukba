"use client";

import { useState } from "react";

type Titik = { label: string; nilai: number | null };

/** Grafik garis tren rata-rata pertumbuhan balita per bulan (BB atau TB) */
export default function GrafikTren({ bb, tb }: { bb: Titik[]; tb: Titik[] }) {
  const [jenis, setJenis] = useState<"bb" | "tb">("bb");
  const data = jenis === "bb" ? bb : tb;
  const satuan = jenis === "bb" ? "kg" : "cm";
  const ada = data.filter((d) => d.nilai != null) as { label: string; nilai: number }[];

  const W = 560, H = 210, P = { l: 52, r: 18, t: 14, b: 30 };
  const nilai = ada.map((d) => d.nilai);
  const langkah = jenis === "bb" ? 2 : 10;
  const min = nilai.length ? Math.floor((Math.min(...nilai) - langkah / 2) / langkah) * langkah : 0;
  const max = nilai.length ? Math.ceil((Math.max(...nilai) + langkah / 2) / langkah) * langkah : langkah * 4;
  const ticks: number[] = [];
  for (let v = min; v <= max; v += langkah) ticks.push(v);
  const sx = (i: number) => P.l + (i * (W - P.l - P.r)) / Math.max(1, data.length - 1);
  const sy = (v: number) => H - P.b - ((v - min) / (max - min || 1)) * (H - P.t - P.b);
  const pts = data.map((d, i) => (d.nilai == null ? null : ([sx(i), sy(d.nilai)] as const))).filter(Boolean) as (readonly [number, number])[];
  const garis = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join("");
  const area = pts.length > 1 ? `${garis}L${pts.at(-1)![0]},${H - P.b}L${pts[0][0]},${H - P.b}Z` : "";

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-2">
        <h2 className="text-[17px] md:text-lg font-extrabold text-primary-dark">Tren Pertumbuhan Balita</h2>
        <select
          value={jenis}
          onChange={(e) => setJenis(e.target.value as "bb" | "tb")}
          className="rounded-full border border-line bg-white px-4 py-1.5 text-sm font-bold text-primary-dark shadow-[0_4px_12px_-8px_rgba(29,58,102,0.5)]"
          aria-label="Pilih indikator"
        >
          <option value="bb">Berat Badan</option>
          <option value="tb">Tinggi Badan</option>
        </select>
      </div>
      {ada.length === 0 ? (
        <div className="h-44 grid place-items-center text-sm text-muted">Belum ada data pengukuran 6 bulan terakhir.</div>
      ) : (
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={`Rata-rata ${jenis === "bb" ? "berat" : "tinggi"} badan balita per bulan`}>
          <defs>
            <linearGradient id="tren-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5DA2EE" stopOpacity=".22" />
              <stop offset="100%" stopColor="#5DA2EE" stopOpacity="0" />
            </linearGradient>
          </defs>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={P.l} x2={W - P.r} y1={sy(t)} y2={sy(t)} stroke="#E3ECF8" strokeDasharray="4 5" />
              <text x={P.l - 10} y={sy(t) + 4} textAnchor="end" fontSize="12" fontWeight="600" fill="#6B7F99">{t} {satuan}</text>
            </g>
          ))}
          {area && <path d={area} fill="url(#tren-area)" />}
          <path d={garis} fill="none" stroke="#3B86DC" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
          {data.map((d, i) => (
            <g key={d.label}>
              {d.nilai != null && (
                <circle cx={sx(i)} cy={sy(d.nilai)} r="5.5" fill="#3B86DC" stroke="#fff" strokeWidth="2.5">
                  <title>{`${d.label}: ${d.nilai.toFixed(1)} ${satuan}`}</title>
                </circle>
              )}
              <text x={sx(i)} y={H - 8} textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#1D3A66">{d.label}</text>
            </g>
          ))}
        </svg>
      )}
      <p className="text-xs text-muted mt-1">Rata-rata hasil ukur balita yang hadir tiap bulan.</p>
    </div>
  );
}
