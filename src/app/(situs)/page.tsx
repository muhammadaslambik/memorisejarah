// PAKET-2D
// PAKET-51: Artikel Pilihan, Artikel Terbaru, dan Video Pilihan mengikuti pengaturan CMS (/admin/beranda).
import Link from "next/link";
import { desc, eq, inArray, and } from "drizzle-orm";
import { db, posts, categories, users, videos, redaksi } from "@/db";
import { kolomKartu } from "@/lib/kolom";
import { PostCard, tanggal } from "@/components/content/PostCard";
import { PostCardMini } from "@/components/content/PostCardMini";
import { HeroCarousel } from "@/components/home/HeroCarousel";
import { getSitus } from "@/lib/situs";
import { SectionTitle } from "@/components/home/SectionTitle";
import { JudulMelekat } from "@/components/home/JudulMelekat";
import { InformasiBlok } from "@/components/home/InformasiBlok";
import { InformasiTerbaru } from "@/components/home/InformasiTerbaru";
import { AgendaKartu } from "@/components/home/AgendaKartu";
import { VideoStrip } from "@/components/home/VideoStrip";
import { VideoCard } from "@/components/content/VideoCard";
import { KaruselKartu } from "@/components/home/KaruselKartu";
import { VideoCardPutar } from "@/components/content/VideoCardPutar";
import { GrupPemutarInfo } from "@/components/home/PemutarKartu";
import { PilihanSamping } from "@/components/home/PilihanSamping";
import { getBeranda } from "@/lib/beranda";

export const dynamic = "force-dynamic";

const badge = "rounded-full bg-ms-gold px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-ms-bg";
const tombol = "inline-flex items-center gap-2 rounded-full border border-ms-line px-5 py-2.5 text-sm text-ms-cream/80 transition hover:border-ms-gold hover:text-ms-gold";
const wadah = "hp-mepet mx-auto max-w-[90rem] px-1 sm:px-6 md:px-10 lg:px-16";

