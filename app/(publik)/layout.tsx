import { AwanBesar, Gambar, Hati, Kilau, Logo, Bintang } from "@/components/ilustrasi";

export default function LayoutPublik({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh grid lg:grid-cols-[1.1fr_1fr]">
      {/* Panel ilustrasi (desktop) */}
      <div className="relative hidden lg:flex flex-col items-center justify-center overflow-hidden">
        <AwanBesar className="absolute -left-10 top-10 w-60 opacity-80" />
        <AwanBesar className="absolute right-6 top-28 w-44 opacity-70" />
        <Hati className="absolute left-[16%] top-[30%] w-8 melayang" />
        <Hati className="absolute right-[14%] top-[44%] w-7" />
        <Hati className="absolute left-[10%] bottom-[30%] w-5" />
        <Kilau className="absolute right-[22%] top-[14%] w-5" />
        <Bintang className="absolute left-[22%] bottom-[38%] w-10 melayang" />
        <Logo ukuran="lg" tagline />
        <div className="relative mt-6 w-[440px] max-w-[80%]">
          <Gambar nama="anak-melambai" className="w-full h-auto" />
        </div>
        <AwanBesar className="absolute -left-20 -bottom-16 w-[560px]" />
        <AwanBesar className="absolute -right-24 -bottom-20 w-[600px]" />
      </div>

      {/* Formulir */}
      <div className="relative flex items-center justify-center p-5 md:p-10">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-6 flex flex-col items-center">
            <Logo ukuran="md" />
            <p className="mt-2 text-[15px] font-semibold text-primary-dark/80 text-center">Pantau Tumbuh, Dukung Sehat Si Kecil</p>
            <Gambar nama="anak-boneka" className="w-48 h-auto mt-3 -mb-6 relative z-0" />
          </div>
          <div className="relative z-10">{children}</div>
        </div>
      </div>
    </div>
  );
}
