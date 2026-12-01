import Link from "next/link";
import { Kartu } from "@/components/ui";
export default function NotFound() {
  return (
    <div className="min-h-dvh grid place-items-center p-5">
      <Kartu className="p-8 text-center max-w-sm">
        <h1 className="text-xl font-bold text-primary-dark">Halaman tidak ditemukan</h1>
        <p className="text-muted mt-2">Data mungkin tidak ada atau Anda tidak memiliki akses.</p>
        <Link href="/" className="inline-block mt-5 text-primary font-semibold">Kembali ke beranda</Link>
      </Kartu>
    </div>
  );
}
