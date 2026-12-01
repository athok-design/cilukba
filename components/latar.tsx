import { AwanBesar, Hati, Kilau } from "@/components/ilustrasi";

/**
 * Latar langit untuk semua halaman: gradasi biru lembut, awan putih
 * berlapis di bagian bawah, serta hati & bintang kecil yang tersebar.
 */
export default function LatarLangit() {
  return (
    <div className="latar-hiasan fixed inset-0 z-0 overflow-hidden pointer-events-none" aria-hidden>
      {/* awan tipis di atas */}
      <AwanBesar className="absolute -left-16 top-[8%] w-72 opacity-60" />
      <AwanBesar className="absolute right-[18%] top-[3%] w-56 opacity-50" />
      <AwanBesar className="absolute -right-20 top-[30%] w-80 opacity-45" />
      <AwanBesar className="absolute left-[35%] top-[45%] w-64 opacity-30" />

      {/* awan tebal di bawah */}
      <AwanBesar className="absolute -left-24 -bottom-10 w-[520px] opacity-95" />
      <AwanBesar className="absolute left-[28%] -bottom-24 w-[560px] opacity-80" />
      <AwanBesar className="absolute -right-24 -bottom-12 w-[600px] opacity-95" />

      {/* hati biru muda */}
      <Hati className="absolute left-[6%] top-[22%] w-5 opacity-80 melayang" />
      <Hati className="absolute left-[44%] top-[14%] w-4 opacity-70" />
      <Hati className="absolute right-[8%] top-[18%] w-6 opacity-80 melayang" />
      <Hati className="absolute right-[30%] top-[62%] w-5 opacity-70" />
      <Hati className="absolute left-[18%] top-[70%] w-4 opacity-70 melayang" />

      {/* kilau bintang */}
      <Kilau className="absolute left-[12%] top-[10%] w-4" />
      <Kilau className="absolute right-[24%] top-[9%] w-3" />
      <Kilau className="absolute left-[56%] top-[32%] w-3" warna="#F7CE5B" />
      <Kilau className="absolute right-[5%] top-[48%] w-4" />
      <Kilau className="absolute left-[3%] top-[52%] w-3" warna="#F7CE5B" />
    </div>
  );
}
