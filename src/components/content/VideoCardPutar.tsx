// PAKET-52/56/67: kartu Video Pilihan yang memutar video langsung di beranda (dipakai saat hanya 1 video terlihat sekaligus).
// Sampul beresolusi tinggi (dimuat malas), tanpa label "YouTube", dan panah geser di tepi sampul saat video tidak diputar.
// Memakai pemutar kartu emas yang sama dengan Informasi Terbaru; sebelumnya/berikutnya berpindah antarkartu dalam GrupPemutarInfo.
"use client";
import Link from "next/link";
import { useContext } from "react";
import { PemutarKartu } from "@/components/home/PemutarKartu";
import { GeserKarusel, IndeksKarusel } from "@/components/home/KaruselKartu";

export function VideoCardPutar({ slug, title, youtubeId, tanggalTeks }: { slug: string; title: string; youtubeId: string; tanggalTeks: string }) {
  const karusel = useContext(GeserKarusel);
  const i = useContext(IndeksKarusel);
  const kiri = karusel && i > 0 ? () => karusel.geser(-1) : null;
  const kanan = karusel && i < karusel.jumlah - 1 ? () => karusel.geser(1) : null;
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-ms-line bg-ms-surface">
      <PemutarKartu ytId={youtubeId} poster={`https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`} judul={title} jernih panahKiri={kiri} panahKanan={kanan} />
      <Link href={`/video/${slug}`} className="group block p-5">
        <h3 className="font-serif text-base font-bold leading-snug text-ms-cream group-hover:text-ms-gold">{title}</h3>
        <p className="mt-2 text-sm text-ms-gold">{tanggalTeks}</p>
      </Link>
    </div>
  );
}
