// PAKET-3C2
import { getTeksHalaman } from "@/lib/teks-halaman";
import Link from "next/link";
import { getPustaka } from "@/lib/pengaturan";
import { PustakaViewer } from "@/components/content/PustakaViewer";
import { driveSiap } from "@/lib/drive";

export const metadata = { title: "Pustaka" };

export default async function Pustaka({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  const th = await getTeksHalaman("pustaka");
  const { f } = await searchParams;
  const pustaka = await getPustaka();
  return (
    <div className="-mb-16 min-h-[70vh] bg-ms-bg pb-24 text-ms-cream">
      <section className="hp-mepet mx-auto max-w-[90rem] px-1 pt-12 sm:px-6 md:px-10 lg:px-16">
        <h1 data-teks="halaman.pustaka.judul" className="font-serif text-2xl sm:text-4xl font-bold md:text-5xl">{th.judul}</h1>
        <p data-teks="halaman.pustaka.deskripsi" className="mt-3 max-w-2xl text-ms-cream/70">{th.deskripsi}</p>
        <div className="mt-8"><PustakaViewer folders={pustaka} awal={f ?? ""} drive={driveSiap()} /></div>
        <p className="mt-10 text-sm text-ms-cream/70">
          Mencari foto dan lukisan yang tayang di situs ini? <Link href="/gambar" className="text-ms-gold">Buka Galeri Gambar &rarr;</Link>
        </p>
      </section>
    </div>
  );
}