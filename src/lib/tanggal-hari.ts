// PAKET-56: tanggal berhari, mis. "Sabtu, 05 Desember 2026" (zona Asia/Jakarta)
export function tanggalHari(d: Date | string | null | undefined): string {
  if (!d) return "";
  const t = typeof d === "string" ? new Date(d) : d;
  if (Number.isNaN(t.getTime())) return "";
  return new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "2-digit", month: "long", year: "numeric", timeZone: "Asia/Jakarta" }).format(t);
}
