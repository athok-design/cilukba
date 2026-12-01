import DetailAnak from "@/components/detail-anak";
export default async function P({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DetailAnak id={id} peran="kader" />;
}
