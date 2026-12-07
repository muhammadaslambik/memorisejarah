// PAKET-2D
// PAKET-54: urutan, tampil/sembunyi, teks judul/tombol, dan isi hero diatur dari CMS.
// PAKET-51: Artikel Pilihan, Artikel Terbaru, dan Video Pilihan mengikuti pengaturan CMS (/admin/beranda).
import { Fragment } from "react";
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
import { tanggalHari } from "@/lib/tanggal-hari";
import { PilihanSamping } from "@/components/home/PilihanSamping";
import { getBeranda, teksBeranda } from "@/lib/beranda";

export const dynamic = "force-dynamic";

const badge = "rounded-full bg-ms-gold px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-ms-bg";
const tombol = "inline-flex items-center gap-2 rounded-full border border-ms-line px-5 py-2.5 text-sm text-ms-cream/80 transition hover:border-ms-gold hover:text-ms-gold";
const wadah = "hp-mepet mx-auto max-w-[90rem] px-1 sm:px-6 md:px-10 lg:px-16";

export default async function Home() {
  const d = db();
  const [situs, cfg] = await Promise.all([getSitus(), getBeranda()]);
  const heroN = Math.min(100, Math.max(1, Math.round(cfg.heroJumlah ?? Number(situs.heroJumlah)) || 4));
  const idPilihan = [...new Set([...(cfg.pilihanUtama ? [cfg.pilihanUtama] : []), ...cfg.pilihanSamping])];
  const [hasil, cats, vids, heroOtomatis, profil, dipilih, otomatis, heroDipilih] = await Promise.all([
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
    cfg.heroPilihan.length > 0
      ? d.select({ p: kolomKartu, penulis: users.name }).from(posts).leftJoin(users, eq(posts.authorId, users.id))
          .where(and(eq(posts.status, "published"), inArray(posts.id, cfg.heroPilihan)))
      : Promise.resolve([] as { p: typeof posts.$inferSelect; penulis: string | null }[]),
  ]);
  // Hero: pilihan CMS (berurutan); bila kosong atau tidak ada yang terbit, otomatis
  const petaHero = new Map(heroDipilih.map((h) => [h.p.id, h]));
  const heroCms = cfg.heroPilihan.map((id) => petaHero.get(id)).filter((h): h is NonNullable<typeof h> => !!h);
  const hero = heroCms.length > 0 ? heroCms : heroOtomatis;
  const T = (k: Parameters<typeof teksBeranda>[1]) => teksBeranda(cfg, k);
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

  // PAKET-54: bagian beranda dirender menurut urutan dan tampil/sembunyi dari CMS
  const bagian: Record<(typeof cfg.urutan)[number], React.ReactNode> = {
    hero: (
      <section data-bagian="Hero" data-edit="/admin/beranda#hero" className="mx-auto max-w-[90rem] px-1 pt-4 sm:px-6 sm:pt-6 md:px-10 lg:px-16">
        <HeroCarousel slides={slides} />
      </section>
    ),
    pilihan: (
      <section data-bagian="Artikel Pilihan" data-edit="/admin/beranda#pilihan" className={`${wadah} pt-8 sm:pt-14`}>
        <SectionTitle teks="beranda.pilihanJudul">{T("pilihanJudul")}</SectionTitle>
        <div className="mt-6 grid gap-3 sm:gap-6 lg:grid-cols-[1.4fr_1fr]">
          <Link href={`/artikel/${utama.slug}`} className="group grid overflow-hidden rounded-xl border border-ms-line bg-ms-surface md:grid-cols-2">
            <div className="relative min-h-60 bg-ms-bg">
              {utama.coverUrl && <img src={utama.coverUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />}
            </div>
            <div className="flex flex-col justify-center p-6 md:p-8">
              {kat(utama.categoryId) && <span className={`${badge} self-start`}>{kat(utama.categoryId)}</span>}
              <h3 className="mt-4 font-serif text-xl sm:text-2xl font-bold leading-snug group-hover:text-ms-gold">{utama.title}</h3>
              <p className="mt-3 line-clamp-4 text-sm text-ms-cream/70">{utama.excerpt}</p>
              <span data-teks="beranda.pilihanBaca" className="mt-5 inline-flex items-center gap-2 self-start rounded-full bg-ms-cream px-5 py-2.5 text-sm font-semibold text-ms-bg">
                {T("pilihanBaca")}
              </span>
            </div>
          </Link>
          <PilihanSamping
            awal={cfg.pilihanAwal} lihat={T("pilihanLihat")} sembunyi={T("pilihanSembunyi")}
            items={samping.map((p) => ({ id: p.id, slug: p.slug, title: p.title, info: [kat(p.categoryId), tanggal(p.publishedAt)].filter(Boolean).join(" \u2022 ") }))}
          />
        </div>
      </section>
    ),
    terbaru: (
      <section data-bagian="Artikel Terbaru" data-edit="/admin/beranda#terbaru" className={`${wadah} pt-8 sm:pt-14`}>
        <SectionTitle teks="beranda.terbaruJudul">{T("terbaruJudul")}</SectionTitle>
        <div className="mt-6">
          <KaruselKartu tampil={cfg.terbaruTampil}>
            {baris1.map((p) => <PostCard key={p.id} p={p} kategori={kat(p.categoryId)} lebar={cfg.terbaruTampil === 1} />)}
          </KaruselKartu>
        </div>
        {baris2.length > 0 && (
          <>
            <div className="mt-8 sm:mt-12"><SectionTitle teks="beranda.terbaruLainnyaJudul">{T("terbaruLainnyaJudul")}</SectionTitle></div>
            <div className={grid5}>{baris2.map((p) => <PostCardMini key={p.id} p={p} kategori={kat(p.categoryId)} />)}</div>
          </>
        )}
        {baris3.length > 0 && (
          <div className={grid5}>{baris3.map((p) => <PostCardMini key={p.id} p={p} kategori={kat(p.categoryId)} />)}</div>
        )}
        <div className="hp-pad mt-8 flex justify-end">
          <Link href="/artikel" className={tombol} data-teks="beranda.terbaruTombol">{T("terbaruTombol")}</Link>
        </div>
      </section>
    ),
    informasi: (
      <section data-bagian="Informasi" data-edit="/admin/informasi" className={`${wadah} pt-8 sm:pt-14`}>
        <SectionTitle teks="beranda.informasiPilihanJudul">{T("informasiPilihanJudul")}</SectionTitle>
        <InformasiBlok />
        <div className="mt-8 sm:mt-12"><SectionTitle teks="beranda.informasiTerbaruJudul">{T("informasiTerbaruJudul")}</SectionTitle></div>
        <InformasiTerbaru mode="jalur" />
        <div className="hp-pad mt-8 flex justify-end">
          <Link href="/informasi" className={tombol} data-teks="beranda.informasiTombol">{T("informasiTombol")}</Link>
        </div>
      </section>
    ),
    agenda: (
      <section data-bagian="Agenda Kegiatan" data-edit="/admin/agenda" className={`${wadah} pt-8 sm:pt-14`}>
        <SectionTitle teks="beranda.agendaJudul">{T("agendaJudul")}</SectionTitle>
        <AgendaKartu />
        <div className="hp-pad mt-8 flex justify-end">
          <Link href="/agenda" className={tombol} data-teks="beranda.agendaTombol">{T("agendaTombol")}</Link>
        </div>
      </section>
    ),
    video: (
      vids.length > 0 ? (
        <section data-bagian="Video" data-edit="/admin/beranda#video" className={`${wadah} pt-8 sm:pt-14`}>
          {/* PAKET-54: hanya saat 1 video terlihat, tombol judul melekat (garisnya ikut menggulir); 2 video atau lebih: judul menggulir biasa */}
          <div className="relative">
          {cfg.videoTampil === 1 ? <JudulMelekat teks="beranda.videoPilihanJudul">{T("videoPilihanJudul")}</JudulMelekat> : <SectionTitle teks="beranda.videoPilihanJudul">{T("videoPilihanJudul")}</SectionTitle>}
          {/* PAKET-52: 1 video terlihat = diputar langsung di beranda dan dirapatkan ke garis judul di layar lebar */}
          <div className={cfg.videoTampil === 1 ? "mt-6 xl:-mt-11" : "mt-6"}>
            {cfg.videoTampil === 1 ? (
              <GrupPemutarInfo>
                <KaruselKartu tampil={1} batasLebar tanpaPanah>
                  {vidAtas.map((v) => <VideoCardPutar key={v.id} slug={v.slug} title={v.title} youtubeId={v.youtubeId} tanggalTeks={tanggalHari(v.publishedAt)} />)}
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
              <div className="mt-8 sm:mt-12"><SectionTitle teks="beranda.videoLainnyaJudul">{T("videoLainnyaJudul")}</SectionTitle></div>
              <div className="mt-6"><VideoStrip items={vidStrip.map((v) => ({ slug: v.slug, title: v.title, youtubeId: v.youtubeId }))} /></div>
            </>
          )}
          <div className="hp-pad mt-8 flex justify-end">
            <Link href="/video" className={tombol} data-teks="beranda.videoTombol">{T("videoTombol")}</Link>
          </div>
        </section>
      ) : null
    ),
  };

  return (
    <div className="-mb-16 min-h-[70vh] bg-ms-bg pb-24 text-ms-cream">
      {cfg.urutan.filter((id) => !cfg.sembunyi.includes(id)).map((id) => <Fragment key={id}>{bagian[id]}</Fragment>)}
    </div>
  );
}
