/* eslint-disable @next/next/no-img-element */
// Ilustrasi Cilukba. Gambar PNG di /public/ilustrasi diambil dari desain referensi Cilukba.

const SRC = "/ilustrasi";

/** Gambar dari folder /public/ilustrasi, contoh <Gambar nama="ik-balita" /> */
export function Gambar({ nama, alt = "", className = "", style }: { nama: string; alt?: string; className?: string; style?: React.CSSProperties }) {
  return <img src={`${SRC}/${nama}.png`} alt={alt} aria-hidden={alt ? undefined : true} className={className} style={style} draggable={false} />;
}

export function Tunas({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 40" className={className} aria-hidden>
      <path d="M24 38V20" stroke="#4FA77F" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M24 22C24 10 14 4 3 6c0 11 9 17 21 16Z" fill="#6CC08F" />
      <path d="M24 22c0-12 10-18 21-16 0 11-9 17-21 16Z" fill="#58B07F" />
    </svg>
  );
}

/** Logo Cilukba (tunas + tulisan + "Posyandu Digital") */
export function Logo({ ukuran = "md", tagline = false }: { ukuran?: "sm" | "md" | "lg"; tagline?: boolean }) {
  const lebar = { sm: "w-[118px]", md: "w-[170px]", lg: "w-[300px]" }[ukuran];
  return (
    <div className="flex flex-col items-center select-none">
      <Gambar nama="logo" alt="Cilukba Posyandu Digital" className={`${lebar} h-auto drop-shadow-[0_3px_6px_rgba(29,58,102,0.12)]`} />
      {tagline && (
        <span
          className={`mt-4 rounded-full bg-white/70 border border-white px-6 py-2.5 font-semibold text-primary-dark shadow-[0_8px_24px_-12px_rgba(29,58,102,0.35)] ${
            ukuran === "lg" ? "text-lg" : "text-sm"
          }`}
        >
          Pantau Tumbuh, Dukung Sehat Si Kecil
        </span>
      )}
    </div>
  );
}

/** Awan kecil sederhana */
export function Awan({ className = "" }: { className?: string }) {
  return <AwanBesar className={className} />;
}

/** Awan gembul berlapis dengan gradasi putih ke biru muda */
export function AwanBesar({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 140" className={className} aria-hidden>
      <defs>
        <linearGradient id="cilukba-awan" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="70%" stopColor="#F6FAFF" />
          <stop offset="100%" stopColor="#E3EEFC" />
        </linearGradient>
        <filter id="cilukba-awan-blur" x="-10%" y="-10%" width="120%" height="130%">
          <feGaussianBlur stdDeviation="1.2" />
        </filter>
      </defs>
      <g fill="#C9DDF6" opacity=".45" transform="translate(4 8)">
        <circle cx="70" cy="92" r="40" /><circle cx="128" cy="66" r="52" /><circle cx="198" cy="72" r="46" />
        <circle cx="258" cy="96" r="34" /><rect x="40" y="92" width="250" height="44" rx="22" />
      </g>
      <g fill="url(#cilukba-awan)" filter="url(#cilukba-awan-blur)">
        <circle cx="70" cy="92" r="40" /><circle cx="128" cy="66" r="52" /><circle cx="198" cy="72" r="46" />
        <circle cx="258" cy="96" r="34" /><circle cx="30" cy="112" r="24" /><circle cx="292" cy="116" r="22" />
        <rect x="24" y="96" width="290" height="40" rx="20" />
      </g>
    </svg>
  );
}

export function Matahari({ className = "" }: { className?: string }) {
  return <Gambar nama="matahari" className={className} />;
}

export function Bintang({ className = "" }: { className?: string }) {
  return <Gambar nama="bintang" className={className} />;
}

/** Kilau bintang 4 sudut (biru muda / kuning) */
export function Kilau({ className = "", warna = "#B9D6F8" }: { className?: string; warna?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M12 0c1 6.5 5.5 11 12 12-6.5 1-11 5.5-12 12-1-6.5-5.5-11-12-12C6.5 11 11 6.5 12 0Z" fill={warna} />
    </svg>
  );
}

export function Hati({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 22" className={className} aria-hidden>
      <defs>
        <linearGradient id="cilukba-hati" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#B7D7FA" />
          <stop offset="100%" stopColor="#7FB4EE" />
        </linearGradient>
      </defs>
      <path d="M12 21S1 14 1 7a5.5 5.5 0 0 1 11-1 5.5 5.5 0 0 1 11 1c0 7-11 14-11 14Z" fill="url(#cilukba-hati)" />
    </svg>
  );
}

/** Anak memeluk boneka beruang (dengan awan) */
export function Anak({ className = "" }: { className?: string; baju?: string }) {
  return <Gambar nama="anak-boneka" className={className} />;
}

/** Karakter Kader / Bidan (tanpa latar) */
export function Karakter({ peran, className = "" }: { peran: "kader" | "bidan"; className?: string }) {
  return <Gambar nama={peran} className={className} />;
}

/** Avatar bulat: kader, bidan, atau anak */
export function Avatar({ jenis, className = "size-10" }: { jenis: "kader" | "bidan" | "anak"; className?: string }) {
  return <Gambar nama={`avatar-${jenis}`} className={`${className} shrink-0 rounded-full object-cover ring-2 ring-white shadow-sm`} />;
}

/** Spanduk sapaan dengan langit, awan, matahari, dan karakter */
export function Sambutan({ judul, sub, karakter = "kader" }: { judul: string; sub: string; karakter?: "kader" | "bidan" }) {
  return (
    <div className="relative overflow-hidden rounded-[26px] mb-5 border border-white/80 shadow-[0_14px_34px_-18px_rgba(29,58,102,0.35)] bg-[linear-gradient(105deg,#c9e0fb_0%,#dbeafd_45%,#e8f2fe_100%)] min-h-[150px] md:min-h-[176px]">
      <AwanBesar className="absolute -left-10 -bottom-10 w-72 opacity-95" />
      <AwanBesar className="absolute left-[38%] -bottom-14 w-80 opacity-80 hidden md:block" />
      <AwanBesar className="absolute right-[4%] -bottom-12 w-80 opacity-95" />
      <AwanBesar className="absolute left-[46%] top-3 w-28 opacity-70 hidden md:block" />
      <Matahari className="absolute right-[30%] top-4 w-16 md:w-[74px] hidden sm:block melayang" />
      <Kilau className="absolute right-[24%] top-[52%] w-5 hidden sm:block" warna="#F7CE5B" />
      <Kilau className="absolute right-[38%] top-[60%] w-4 hidden md:block" />
      <Hati className="absolute right-[4%] top-4 w-4 hidden md:block" />
      <Karakter peran={karakter} className="absolute right-2 md:right-8 bottom-0 h-[118px] md:h-[164px] w-auto" />
      <div className="relative px-6 md:px-8 py-7 md:py-10 max-w-[64%]">
        <h1 className="text-[26px] md:text-[38px] font-extrabold text-primary-dark leading-tight tracking-tight">{judul}</h1>
        <p className="text-primary-dark/80 mt-1.5 text-[14px] md:text-[15px] font-medium flex items-center gap-1.5">
          {sub}
          <svg viewBox="0 0 24 22" className="w-3.5 shrink-0 text-primary" aria-hidden>
            <path d="M12 20S2 13.5 2 7.2A4.8 4.8 0 0 1 12 5a4.8 4.8 0 0 1 10 2.2C22 13.5 12 20 12 20Z" fill="none" stroke="currentColor" strokeWidth="2.2" />
          </svg>
        </p>
      </div>
    </div>
  );
}
