// PAKET-51: daftar bernomor di samping sorotan Artikel Pilihan. Artikel di luar jumlah awal ikut ada di halaman (disembunyikan)
// dan terbuka lewat "Lihat Lainnya" sebagai kolom yang bisa digulir. Semua teks selalu ada di halaman agar ikut diterjemahkan.
"use client";
import Link from "next/link";
import { useState } from "react";

export type ItemSamping = { id: number; slug: string; title: string; info: string };

export function PilihanSamping({ items, awal, lihat = "Lihat Lainnya", sembunyi = "Sembunyikan" }: { items: ItemSamping[]; awal: number; lihat?: string; sembunyi?: string }) {
  const [buka, setBuka] = useState(false);
  const sisa = Math.max(0, items.length - awal);
  return (
    <div className="flex flex-col gap-2.5 sm:gap-4">
      <div className={`flex flex-col gap-2.5 sm:gap-4 ${buka ? "max-h-[26rem] overflow-y-auto overscroll-contain pr-1 [scrollbar-width:thin] lg:max-h-[22rem]" : ""}`}>
        {items.map((p, i) => (
          <Link key={p.id} href={`/artikel/${p.slug}`} className={`group flex items-center gap-4 rounded-xl border border-ms-line bg-ms-surface p-4 transition hover:border-ms-gold/50 ${i >= awal && !buka ? "hidden" : ""}`}>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ms-line font-serif text-ms-gold">{i + 1}</span>
            <span className="min-w-0">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-ms-gold">{p.info}</span>
              <span className="mt-1 block font-serif font-bold leading-snug group-hover:text-ms-gold">{p.title}</span>
            </span>
          </Link>
        ))}
      </div>
      {sisa > 0 && (
        <button
          type="button" onClick={() => setBuka(!buka)} aria-expanded={buka}
          className="self-start rounded-full border border-ms-line px-5 py-2 text-sm text-ms-cream/80 transition hover:border-ms-gold hover:text-ms-gold"
        >
          <span className={buka ? "hidden" : ""}>{lihat} (<span translate="no" className="notranslate">{sisa}</span>)</span>
          <span className={buka ? "" : "hidden"}>{sembunyi}</span>
        </button>
      )}
    </div>
  );
}
