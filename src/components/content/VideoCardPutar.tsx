// PAKET-52/56/67/68: kartu Video Pilihan yang memutar video langsung di beranda (dipakai saat hanya 1 video terlihat sekaligus).
// Sampul beresolusi tinggi (dimuat malas) dan tanpa label "YouTube". Panah geser memakai panah karusel di tepi seperti Video Lainnya.
// Memakai pemutar kartu emas yang sama dengan Informasi Terbaru; sebelumnya/berikutnya berpindah antarkartu dalam GrupPemutarInfo.
"use client";
import Link from "next/link";
import { PemutarKartu } from "@/components/home/PemutarKartu";

export function VideoCardPutar({ slug, title, youtubeId, tanggalTeks }: { slug: string; title: string; youtubeId: string; tanggalTeks: string }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-ms-line bg-ms-surface">
      <PemutarKartu ytId={youtubeId} poster={`https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`} judul={title} jernih />
      <Link href={`/video/${slug}`} className="group block p-5">
        <h3 className="font-serif text-base font-bold leading-snug text-ms-cream group-hover:text-ms-gold">{title}</h3>
        <p className="mt-2 text-sm text-ms-gold">{tanggalTeks}</p>
      </Link>
    </div>
  );
}
