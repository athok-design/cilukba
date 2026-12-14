import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Varian = "primary" | "secondary" | "danger" | "ghost";
const gayaTombol: Record<Varian, string> = {
  primary: "tombol-gradasi text-white hover:brightness-105",
  secondary: "bg-white text-primary-dark border border-[#d6e6fb] hover:bg-primary-soft shadow-[0_4px_14px_-10px_rgba(29,58,102,0.5)]",
  danger: "bg-danger-soft text-[#c44f4f] hover:bg-[#fbd6d6]",
  ghost: "text-primary-dark hover:bg-primary-soft",
};
const dasarTombol =
  "inline-flex items-center justify-center gap-2 rounded-full px-5 min-h-11 text-[15px] font-bold transition disabled:opacity-60 disabled:cursor-not-allowed";

export function Tombol({ varian = "primary", className = "", ...p }: ComponentProps<"button"> & { varian?: Varian }) {
  return <button className={`${dasarTombol} ${gayaTombol[varian]} ${className}`} {...p} />;
}

export function TautanTombol({
  varian = "primary",
  className = "",
  ...p
}: ComponentProps<typeof Link> & { varian?: Varian }) {
  return <Link className={`${dasarTombol} ${gayaTombol[varian]} ${className}`} {...p} />;
}

export function Kartu({ className = "", children, ...p }: ComponentProps<"div">) {
  return (
    <div className={`kartu ${className}`} {...p}>
      {children}
    </div>
  );
}

export function JudulKartu({ children, aksi }: { children: ReactNode; aksi?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 mb-4">
      <h2 className="text-[17px] md:text-lg font-extrabold text-primary-dark">{children}</h2>
      {aksi}
    </div>
  );
}

export function JudulHalaman({ judul, sub, aksi }: { judul: string; sub?: string; aksi?: ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
      <div>
        <h1 className="text-[26px] md:text-[30px] font-extrabold text-primary-dark leading-tight tracking-tight">{judul}</h1>
        {sub && <p className="text-muted mt-1 text-[15px]">{sub}</p>}
      </div>
      {aksi && <div className="flex flex-wrap gap-2">{aksi}</div>}
    </div>
  );
}

type Nada = "biru" | "hijau" | "kuning" | "merah" | "abu";
const gayaLencana: Record<Nada, string> = {
  biru: "bg-primary-soft text-primary-dark",
  hijau: "bg-teal-soft text-[#2c8a5a]",
  kuning: "bg-warning-soft text-[#a26b0f]",
  merah: "bg-danger-soft text-[#c44f4f]",
  abu: "bg-[#eef2f7] text-muted",
};
export function Lencana({ nada = "biru", children }: { nada?: Nada; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold whitespace-nowrap ${gayaLencana[nada]}`}>
      {children}
    </span>
  );
}

const STATUS: Record<string, [string, Nada]> = {
  draf: ["Draf", "abu"],
  selesai: ["Selesai", "hijau"],
  menunggu: ["Menunggu verifikasi", "kuning"],
  terverifikasi: ["Terverifikasi", "hijau"],
  aktif: ["Aktif", "hijau"],
  nonaktif: ["Nonaktif", "abu"],
  perlu_perbaikan: ["Perlu perbaikan", "merah"],
  menunggu_pemeriksaan: ["Menunggu pemeriksaan", "kuning"],
  sedang_ditangani: ["Sedang ditangani", "biru"],
  perlu_tindak_lanjut: ["Perlu tindak lanjut", "merah"],
  dikonfirmasi: ["Dikonfirmasi Bidan", "biru"],
  dicatat: ["Sudah dicatat", "hijau"],
  hadir: ["Hadir", "hijau"],
  belum_hadir: ["Belum hadir", "abu"],
  akan_datang: ["Akan Dilaksanakan", "hijau"],
  berlangsung: ["Berlangsung", "hijau"],
  dibatalkan: ["Dibatalkan", "merah"],
};
export function StatusLencana({ status, selesaiLabel }: { status: string; selesaiLabel?: string }) {
  const [label, nada] = STATUS[status] ?? [status, "abu"];
  return <Lencana nada={nada}>{status === "selesai" && selesaiLabel ? selesaiLabel : label}</Lencana>;
}

const NT: Record<string, [string, Nada]> = {
  N: ["N · Naik", "hijau"],
  T: ["T · Tidak naik, perlu dipantau", "kuning"],
  B: ["B · Baru ditimbang", "biru"],
  O: ["O · Bulan lalu tidak ditimbang", "abu"],
};
export function LencanaNT({ s }: { s: string | null }) {
  if (!s) return <span className="text-muted">-</span>;
  const [label, nada] = NT[s];
  return <Lencana nada={nada}>{label}</Lencana>;
}

export function Statistik({ ikon, angka, label, warna = "biru", href }: { ikon: ReactNode; angka: ReactNode; label: string; warna?: Nada; href?: string }) {
  const teks: Record<Nada, string> = {
    biru: "text-primary",
    hijau: "text-teal",
    kuning: "text-[#d39a22]",
    merah: "text-danger",
    abu: "text-muted",
  };
  const isi = (
    <Kartu className="px-4 md:px-5 py-4 md:py-[18px] flex items-center gap-3.5 h-full hover:-translate-y-0.5 transition">
      <div className={`shrink-0 grid place-items-center w-12 md:w-14 [&>svg]:size-9 ${teks[warna]}`}>{ikon}</div>
      <div className="min-w-0">
        <div className="text-[28px] md:text-[32px] font-extrabold text-primary-dark leading-none">{angka}</div>
        <div className="text-[13px] md:text-sm text-primary-dark/80 font-semibold mt-1 leading-tight">{label}</div>
      </div>
    </Kartu>
  );
  return href ? <Link href={href}>{isi}</Link> : isi;
}

export function Kosong({ judul, isi, aksi }: { judul: string; isi?: string; aksi?: ReactNode }) {
  return (
    <div className="text-center py-10 px-4">
      <img src="/ilustrasi/bintang.png" alt="" aria-hidden className="mx-auto mb-3 w-14 h-auto" />
      <p className="font-bold text-primary-dark">{judul}</p>
      {isi && <p className="text-muted text-sm mt-1">{isi}</p>}
      {aksi && <div className="mt-4">{aksi}</div>}
    </div>
  );
}

export function Bidang({ label, htmlFor, satuan, bantuan, galat, children }: { label: string; htmlFor?: string; satuan?: string; bantuan?: string; galat?: string | null; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block text-sm font-bold text-primary-dark mb-1.5">
        {label}
        {satuan && <span className="font-normal text-muted"> ({satuan})</span>}
      </label>
      {satuan ? (
        <div className="relative">
          {children}
          <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted text-sm pointer-events-none">{satuan}</span>
        </div>
      ) : (
        children
      )}
      {galat ? (
        <p className="text-[13px] text-[#b44b4b] mt-1.5" role="alert">
          {galat}
        </p>
      ) : bantuan ? (
        <p className="text-[13px] text-muted mt-1.5">{bantuan}</p>
      ) : null}
    </div>
  );
}

export function Pesan({ nada = "biru", children }: { nada?: Nada; children: ReactNode }) {
  return <div className={`rounded-2xl px-4 py-3 text-sm font-medium ${gayaLencana[nada]}`}>{children}</div>;
}

export function BarisInfo({ label, nilai }: { label: string; nilai: ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-2.5 border-b border-line last:border-0">
      <span className="text-muted text-sm">{label}</span>
      <span className="font-semibold text-right text-sm">{nilai}</span>
    </div>
  );
}
