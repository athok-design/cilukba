/** Grafik batang biru bergradasi dengan garis bantu (gaya referensi Cilukba) */
export default function GrafikBatang({ data, label = "" }: { data: { label: string; nilai: number }[]; label?: string }) {
  const W = 520, H = 210, P = { l: 36, r: 10, t: 14, b: 30 };
  const max = Math.max(5, ...data.map((d) => d.nilai));
  const langkah = max <= 20 ? 5 : max <= 60 ? 20 : Math.ceil(max / 4 / 10) * 10;
  const atas = Math.ceil(max / langkah) * langkah;
  const garis = Array.from({ length: atas / langkah + 1 }, (_, i) => i * langkah);
  const lebar = (W - P.l - P.r) / data.length;
  const sy = (v: number) => H - P.b - (v / atas) * (H - P.t - P.b);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={label}>
      <defs>
        <linearGradient id="batang-biru" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7AB6F3" />
          <stop offset="100%" stopColor="#4C93E3" />
        </linearGradient>
        <linearGradient id="batang-biru-tua" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5DA2EE" />
          <stop offset="100%" stopColor="#2F77CF" />
        </linearGradient>
      </defs>
      {garis.map((v) => (
        <g key={v}>
          <line x1={P.l} x2={W - P.r} y1={sy(v)} y2={sy(v)} stroke="#E3ECF8" strokeDasharray={v === 0 ? "" : "4 5"} />
          <text x={P.l - 8} y={sy(v) + 4} textAnchor="end" fontSize="12" fontWeight="600" fill="#6B7F99">{v}</text>
        </g>
      ))}
      {data.map((d, i) => {
        const w = Math.min(34, lebar * 0.5);
        const x = P.l + i * lebar + (lebar - w) / 2;
        const tinggi = Math.max(0, H - P.b - sy(d.nilai));
        return (
          <g key={d.label}>
            <title>{`${d.label}: ${d.nilai}`}</title>
            <rect x={x} y={sy(d.nilai)} width={w} height={tinggi} rx="6" fill={i === data.length - 1 ? "url(#batang-biru-tua)" : "url(#batang-biru)"} />
            <text x={x + w / 2} y={H - 9} textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#1D3A66">{d.label}</text>
          </g>
        );
      })}
    </svg>
  );
}
