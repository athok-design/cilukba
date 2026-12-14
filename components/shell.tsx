"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Bell, BookOpen, CalendarDays, ClipboardList, FileBarChart, HeartPulse, Home, LogOut, Menu, Search, ChevronDown,
  MessageSquareText, Settings, Stethoscope, Syringe, UserCheck, Users, X, LineChart, Info, User, Baby, ShieldCheck, Ruler,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Peran } from "@/lib/types";
import { Logo, Gambar, Avatar, Hati, Kilau } from "@/components/ilustrasi";

type Item = { href: string; label: string; ikon: React.ComponentType<{ className?: string }>; utama?: boolean };

const MENU: Record<Peran, Item[]> = {
  kader: [
    { href: "/kader", label: "Beranda", ikon: Home, utama: true },
    { href: "/kader/orang-tua", label: "Akun Orang Tua", ikon: UserCheck },
    { href: "/kader/balita", label: "Data Balita", ikon: Users, utama: true },
    { href: "/kader/kunjungan", label: "Kunjungan Posyandu", ikon: ClipboardList, utama: true },
    { href: "/kader/jadwal", label: "Jadwal Kegiatan", ikon: CalendarDays, utama: true },
    { href: "/kader/materi", label: "Penyuluhan", ikon: BookOpen },
    { href: "/kader/rujukan", label: "Rujukan", ikon: Stethoscope },
    { href: "/kader/laporan", label: "Laporan", ikon: FileBarChart },
  ],
  bidan: [
    { href: "/bidan", label: "Beranda", ikon: Home, utama: true },
    { href: "/bidan/pemeriksaan", label: "Pemeriksaan & Gizi", ikon: LineChart, utama: true },
    { href: "/bidan/layanan", label: "Imunisasi & Vit. A", ikon: ShieldCheck },
    { href: "/bidan/vitamin-a", label: "Jadwal Vitamin A", ikon: CalendarDays },
    { href: "/bidan/ukuran-normal", label: "Ukuran Normal", ikon: Ruler },
    { href: "/bidan/rujukan", label: "Rujukan", ikon: Stethoscope, utama: true },
    { href: "/bidan/penyuluhan", label: "Penyuluhan Individu", ikon: MessageSquareText, utama: true },
    { href: "/bidan/balita", label: "Data Balita", ikon: Users },
    { href: "/bidan/laporan", label: "Laporan", ikon: FileBarChart },
    { href: "/bidan/profil", label: "Pengaturan", ikon: Settings },
  ],
  orang_tua: [
    { href: "/orang-tua", label: "Beranda", ikon: Home, utama: true },
    { href: "/orang-tua/pertumbuhan", label: "Riwayat", ikon: LineChart, utama: true },
    { href: "/orang-tua/anak", label: "Profil Anak", ikon: Baby },
    { href: "/orang-tua/kesehatan", label: "Catatan Kesehatan", ikon: HeartPulse },
    { href: "/orang-tua/imunisasi", label: "Imunisasi & Vit. A", ikon: Syringe },
    { href: "/orang-tua/jadwal", label: "Jadwal Posyandu", ikon: CalendarDays, utama: true },
    { href: "/orang-tua/info", label: "Info & Tips", ikon: Info, utama: true },
  ],
};

const NAMA_PERAN: Record<Peran, string> = { kader: "Kader", bidan: "Bidan", orang_tua: "Orang Tua" };
const CARI: Partial<Record<Peran, { href: string; teks: string }>> = {
  kader: { href: "/kader/balita", teks: "Cari data balita, NIK, atau nama..." },
  bidan: { href: "/bidan/balita", teks: "Cari nama balita..." },
};

