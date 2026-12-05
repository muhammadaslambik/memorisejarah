// PAKET-55: ubah alamat halaman situs menjadi alamat penyunting di CMS (dipakai Pratinjau & Editor saat sebuah bagian diklik).
import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db, posts, videos, images, categories, redaksi } from "@/db";
import { getCurrentUser, isReviewer } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const me = await getCurrentUser();
  if (!me || !isReviewer(me.role)) return NextResponse.json({ url: null }, { status: 401 });
  const jalur = (req.nextUrl.searchParams.get("path") ?? "/").split("#")[0].split("?")[0];
  const bagian = jalur.split("/").filter(Boolean).map((x) => { try { return decodeURIComponent(x); } catch { return x; } });
  const d = db();
  const ke = (url: string) => NextResponse.json({ url });

  if (bagian.length === 0) return ke("/admin/beranda");
  const [a, b, c, e] = bagian;
  try {
    if (a === "artikel") {
      if (!b) return ke("/admin/halaman#artikel");
      const [r] = await d.select({ id: posts.id }).from(posts).where(eq(posts.slug, b)).limit(1);
      return ke(r ? `/admin/artikel/${r.id}` : "/admin/artikel");
    }
    if (bagian.length === 4 && /^\d{4}$/.test(a)) { // alamat lama: /tahun/bulan/hari/slug
      const [r] = await d.select({ id: posts.id }).from(posts).where(eq(posts.slug, e)).limit(1);
      return ke(r ? `/admin/artikel/${r.id}` : "/admin/artikel");
    }
    if (a === "video") {
      if (!b) return ke("/admin/halaman#video");
      const [r] = await d.select({ id: videos.id }).from(videos).where(eq(videos.slug, b)).limit(1);
      return ke(r ? `/admin/video?edit=${r.id}` : "/admin/video");
    }
    if (a === "gambar") {
      if (!b) return ke("/admin/halaman#gambar");
      const [r] = await d.select({ id: images.id }).from(images).where(eq(images.slug, b)).limit(1);
      return ke(r ? `/admin/gambar?edit=${r.id}` : "/admin/gambar");
    }
    if (a === "kategori") {
      const [r] = b ? await d.select({ id: categories.id }).from(categories).where(eq(categories.slug, b)).limit(1) : [];
      return ke(r ? `/admin/kategori?edit=${r.id}` : "/admin/kategori");
    }
    if (a === "pustaka") return ke("/admin/pustaka");
    if (a === "agenda") return ke(b ? "/admin/agenda" : "/admin/halaman#agenda");
    if (a === "informasi") return ke("/admin/informasi");
    if (a === "cari") return ke("/admin/halaman#cari");
    if (a === "privasi") return ke("/admin/situs");
    if (a === "penulis") return ke("/admin/redaksi");
    if (a === "tentang") {
      if (b === "redaksi") {
        if (!c) return ke("/admin/halaman#redaksi");
        const [r] = await d.select({ id: redaksi.id }).from(redaksi).where(eq(redaksi.slug, c)).limit(1);
        return ke(r ? `/admin/redaksi?edit=${r.id}` : "/admin/redaksi");
      }
      return ke("/admin/tentang");
    }
    if (bagian.length === 1) { // profil redaksi: /nama-anggota
      const [r] = await d.select({ id: redaksi.id }).from(redaksi).where(eq(redaksi.slug, a)).limit(1);
      if (r) return ke(`/admin/redaksi?edit=${r.id}`);
    }
  } catch {
    /* jatuh ke bawaan */
  }
  return ke("/admin/halaman");
}
