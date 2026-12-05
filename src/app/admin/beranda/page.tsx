// PAKET-51: pengaturan susunan beranda (Artikel Pilihan, Artikel Terbaru, Video Pilihan)
import { desc, eq } from "drizzle-orm";
import { db, posts } from "@/db";
import Link from "next/link";
import { PageHeader } from "@/components/admin/PageHeader";
import { PilihArtikel, type OpsiArtikel } from "@/components/admin/PilihArtikel";
import { requireReviewer } from "@/lib/auth";
import { getBeranda, BATAS_JUMLAH, BAGIAN_LABEL, TEKS_KELOMPOK, TEKS_DEFAULT } from "@/lib/beranda";
import { UrutanBagian } from "@/components/admin/UrutanBagian";
import { saveBeranda, resetBeranda } from "@/lib/beranda-actions";

export const dynamic = "force-dynamic";

const tgl = (d: Date | null) => (d ? d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" }) : "");

export default async function AdminBeranda({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  await requireReviewer();
  const { ok } = await searchParams;
  const [b, rows] = await Promise.all([
    getBeranda(),
    db().select({ id: posts.id, title: posts.title, publishedAt: posts.publishedAt }).from(posts).where(eq(posts.status, "published")).orderBy(desc(posts.publishedAt)),
  ]);
  const semua: OpsiArtikel[] = rows.map((r) => ({ id: r.id, title: r.title, tanggal: tgl(r.publishedAt) }));
  const ada = new Set(semua.map((a) => a.id));
  const input = "mt-1 w-full";
  const tampil = [1, 2, 3, 4, 5];
  return (
    <div className="max-w-3xl">
      <PageHeader ikon="dashboard" judul="Susunan Beranda" deskripsi={<>Atur Artikel Pilihan, Artikel Terbaru, dan Video Pilihan di halaman depan. Yang dikosongkan memakai pilihan otomatis.</>} />
      {ok === "1" && <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">Perubahan disimpan.</p>}
      {ok === "reset" && <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">Susunan beranda dikembalikan ke bawaan.</p>}
      <form action={saveBeranda} className="mt-6 space-y-5">
        <fieldset className="space-y-3 rounded-xl bg-white/70 p-5">
          <legend className="px-1 text-sm font-medium">Urutan dan tampilan bagian</legend>
          <p className="a-muted text-xs">Centang untuk menampilkan, panah untuk mengatur urutan dari atas ke bawah.</p>
          <UrutanBagian awal={b.urutan} sembunyiAwal={b.sembunyi} label={BAGIAN_LABEL} />
        </fieldset>

        <fieldset id="hero" className="space-y-3 rounded-xl bg-white/70 p-5">
          <legend className="px-1 text-sm font-medium">Hero (geser besar di atas)</legend>
          <div className="text-sm">
            <p>Artikel hero (urutan bisa diatur)</p>
            <PilihArtikel nama="heroPilihan" semua={semua} awal={b.heroPilihan.filter((i) => ada.has(i))} banyak />
          </div>
          <label className="block text-sm">Jumlah hero otomatis (bila daftar di atas kosong)
            <input name="heroJumlah" type="number" min={1} max={50} step={1} defaultValue={b.heroJumlah ?? ""} placeholder="Ikut Pengaturan Situs" className={input} />
          </label>
          <p className="a-muted text-xs">Otomatis = artikel bertanda pilihan dahulu, lalu yang terbaru.</p>
        </fieldset>

        <fieldset id="pilihan" className="space-y-4 rounded-xl bg-white/70 p-5">
          <legend className="px-1 text-sm font-medium">Artikel Pilihan</legend>
          <div className="text-sm">
            <p>Artikel sorotan (kolom kiri yang besar)</p>
            <PilihArtikel nama="pilihanUtama" semua={semua} awal={b.pilihanUtama && ada.has(b.pilihanUtama) ? [b.pilihanUtama] : []} />
          </div>
          <div className="text-sm">
            <p>Daftar di kolom kanan (urutan bisa diatur, jumlah bebas)</p>
            <PilihArtikel nama="pilihanSamping" semua={semua} awal={b.pilihanSamping.filter((i) => ada.has(i))} banyak />
          </div>
          <label className="block text-sm">Jumlah artikel kanan yang langsung tampil
            <input name="pilihanAwal" type="number" min={1} max={20} step={1} defaultValue={b.pilihanAwal} className={input} />
          </label>
          <p className="a-muted text-xs">Artikel di daftar kanan selebihnya muncul lewat tombol &quot;Lihat Lainnya&quot;, dalam kolom yang bisa digulir.</p>
        </fieldset>

        <fieldset id="terbaru" className="space-y-3 rounded-xl bg-white/70 p-5">
          <legend className="px-1 text-sm font-medium">Artikel Terbaru (baris atas)</legend>
          <label className="block text-sm">Artikel yang terlihat sekaligus
            <select name="terbaruTampil" defaultValue={b.terbaruTampil} className={input}>
              {tampil.map((n) => <option key={n} value={n}>{n} artikel</option>)}
            </select>
          </label>
          <label className="block text-sm">Jumlah seluruh artikel di baris ini (tanpa batas tetap, maksimal {BATAS_JUMLAH})
            <input name="terbaruJumlah" type="number" min={1} max={BATAS_JUMLAH} step={1} defaultValue={b.terbaruJumlah} className={input} />
          </label>
          <p className="a-muted text-xs">Memakai artikel terbaru. Bila jumlah lebih banyak dari yang terlihat, baris bisa digeser kanan-kiri. Di HP tampil 1 artikel sekaligus, di tablet maksimal 2.</p>
        </fieldset>

        <fieldset id="video" className="space-y-3 rounded-xl bg-white/70 p-5">
          <legend className="px-1 text-sm font-medium">Video Pilihan</legend>
          <label className="block text-sm">Video yang terlihat sekaligus
            <select name="videoTampil" defaultValue={b.videoTampil} className={input}>
              {tampil.map((n) => <option key={n} value={n}>{n} video</option>)}
            </select>
          </label>
          <label className="block text-sm">Jumlah seluruh video di baris ini (maksimal {BATAS_JUMLAH})
            <input name="videoJumlah" type="number" min={1} max={BATAS_JUMLAH} step={1} defaultValue={b.videoJumlah} className={input} />
          </label>
          <p className="a-muted text-xs">Video bertanda pilihan didahulukan, lalu yang terbaru. Video berikutnya tampil di baris &quot;Video Lainnya&quot; di bawahnya.</p>
        </fieldset>

        <fieldset id="teks" className="space-y-4 rounded-xl bg-white/70 p-5">
          <legend className="px-1 text-sm font-medium">Teks judul dan tombol</legend>
          <p className="a-muted text-xs">Kosongkan kolom untuk memakai teks bawaan (ditampilkan sebagai petunjuk abu-abu).</p>
          {TEKS_KELOMPOK.map((g) => (
            <div key={g.judul} className="space-y-2">
              <p className="text-sm font-medium">{g.judul}</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {g.kunci.map(({ k, label }) => (
                  <label key={k} className="block text-sm">{label}
                    <input name={`teks_${k}`} defaultValue={b.teks[k] ?? ""} placeholder={TEKS_DEFAULT[k]} maxLength={120} className={input} />
                  </label>
                ))}
              </div>
            </div>
          ))}
        </fieldset>

        <fieldset className="space-y-2 rounded-xl bg-white/70 p-5 text-sm">
          <legend className="px-1 text-sm font-medium">Isi bagian lain</legend>
          <p><Link href="/admin/informasi" className="a-link">Informasi Pilihan dan Terbaru &rarr;</Link> <span className="a-muted">atur tata letak dan isinya di menu Informasi.</span></p>
          <p><Link href="/admin/agenda" className="a-link">Agenda Kegiatan &rarr;</Link> <span className="a-muted">atur agenda yang tampil di menu Agenda &amp; Program.</span></p>
        </fieldset>

        <div className="flex flex-wrap gap-3">
          <button className="rounded-lg bg-gold px-5 py-2 text-white">Simpan</button>
          <button formAction={resetBeranda} className="a-btn-soft">Kembalikan ke bawaan</button>
        </div>
      </form>
    </div>
  );
}
