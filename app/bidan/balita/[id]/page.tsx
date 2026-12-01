import DetailAnak from "@/components/detail-anak";
export default async function P({ params }: { params: Promise<{ id: string }> }) {
  return <DetailAnak id={(await params).id} peran="bidan" />;
}
