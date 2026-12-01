import { redirect } from "next/navigation";
import { profilSaya, BERANDA } from "@/lib/auth";
import { Kartu, Pesan, StatusLencana } from "@/components/ui";
import { Logo } from "@/components/ilustrasi";
import TombolKeluar from "@/components/tombol-keluar";

export default async function StatusAkun() {
  const p = await profilSaya();
  if (!p) redirect("/login");
  if (p.status === "aktif") redirect(BERANDA[p.role]);

  const teks: Record<string, string> = {
    menunggu: "Akun Anda sudah terdaftar dan sedang menunggu verifikasi Kader Posyandu. Silakan bawa Buku KIA saat datang ke Posyandu agar data anak bisa dihubungkan.",
    perlu_perbaikan: "Kader meminta perbaikan data akun Anda. Silakan baca catatan di bawah lalu hubungi Kader.",
    nonaktif: "Akun Anda sedang dinonaktifkan. Hubungi Kader Posyandu untuk informasi lebih lanjut.",
  };

  return (
    <div className="min-h-dvh grid place-items-center p-5">
      <Kartu className="p-7 max-w-md w-full text-center">
        <div className="flex justify-center mb-6">
          <Logo />
        </div>
        <p className="text-sm text-muted">Status akun</p>
        <div className="my-2">
          <StatusLencana status={p.status} />
        </div>
        <h1 className="text-xl font-bold text-primary-dark mt-3">Halo, {p.nama}</h1>
        <p className="text-muted mt-2 text-[15px]">{teks[p.status]}</p>
        {p.catatan_verifikasi && (
          <div className="mt-4 text-left">
            <Pesan nada="kuning">
              <strong>Catatan Kader:</strong> {p.catatan_verifikasi}
            </Pesan>
          </div>
        )}
        <div className="mt-6 text-sm text-left bg-bg rounded-xl p-4">
          <div>
            Username: <strong>{p.username}</strong>
          </div>
          <div>
            WhatsApp: <strong>{p.no_wa ?? "-"}</strong>
          </div>
        </div>
        <div className="mt-6">
          <TombolKeluar />
        </div>
      </Kartu>
    </div>
  );
}
