export function nomorWa(no: string | null): string | null {
  if (!no) return null;
  let n = no.replace(/[^0-9]/g, "");
  if (n.startsWith("0")) n = "62" + n.slice(1);
  if (!n.startsWith("62")) return null;
  return n;
}

export function tautanWa(no: string | null, pesan: string): string | null {
  const n = nomorWa(no);
  return n ? `https://wa.me/${n}?text=${encodeURIComponent(pesan)}` : null;
}
