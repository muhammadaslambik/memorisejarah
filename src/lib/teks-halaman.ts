// PAKET-55: judul dan keterangan halaman daftar (Gambar, Video, Agenda, dan seterusnya) bisa diubah dari CMS (menu Teks Halaman).
import { getSetting } from "./pengaturan";
import { HALAMAN_TEKS } from "./teks-data";

export { HALAMAN_TEKS };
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