export default async function Home() {
  const d = db();
  const [situs, cfg] = await Promise.all([getSitus(), getBeranda()]);
  const heroN = Math.min(100, Math.max(1, Math.round(Number(situs.heroJumlah)) || 4));
  const idPilihan = [...new Set([...(cfg.pilihanUtama ? [cfg.pilihanUtama] : []), ...cfg.pilihanSamping])];
  const [hasil, cats, vids, hero, profil, dipilih, otomatis] = await Promise.all([
    d.select({ p: kolomKartu, penulis: users.name }).from(posts).leftJoin(users, eq(posts.authorId, users.id))
      .where(eq(posts.status, "published")).orderBy(desc(posts.publishedAt)).limit(cfg.terbaruJumlah + 10),
    d.select().from(categories),
    d.select().from(videos).where(eq(videos.status, "published")).orderBy(desc(videos.featured), desc(videos.publishedAt)).limit(cfg.videoJumlah + 12),
    d.select({ p: kolomKartu, penulis: users.name }).from(posts).leftJoin(users, eq(posts.authorId, users.id))
      .where(eq(posts.status, "published")).orderBy(desc(posts.featured), desc(posts.publishedAt)).limit(heroN),
    d.select({ userId: redaksi.userId, nama: redaksi.name }).from(redaksi).where(eq(redaksi.aktif, true)).orderBy(redaksi.id).catch(() => []),
    idPilihan.length > 0
      ? d.select(kolomKartu).from(posts).where(and(eq(posts.status, "published"), inArray(posts.id, idPilihan)))
      : Promise.resolve([] as (typeof posts.$inferSelect)[]),
    d.select(kolomKartu).from(posts).where(eq(posts.status, "published")).orderBy(desc(posts.featured), desc(posts.publishedAt)).limit(4),
  ]);
  // PAKET-47: nama penulis = nama profil redaksi (tanpa gelar), sama seperti di halaman artikel; bukan nama akun ("Admin")
  const namaProfil = new Map<number, string>();
  for (const m of profil) if (m.userId != null && !namaProfil.has(m.userId)) namaProfil.set(m.userId, m.nama.split(",")[0].trim());
  const namaPenulis = (authorId: number | null, akun: string | null) => (authorId != null && namaProfil.get(authorId)) || akun || "";
  const rows = hasil.map((r) => ({ ...r.p, penulis: namaPenulis(r.p.authorId, r.penulis) }));
  const namaKat = new Map(cats.map((c) => [c.id, c.name]));
  const kat = (id: number | null) => (id ? namaKat.get(id) ?? "" : "");
  // Artikel Pilihan: sorotan dan daftar kanan dari CMS; bila kosong, otomatis (bertanda pilihan dulu, lalu terbaru)
  const peta = new Map(dipilih.map((p) => [p.id, p]));
  const utama = (cfg.pilihanUtama ? peta.get(cfg.pilihanUtama) : undefined) ?? otomatis[0];
  const sampingCms = cfg.pilihanSamping.map((id) => peta.get(id)).filter((p): p is NonNullable<typeof p> => !!p);
  const samping = sampingCms.length > 0 ? sampingCms : otomatis.filter((p) => p.id !== utama?.id).slice(0, 3);
  const terbaru = rows;
  const baris1 = terbaru.slice(0, cfg.terbaruJumlah);
  const baris2 = terbaru.slice(cfg.terbaruJumlah, cfg.terbaruJumlah + 5);
  const baris3 = terbaru.slice(cfg.terbaruJumlah + 5, cfg.terbaruJumlah + 10);

  if (!utama) {
    return <div className="-mb-16 min-h-[60vh] bg-ms-bg px-5 py-24 text-center text-ms-cream/70">Belum ada artikel.</div>;
  }

  const slides = hero.map((r) => ({
    slug: r.p.slug, title: r.p.title, coverUrl: r.p.coverUrl, kategori: kat(r.p.categoryId),
    tanggal: tanggal(r.p.publishedAt), penulis: namaPenulis(r.p.authorId, r.penulis),
  }));
  const vidAtas = vids.slice(0, cfg.videoJumlah);
  const vidStrip = vids.slice(cfg.videoJumlah);
  const grid5 = "mt-6 grid grid-cols-2 items-start gap-1.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5 max-sm:[&>*:last-child:nth-child(odd)]:hidden"; // di HP: jumlah genap agar kanan-kiri seimbang

  return (
    <div className="-mb-16 min-h-[70vh] bg-ms-bg pb-24 text-ms-cream">
      <section className="mx-auto max-w-[90rem] px-1 pt-4 sm:px-6 sm:pt-6 md:px-10 lg:px-16">
        <HeroCarousel slides={slides} />
      </section>

      <section className={`${wadah} pt-8 sm:pt-14`}>
        <SectionTitle>&#9733; Artikel Pilihan</SectionTitle>
        <div className="mt-6 grid gap-3 sm:gap-6 lg:grid-cols-[1.4fr_1fr]">
          <Link href={`/artikel/${utama.slug}`} className="group grid overflow-hidden rounded-xl border border-ms-line bg-ms-surface md:grid-cols-2">
            <div className="relative min-h-60 bg-ms-bg">
              {utama.coverUrl && <img src={utama.coverUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />}
            </div>
            <div className="flex flex-col justify-center p-6 md:p-8">
              {kat(utama.categoryId) && <span className={`${badge} self-start`}>{kat(utama.categoryId)}</span>}
              <h3 className="mt-4 font-serif text-xl sm:text-2xl font-bold leading-snug group-hover:text-ms-gold">{utama.title}</h3>
              <p className="mt-3 line-clamp-4 text-sm text-ms-cream/70">{utama.excerpt}</p>
              <span className="mt-5 inline-flex items-center gap-2 self-start rounded-full bg-ms-cream px-5 py-2.5 text-sm font-semibold text-ms-bg">
                Baca Selengkapnya &rarr;
              </span>
            </div>
          </Link>
          <PilihanSamping
            awal={cfg.pilihanAwal}
            items={samping.map((p) => ({ id: p.id, slug: p.slug, title: p.title, info: [kat(p.categoryId), tanggal(p.publishedAt)].filter(Boolean).join(" \u2022 ") }))}
          />
        </div>
      </section>

      <section className={`${wadah} pt-8 sm:pt-14`}>
        <SectionTitle>Artikel Terbaru</SectionTitle>
        <div className="mt-6">
          <KaruselKartu tampil={cfg.terbaruTampil}>
            {baris1.map((p) => <PostCard key={p.id} p={p} kategori={kat(p.categoryId)} lebar={cfg.terbaruTampil === 1} />)}
          </KaruselKartu>
        </div>
        {baris2.length > 0 && (
          <>
            <div className="mt-8 sm:mt-12"><SectionTitle>Artikel Terbaru Lainnya</SectionTitle></div>
            <div className={grid5}>{baris2.map((p) => <PostCardMini key={p.id} p={p} kategori={kat(p.categoryId)} />)}</div>
          </>
        )}
        {baris3.length > 0 && (
          <div className={grid5}>{baris3.map((p) => <PostCardMini key={p.id} p={p} kategori={kat(p.categoryId)} />)}</div>
        )}
        <div className="hp-pad mt-8 flex justify-end">
          <Link href="/artikel" className={tombol}>Artikel Lainnya &rarr;</Link>
        </div>
      </section>

      <section className={`${wadah} pt-8 sm:pt-14`}>
        <SectionTitle>Informasi Pilihan</SectionTitle>
        <InformasiBlok />
        <div className="mt-8 sm:mt-12"><SectionTitle>Informasi Terbaru</SectionTitle></div>
        <InformasiTerbaru mode="jalur" />
        <div className="hp-pad mt-8 flex justify-end">
          <Link href="/informasi" className={tombol}>Informasi Lainnya &rarr;</Link>
        </div>
      </section>

      <section className={`${wadah} pt-8 sm:pt-14`}>
        <SectionTitle>Agenda Kegiatan</SectionTitle>
        <AgendaKartu />
        <div className="hp-pad mt-8 flex justify-end">
          <Link href="/agenda" className={tombol}>Agenda Kegiatan Lainnya &rarr;</Link>
        </div>
      </section>

      {vids.length > 0 && (
        <section className={`${wadah} pt-8 sm:pt-14`}>
          {/* PAKET-53: blok Video Pilihan dibungkus sendiri agar judulnya melekat selama blok ini terlihat, lalu ikut menggulir pergi sebelum Video Lainnya */}
          <div>
          <JudulMelekat>Video Pilihan</JudulMelekat>
          {/* PAKET-52: 1 video terlihat = diputar langsung di beranda dan dirapatkan ke garis judul di layar lebar */}
          <div className={cfg.videoTampil === 1 ? "mt-3 xl:-mt-2.5" : "mt-6"}>
            {cfg.videoTampil === 1 ? (
              <GrupPemutarInfo>
                <KaruselKartu tampil={1} batasLebar>
                  {vidAtas.map((v) => <VideoCardPutar key={v.id} slug={v.slug} title={v.title} youtubeId={v.youtubeId} tanggalTeks={tanggal(v.publishedAt)} />)}
                </KaruselKartu>
              </GrupPemutarInfo>
            ) : (
              <KaruselKartu tampil={cfg.videoTampil} batasLebar>
                {vidAtas.map((v) => <VideoCard key={v.id} v={v} />)}
              </KaruselKartu>
            )}
          </div>
          </div>
          {vidStrip.length > 0 && (
            <>
              <div className="mt-8 sm:mt-12"><SectionTitle>Video Lainnya</SectionTitle></div>
              <div className="mt-6"><VideoStrip items={vidStrip.map((v) => ({ slug: v.slug, title: v.title, youtubeId: v.youtubeId }))} /></div>
            </>
          )}
          <div className="hp-pad mt-8 flex justify-end">
            <Link href="/video" className={tombol}>Video Lainnya &rarr;</Link>
          </div>
        </section>
      )}
    </div>
  );
}