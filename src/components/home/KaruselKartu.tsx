// PAKET-62: snap wajib (mandatory) + berhenti per kartu agar geseran selalu berhenti jelas di satu kartu, tidak di tengah-tengah.
// PAKET-51: baris kartu yang bisa digeser kanan-kiri; jumlah kartu terlihat sekaligus (1-5) diatur dari CMS.
// HP selalu 1 kartu, tablet maksimal 2, desktop sesuai pengaturan. Panah hanya muncul bila kartu lebih banyak dari yang terlihat.
"use client";
import { Children, createContext, useRef } from "react";

// PAKET-67: konteks agar kartu di dalam karusel (mis. kartu video yang diputar langsung) bisa menampilkan panah geser sendiri
export const GeserKarusel = createContext<{ geser: (arah: -1 | 1) => void; jumlah: number } | null>(null);
export const IndeksKarusel = createContext(0);

const LG: Record<number, string> = {
  1: "lg:basis-full", 2: "lg:basis-[calc((100%-1rem)/2)]", 3: "lg:basis-[calc((100%-2rem)/3)]",
  4: "lg:basis-[calc((100%-3rem)/4)]", 5: "lg:basis-[calc((100%-4rem)/5)]",
};

export function KaruselKartu({ tampil, children, batasLebar = false, tanpaPanah = false }: { tampil: number; children: React.ReactNode; batasLebar?: boolean; tanpaPanah?: boolean }) {
  const n = Math.min(5, Math.max(1, Math.round(tampil) || 1));
  const item = Children.toArray(children);
  const ref = useRef<HTMLDivElement>(null);
  const geser = (arah: -1 | 1) => { const el = ref.current; if (el) el.scrollBy({ left: arah * (el.clientWidth + 16), behavior: "smooth" }); };
  const sm = n === 1 ? "sm:basis-full" : "sm:basis-[calc((100%-1rem)/2)]";
  const panah = !tanpaPanah && item.length > Math.min(n, 2);
  const bulat = `absolute top-1/2 z-10 h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-ms-line bg-ms-bg/90 text-2xl leading-none text-ms-cream transition hover:border-ms-gold hover:text-ms-gold max-sm:hidden sm:flex ${item.length <= n ? "lg:hidden" : ""}`;
  const tengah = batasLebar && n === 1 ? "lg:[&>*]:mx-auto lg:[&>*]:max-w-[52rem]" : "";
  return (
    <GeserKarusel.Provider value={{ geser, jumlah: item.length }}>
    <div className="relative">
      <div ref={ref} className="flex snap-x snap-mandatory items-start gap-3 overflow-x-auto overscroll-x-contain pb-1 sm:gap-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {item.map((c, i) => (
          <div key={i} className={`min-w-0 shrink-0 basis-full snap-start [scroll-snap-stop:always] ${sm} ${LG[n]} ${tengah}`}><IndeksKarusel.Provider value={i}>{c}</IndeksKarusel.Provider></div>
        ))}
      </div>
      {panah && (
        <>
          <button type="button" aria-label="Geser ke kiri" onClick={() => geser(-1)} className={`${bulat} -left-3`}>&lsaquo;</button>
          <button type="button" aria-label="Geser ke kanan" onClick={() => geser(1)} className={`${bulat} -right-3`}>&rsaquo;</button>
        </>
      )}
    </div>
    </GeserKarusel.Provider>
  );
}
