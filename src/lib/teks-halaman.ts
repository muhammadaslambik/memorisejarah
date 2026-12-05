// PAKET-55: judul dan keterangan halaman daftar (Gambar, Video, Agenda, dan seterusnya) bisa diubah dari CMS (menu Teks Halaman).
import { getSetting } from "./pengaturan";

export const HALAMAN_TEKS = [
  { id: "artikel", label: "Artikel (semua artikel)", judul: "Semua Artikel", deskripsi: "Kisah, tokoh, dan peristiwa yang membentuk hari ini." },
  { id: "gambar", label: "Gambar", judul: "Gambar", deskripsi: "Foto, lukisan, dan arsip visual dari perjalanan sejarah." },
  { id: "video", label: "Video", judul: "Video", deskripsi: "Diskusi, dokumenter, dan kisah sejarah dalam bentuk video." },
  { id: "agenda", label: "Agenda Kegiatan", judul: "Agenda Kegiatan", deskripsi: "Program diskusi, podcast, penelitian lapangan, dan film dokumenter dari Memori Sejarah." },
  { id: "informasi", label: "Informasi", judul: "Informasi", deskripsi: "Kumpulan informasi terkait kegiatan Memori Sejarah." },
  { id: "pustaka", label: "Pustaka", judul: "Pustaka", deskripsi: "Karya sejarah memerlukan referensi yang akurat dan dapat dipertanggungjawabkan. Berikut koleksi sumber yang kami kumpulkan." },
  { id: "redaksi", label: "Susunan Redaksi", judul: "Susunan Redaksi", deskripsi: "Klik nama untuk melihat profil anggota." },
  { id: "cari", label: "Pencarian", judul: "Pencarian", deskripsi: "" },
] as const;
export type IdHalaman = (typeof HALAMAN_TEKS)[number]["id"];
export type TeksHalaman = Partial<Record<IdHalaman, { judul?: string; deskripsi?: string }>>;

export const bersihkanTeksHalaman = (raw: unknown): TeksHalaman => {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, { judul?: unknown; deskripsi?: unknown } | undefined>;
  const hasil: TeksHalaman = {};
  for (const h of HALAMAN_TEKS) {
    const judul = typeof r[h.id]?.judul === "string" ? (r[h.id]!.judul as string).trim().slice(0, 150) : "";
    const deskripsi = typeof r[h.id]?.deskripsi === "string" ? (r[h.id]!.deskripsi as string).trim().slice(0, 600) : "";
    const o: { judul?: string; deskripsi?: string } = {};
    if (judul && judul !== h.judul) o.judul = judul;
    if (deskripsi && deskripsi !== h.deskripsi) o.deskripsi = deskripsi;
    if (o.judul || o.deskripsi) hasil[h.id] = o;
  }
  return hasil;
};

export async function getTeksHalaman(id: IdHalaman): Promise<{ judul: string; deskripsi: string }> {
  const bawaan = HALAMAN_TEKS.find((h) => h.id === id)!;
  const simpan = bersihkanTeksHalaman(await getSetting<unknown>("teksHalaman", null).catch(() => null));
  return { judul: simpan[id]?.judul || bawaan.judul, deskripsi: simpan[id]?.deskripsi || bawaan.deskripsi };
}

export async function getSemuaTeksHalaman(): Promise<TeksHalaman> {
  return bersihkanTeksHalaman(await getSetting<unknown>("teksHalaman", null).catch(() => null));
}
