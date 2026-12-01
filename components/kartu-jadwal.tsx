import { jam, statusJadwal, JENIS_JADWAL } from "@/lib/jadwal";
import { namaBulan, parseTanggal, tglPanjang } from "@/lib/format";
import type { Jadwal } from "@/lib/types";
import { Lencana, StatusLencana } from "@/components/ui";

/** Ubin kalender bergaya ikon (bulan di pita biru, tanggal besar) */
export function UbinKalender({ tanggal, className = "" }: { tanggal: string; className?: string }) {
  const d = parseTanggal(tanggal);
  return (
    <div className={`relative w-[72px] shrink-0 ${className}`}>
      <div className="absolute -top-1.5 left-[18px] w-2 h-3.5 rounded-full bg-[#2f6fc0] z-10" />
      <div className="absolute -top-1.5 right-[18px] w-2 h-3.5 rounded-full bg-[#2f6fc0] z-10" />
      <div className="rounded-[18px] overflow-hidden text-center bg-white shadow-[0_8px_18px_-8px_rgba(47,119,207,0.55)] ring-1 ring-[#cfe1f9]">
        <div className="bg-[linear-gradient(180deg,#5fa6ee,#3a85da)] text-white text-[13px] font-extrabold py-1.5 uppercase tracking-wide">{namaBulan(d.getMonth())}</div>
        <div className="text-[32px] font-extrabold text-[#2f6fc0] leading-none py-2.5 bg-[linear-gradient(180deg,#fff,#eef5fe)]">{d.getDate()}</div>
      </div>
    </div>
  );
}

export default function KartuJadwal({ j, aksi }: { j: Jadwal; aksi?: React.ReactNode }) {
  return (
    <div className="flex gap-5 items-start">
      <UbinKalender tanggal={j.tanggal} className="mt-1.5" />
      <div className="flex-1 min-w-0">
        <p className="font-extrabold text-primary-dark text-[17px] leading-snug">{j.judul}</p>
        <p className="text-[15px] text-primary-dark/85 mt-1">{tglPanjang(j.tanggal)}</p>
        <p className="text-[15px] text-primary-dark/85">{jam(j.jam_mulai)} – {jam(j.jam_selesai)} WIB</p>
        <p className="text-sm text-muted mt-0.5">{j.lokasi}</p>
        {j.keterangan && <p className="text-sm mt-1">{j.keterangan}</p>}
        <div className="mt-2.5 flex flex-wrap items-center justify-end gap-2">
          <Lencana nada="abu">{JENIS_JADWAL[j.jenis]}</Lencana>
          <StatusLencana status={statusJadwal(j)} />
          {aksi}
        </div>
      </div>
    </div>
  );
}