export default function Shell({ peran, nama, belumDibaca, children }: { peran: Peran; nama: string; belumDibaca: number; children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [laci, setLaci] = useState(false);
  const [akun, setAkun] = useState(false);
  const menu = MENU[peran];
  const akar = menu[0].href;
  const aktif = (href: string) => (href === akar ? path === href : path === href || path.startsWith(href + "/"));
  const notifHref = peran === "orang_tua" ? "/orang-tua/notifikasi" : `/${peran}/notifikasi`;
  const ortu = peran === "orang_tua";
  const cari = CARI[peran];
  const jenisAvatar = peran === "orang_tua" ? "anak" : peran;

  async function keluar() {
    await createClient().auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  const daftarMenu = (
    <nav className="flex flex-col gap-1" aria-label="Navigasi utama">
      {menu.map((m) => (
        <Link
          key={m.href}
          href={m.href}
          onClick={() => setLaci(false)}
          className={`flex items-center gap-3 rounded-2xl px-4 py-2.5 text-[15px] transition ${
            aktif(m.href)
              ? "bg-[#d6e7fc] text-primary-dark font-bold shadow-[inset_0_0_0_1px_rgba(255,255,255,0.7)]"
              : "text-primary-dark/85 font-semibold hover:bg-white/70"
          }`}
          aria-current={aktif(m.href) ? "page" : undefined}
        >
          <m.ikon className={`size-[19px] ${aktif(m.href) ? "text-primary" : "text-primary-dark/70"}`} />
          {m.label}
        </Link>
      ))}
    </nav>
  );

  const lonceng = (
    <Link href={notifHref} className="relative size-11 grid place-items-center rounded-full bg-white/80 shadow-[0_4px_14px_-8px_rgba(29,58,102,0.5)] hover:bg-white" aria-label={`Notifikasi, ${belumDibaca} belum dibaca`}>
      <Bell className="size-5 text-primary-dark" />
      {belumDibaca > 0 && (
        <span className="absolute -top-1 -right-1 min-w-[22px] h-[22px] px-1.5 rounded-full bg-danger text-white text-[11.5px] font-bold leading-none grid place-items-center ring-2 ring-white">
          {belumDibaca}
        </span>
      )}
    </Link>
  );

  return (
    <div className="min-h-dvh lg:pl-[236px]">
      {/* ===== Sidebar desktop ===== */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-[236px] flex-col kaca !border-y-0 !border-l-0 px-4 pt-7 overflow-hidden">
        {/* Gambar anak jadi latar di bawah: ukuran sama, di belakang tulisan menu dan tembus klik */}
        <div className="absolute inset-x-0 bottom-0 h-[210px] z-0 pointer-events-none" aria-hidden>
          <Hati className="absolute left-[18%] top-6 w-4" />
          <Hati className="absolute right-[16%] top-2 w-5" />
          <Kilau className="absolute right-[30%] top-14 w-3" />
          <Gambar nama="sidebar-anak" className="absolute inset-x-0 bottom-0 w-full h-auto" />
        </div>
        <Link href={akar} className="relative z-10 mb-8 flex justify-center shrink-0">
          <Logo ukuran="sm" />
        </Link>
        {/* Daftar menu di atas gambar, bisa digulir bila menu bertambah */}
        <div className="relative z-10 flex-1 min-h-0 overflow-y-auto overscroll-contain -mx-2 px-2 pb-6 [scrollbar-width:thin] [scrollbar-color:#b9d3f3_transparent]">
          {daftarMenu}
        </div>
      </aside>

      {/* ===== Header ===== */}
      <header className="relative z-30">
        <div className="flex items-center gap-3 px-4 md:px-7 h-[72px] bg-[#e3eefd]/75 backdrop-blur-md lg:bg-transparent lg:backdrop-blur-none">
          <Link href={akar} className="lg:hidden">
            <Gambar nama="logo" alt="Cilukba" className="h-10 w-auto" />
          </Link>
          {cari && (
            <form action={cari.href} className="hidden md:flex flex-1 max-w-[560px] items-center gap-2.5 rounded-full bg-white/90 px-4 h-11 shadow-[0_4px_16px_-10px_rgba(29,58,102,0.45)] border border-white">
              <Search className="size-[18px] text-muted" />
              <input name="q" placeholder={cari.teks} className="flex-1 bg-transparent outline-none text-sm placeholder:text-muted/80" aria-label="Cari balita" />
            </form>
          )}
          <div className="ml-auto flex items-center gap-3">
            {lonceng}
            <div className="relative">
              <button onClick={() => setAkun(!akun)} className="flex items-center gap-2 rounded-full pl-1 pr-2 py-1 hover:bg-white/60" aria-expanded={akun} aria-haspopup="menu">
                <Avatar jenis={jenisAvatar} className="size-10" />
                <span className="hidden sm:block text-[15px] font-bold text-primary-dark">{NAMA_PERAN[peran]}</span>
                <ChevronDown className="hidden sm:block size-4 text-primary-dark" />
              </button>
              {akun && (
                <div role="menu" className="absolute right-0 mt-2 w-56 kartu p-2 z-50">
                  <div className="px-3 py-2 border-b border-line mb-1">
                    <div className="font-bold text-primary-dark truncate">{nama}</div>
                    <div className="text-xs text-muted">{NAMA_PERAN[peran]}</div>
                  </div>
                  <Link href={ortu ? "/orang-tua/profil" : `/${peran}/profil`} onClick={() => setAkun(false)} className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold hover:bg-primary-soft">
                    <User className="size-4 text-primary" /> Profil & Pengaturan
                  </Link>
                  <button onClick={keluar} className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-[#c44f4f] hover:bg-danger-soft">
                    <LogOut className="size-4" /> Keluar
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="px-4 md:px-7 pb-28 lg:pb-10 pt-3 lg:pt-1">{children}</main>

      {/* ===== Navigasi bawah (HP) ===== */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur rounded-t-[26px] shadow-[0_-8px_30px_-12px_rgba(29,58,102,0.3)] pb-[env(safe-area-inset-bottom)]" aria-label="Navigasi bawah">
        <div className="grid grid-cols-5 px-2">
          {menu.filter((m) => m.utama).slice(0, 4).map((m) => (
            <Link key={m.href} href={m.href} className={`relative flex flex-col items-center gap-1 pt-3 pb-2.5 text-[11.5px] font-bold ${aktif(m.href) ? "text-primary" : "text-muted"}`}>
              <m.ikon className="size-6" />
              {m.label.split(" ")[0]}
            </Link>
          ))}
          <button onClick={() => setLaci(true)} className="flex flex-col items-center gap-1 pt-3 pb-2.5 text-[11.5px] font-bold text-muted">
            <Menu className="size-6" />
            Lainnya
          </button>
        </div>
      </nav>

      {laci && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-primary-dark/30" onClick={() => setLaci(false)} />
          <div className="absolute bottom-0 inset-x-0 bg-[#f4f8ff] rounded-t-[28px] p-5 pb-8 max-h-[85dvh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Avatar jenis={jenisAvatar} className="size-11" />
                <div>
                  <div className="font-bold text-primary-dark">{nama}</div>
                  <div className="text-sm text-muted">{NAMA_PERAN[peran]}</div>
                </div>
              </div>
              <button onClick={() => setLaci(false)} className="size-11 grid place-items-center rounded-full bg-white" aria-label="Tutup menu">
                <X className="size-5" />
              </button>
            </div>
            {daftarMenu}
            <button onClick={keluar} className="mt-3 w-full flex items-center gap-3 rounded-2xl px-4 py-2.5 text-[15px] font-semibold text-[#c44f4f] hover:bg-danger-soft">
              <LogOut className="size-5" /> Keluar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
