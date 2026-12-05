// PAKET-2B
// PAKET-56: teks = kunci teks yang bisa diedit langsung di Pratinjau & Editor
export function SectionTitle({ children, teks }: { children: React.ReactNode; teks?: string }) {
  return (
    <div className="flex items-center gap-4 max-sm:px-3">
      <h2 data-teks={teks} className="inline-flex shrink-0 items-center rounded-full bg-gradient-to-r from-red-900 to-amber-700 px-4 py-2 text-sm font-semibold text-white">{children}</h2>
      <span className="h-px flex-1 bg-ms-line" />
    </div>
  );
}