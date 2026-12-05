// PAKET-56: tanggal (berhari) di bawah judul.
// PAKET-52: kartu Video Pilihan yang memutar video langsung di beranda (dipakai saat hanya 1 video terlihat sekaligus).
// Memakai pemutar kartu emas yang sama dengan Informasi Terbaru; sebelumnya/berikutnya berpindah antarkartu dalam GrupPemutarInfo.
"use client";
import Link from "next/link";
import { PemutarKartu } from "@/components/home/PemutarKartu";

export function VideoCardPutar({ slug, title, youtubeId, tanggalTeks }: { slug: string; title: string; youtubeId: string; tanggalTeks: string }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-ms-line bg-ms-surface">
      <PemutarKartu ytId={youtubeId} poster={`https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`} judul={title} label="YouTube" />
      <Link href={`/video/${slug}`} className="group block p-5">
        <h3 className="font-serif text-base font-bold leading-snug text-ms-cream group-hover:text-ms-gold">{title}</h3>
        <p className="mt-2 text-sm text-ms-gold">{tanggalTeks}</p>
      </Link>
    </div>
  );
}
