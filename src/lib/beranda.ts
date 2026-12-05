// PAKET-51: pengaturan susunan beranda dari CMS (Artikel Pilihan, Artikel Terbaru, Video Pilihan).
// Nilai yang tidak sah dibersihkan; bila belum pernah disimpan, tampilan sama seperti sebelumnya.
import { getSetting } from "./pengaturan";

export type Beranda = {
  pilihanUtama: number | null; // id artikel sorotan (kiri); null = otomatis
  pilihanSamping: number[]; // id artikel daftar kanan, berurutan; kosong = otomatis
  pilihanAwal: number; // berapa artikel di daftar kanan yang tampil sebelum "Lihat Lainnya"
  terbaruTampil: number; // 1-5 artikel terlihat sekaligus
  terbaruJumlah: number; // total artikel di baris Artikel Terbaru (bisa digeser)
  videoTampil: number; // 1-5 video terlihat sekaligus
  videoJumlah: number; // total video di Video Pilihan (bisa digeser)
};

export const BERANDA_DEFAULT: Beranda = {
  pilihanUtama: null, pilihanSamping: [], pilihanAwal: 3,
  terbaruTampil: 3, terbaruJumlah: 3, videoTampil: 3, videoJumlah: 3,
};

export const BATAS_JUMLAH = 500; // pengaman: jumlah sangat besar memperberat halaman beranda

const bulat = (v: unknown, min: number, maks: number, def: number) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(maks, Math.max(min, n)) : def;
};
const idOk = (v: unknown) => (Number.isInteger(Number(v)) && Number(v) > 0 && v !== "" && v !== null ? Number(v) : null);

export function bersihkanBeranda(raw: unknown): Beranda {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const d = BERANDA_DEFAULT;
  const samping = Array.isArray(r.pilihanSamping)
    ? [...new Set(r.pilihanSamping.map(idOk).filter((x): x is number => x !== null))].slice(0, 100)
    : [];
  return {
    pilihanUtama: idOk(r.pilihanUtama),
    pilihanSamping: samping,
    pilihanAwal: bulat(r.pilihanAwal, 1, 20, d.pilihanAwal),
    terbaruTampil: bulat(r.terbaruTampil, 1, 5, d.terbaruTampil),
    terbaruJumlah: bulat(r.terbaruJumlah, 1, BATAS_JUMLAH, d.terbaruJumlah),
    videoTampil: bulat(r.videoTampil, 1, 5, d.videoTampil),
    videoJumlah: bulat(r.videoJumlah, 1, BATAS_JUMLAH, d.videoJumlah),
  };
}

export async function getBeranda(): Promise<Beranda> {
  return bersihkanBeranda(await getSetting<unknown>("beranda", null));
}
