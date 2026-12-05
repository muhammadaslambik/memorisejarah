// PAKET-4A
// PAKET-46: 20 gambar per halaman + penanda "(halaman/total)" di tengah antara tombol Sebelumnya dan Berikutnya.
import { getTeksHalaman } from "@/lib/teks-halaman";
import Link from "next/link";
import { desc, eq, sql } from "drizzle-orm";
import { db, images } from "@/db";
import { GambarCard } from "@/components/content/GambarCard";

export const dynamic = "force-dynamic";
export const metadata = { title: "Gambar" };
const PER_PAGE = 20;

export default async function Gambar({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const th = await getTeksHalaman("gambar");
  const page = Math.max(1, Number((await searchParams).page) || 1);
  const [{ jumlah }] = await db().select({ jumlah: sql<number>`count(*)` }).from(images).where(eq(images.status, "published"));
  const totalHalaman = Math.max(1, Math.ceil(Number(jumlah) / PER_PAGE));
  const rows = await db().select().from(images).where(eq(images.status, "published"))
    .orderBy(desc(images.publishedAt)).limit(PER_PAGE + 1).offset((page - 1) * PER_PAGE);
  const tampil = rows.slice(0, PER_PAGE);
  const hasNext = rows.length > PER_PAGE;
  const href = (n: number) => (n === 1 ? "/gambar" : `/gambar?page=${n}`);
  const tombol = "inline-flex items-center gap-2 rounded-full border border-ms-line px-5 py-2.5 text-sm text-ms-cream/80 transition hover:border-ms-gold hover:text-ms-gold";
  return (
    <div className="-mb-16 min-h-[70vh] bg-ms-bg pb-24 text-ms-cream">
      <section className="hp-mepet mx-auto max-w-[90rem] px-1 pt-12 sm:px-6 md:px-10 lg:px-16">
        <h1 data-teks="halaman.gambar.judul" className="font-serif text-2xl sm:text-4xl font-bold md:text-5xl">{th.judul}</h1>
        <p data-teks="halaman.gambar.deskripsi" className="mt-3 max-w-2xl text-ms-cream/70">{th.deskripsi}</p>
        {tampil.length > 0 ? (
          <div className="mt-5 grid grid-cols-2 sm:mt-8 items-start gap-1.5 max-sm:[&>*:last-child:nth-child(odd)]:col-span-2 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
            {tampil.map((g) => <GambarCard key={g.id} g={g} />)}
          </div>
        ) : (
          <p className="mt-10 text-ms-cream/60">Belum ada gambar.</p>
        )}
        {(page > 1 || hasNext) && (
          <div className="mt-10 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
            <div className="justify-self-start">
              {page > 1 && <Link href={href(page - 1)} className={tombol}>&larr; Sebelumnya</Link>}
            </div>
            <span className="text-sm tabular-nums text-ms-cream/70" aria-label={`Halaman ${page} dari ${totalHalaman}`}>({page}/{totalHalaman})</span>
            <div className="justify-self-end">
              {hasNext && <Link href={href(page + 1)} className={tombol}>Berikutnya &rarr;</Link>}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}