import Link from "next/link";
import { angka, tgl, umurTeks } from "@/lib/format";
import type { Kunjungan } from "@/lib/types";
import { LencanaNT, StatusLencana } from "@/components/ui";

export default function RiwayatUkur({ data, tanggalLahir, tautan }: { data: Kunjungan[]; tanggalLahir: string; tautan?: (k: Kunjungan) => string | null }) {
  if (data.length === 0) return <p className="text-sm text-muted">Belum ada riwayat pengukuran.</p>;
  return (
    <>
      <div className="hidden md:block overflow-x-auto">
        <table className="tabel">
          <thead><tr><th>Tanggal</th><th>Umur</th><th>BB</th><th>PB/TB</th><th>LK</th><th>Status BB</th><th>Verifikasi</th><th></th></tr></thead>
          <tbody>
            {data.map((k) => {
              const h = tautan?.(k);
              return (
                <tr key={k.id}>
                  <td>{tgl(k.tanggal)} {k.status === "draf" && <StatusLencana status="draf" />}</td>
                  <td className="text-muted">{umurTeks(tanggalLahir, k.tanggal)}</td>
                  <td className="font-semibold">{angka(k.berat_kg, "kg", 2)}</td>
                  <td>{angka(k.tinggi_cm, "cm")} {k.cara_ukur && <span className="text-xs text-muted">({k.cara_ukur})</span>}</td>
                  <td>{angka(k.lingkar_kepala_cm, "cm")}</td>
                  <td><LencanaNT s={k.status_bb} /></td>
                  <td>{k.status === "selesai" ? <StatusLencana status={k.verifikasi} /> : "-"}</td>
                  <td>{h && <Link href={h} className="text-primary text-sm font-semibold">Buka</Link>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <ul className="md:hidden divide-y divide-line">
        {data.map((k) => {
          const h = tautan?.(k);
          const isi = (
            <div className="py-3">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-primary-dark">{tgl(k.tanggal)}</span>
                {k.status === "selesai" ? <StatusLencana status={k.verifikasi} /> : <StatusLencana status="draf" />}
              </div>
              <div className="text-sm text-muted">{umurTeks(tanggalLahir, k.tanggal)}</div>
              <div className="grid grid-cols-3 gap-2 mt-2 text-sm">
                <div><div className="text-xs text-muted">Berat</div><div className="font-semibold">{angka(k.berat_kg, "kg", 2)}</div></div>
                <div><div className="text-xs text-muted">PB/TB</div><div className="font-semibold">{angka(k.tinggi_cm, "cm")}</div></div>
                <div><div className="text-xs text-muted">LK</div><div className="font-semibold">{angka(k.lingkar_kepala_cm, "cm")}</div></div>
              </div>
              <div className="mt-2"><LencanaNT s={k.status_bb} /></div>
            </div>
          );
          return <li key={k.id}>{h ? <Link href={h}>{isi}</Link> : isi}</li>;
        })}
      </ul>
      <p className="text-xs text-muted mt-3">N = naik, T = tidak naik dibanding bulan sebelumnya, B = baru pertama ditimbang, O = bulan lalu tidak ditimbang.</p>
    </>
  );
}
