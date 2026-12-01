import DaftarBalita from "@/components/daftar-balita";
export default async function P({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  const sp = await searchParams;
  return <DaftarBalita dasar="/bidan/balita" bolehTambah={false} q={sp.q} status={sp.status} />;
}
