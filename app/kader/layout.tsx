import LayoutPeran from "@/components/layout-peran";
export default function L({ children }: { children: React.ReactNode }) {
  return <LayoutPeran peran="kader">{children}</LayoutPeran>;
}
