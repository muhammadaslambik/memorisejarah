// PAKET-51: pengaturan susunan beranda dari CMS (Artikel Pilihan, Artikel Terbaru, Video Pilihan).
// Nilai yang tidak sah dibersihkan; bila belum pernah disimpan, tampilan sama seperti sebelumnya.
import { getSetting } from "./pengaturan";

// PAKET-54: seluruh bagian beranda bisa diatur dari CMS: urutan, tampil/sembunyi, teks judul dan tombol, serta isi hero.
export const BAGIAN = ["hero", "pilihan", "terbaru", "informasi", "agenda", "video"] as const;
export type Bagian = (typeof BAGIAN)[number];
export const BAGIAN_LABEL: Record<Bagian, string> = {
  hero: "Hero (geser besar di atas)", pilihan: "Artikel Pilihan", terbaru: "Artikel Terbaru",
  informasi: "Informasi", agenda: "Agenda Kegiatan", video: "Video",
};

// teks bawaan; yang dikosongkan di CMS memakai teks ini
export const TEKS_DEFAULT = {
  pilihanJudul: "\u2605 Artikel Pilihan", pilihanBaca: "Baca Selengkapnya \u2192", pilihanLihat: "Lihat Lainnya", pilihanSembunyi: "Sembunyikan",
  terbaruJudul: "Artikel Terbaru", terbaruLainnyaJudul: "Artikel Terbaru Lainnya", terbaruTombol: "Artikel Lainnya \u2192",
  informasiPilihanJudul: "Informasi Pilihan", informasiTerbaruJudul: "Informasi Terbaru", informasiTombol: "Informasi Lainnya \u2192",
  agendaJudul: "Agenda Kegiatan", agendaTombol: "Agenda Kegiatan Lainnya \u2192",
  videoPilihanJudul: "Video Pilihan", videoLainnyaJudul: "Video Lainnya", videoTombol: "Video Lainnya \u2192",
} as const;
export type TeksKey = keyof typeof TEKS_DEFAULT;
export const TEKS_KELOMPOK: { judul: string; kunci: { k: TeksKey; label: string }[] }[] = [
  { judul: "Artikel Pilihan", kunci: [{ k: "pilihanJudul", label: "Judul bagian" }, { k: "pilihanBaca", label: "Tombol pada sorotan" }, { k: "pilihanLihat", label: "Tombol daftar kanan (buka)" }, { k: "pilihanSembunyi", label: "Tombol daftar kanan (tutup)" }] },
  { judul: "Artikel Terbaru", kunci: [{ k: "terbaruJudul", label: "Judul baris atas" }, { k: "terbaruLainnyaJudul", label: "Judul baris di bawahnya" }, { k: "terbaruTombol", label: "Tombol ke semua artikel" }] },
  { judul: "Informasi", kunci: [{ k: "informasiPilihanJudul", label: "Judul Informasi Pilihan" }, { k: "informasiTerbaruJudul", label: "Judul Informasi Terbaru" }, { k: "informasiTombol", label: "Tombol ke semua informasi" }] },
  { judul: "Agenda Kegiatan", kunci: [{ k: "agendaJudul", label: "Judul bagian" }, { k: "agendaTombol", label: "Tombol ke semua agenda" }] },
  { judul: "Video", kunci: [{ k: "videoPilihanJudul", label: "Judul Video Pilihan" }, { k: "videoLainnyaJudul", label: "Judul baris video kecil" }, { k: "videoTombol", label: "Tombol ke semua video" }] },
];

export type Beranda = {
  heroPilihan: number[]; // id artikel hero, berurutan; kosong = otomatis (bertanda pilihan, lalu terbaru)
  heroJumlah: number | null; // jumlah hero otomatis; null = ikut Pengaturan Situs
  urutan: Bagian[]; // urutan bagian di beranda
  sembunyi: Bagian[]; // bagian yang disembunyikan
  teks: Partial<Record<TeksKey, string>>; // teks buatan sendiri (menimpa bawaan)
  pilihanUtama: number | null; // id artikel sorotan (kiri); null = otomatis
  pilihanSamping: number[]; // id artikel daftar kanan, berurutan; kosong = otomatis
  pilihanAwal: number; // berapa artikel di daftar kanan yang tampil sebelum "Lihat Lainnya"
  terbaruTampil: number; // 1-5 artikel terlihat sekaligus
  terbaruJumlah: number; // total artikel di baris Artikel Terbaru (bisa digeser)
  videoTampil: number; // 1-5 video terlihat sekaligus
  videoJumlah: number; // total video di Video Pilihan (bisa digeser)
};

export const BERANDA_DEFAULT: Beranda = {
  heroPilihan: [], heroJumlah: null, urutan: [...BAGIAN], sembunyi: [], teks: {},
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
  const urutanIn = Array.isArray(r.urutan) ? (r.urutan as unknown[]).filter((x): x is Bagian => (BAGIAN as readonly unknown[]).includes(x)) : [];
  const urutan = [...new Set([...urutanIn, ...BAGIAN])] as Bagian[];
  const sembunyi = Array.isArray(r.sembunyi) ? [...new Set((r.sembunyi as unknown[]).filter((x): x is Bagian => (BAGIAN as readonly unknown[]).includes(x)))] : [];
  const teks: Partial<Record<TeksKey, string>> = {};
  const tIn = (r.teks && typeof r.teks === "object" ? r.teks : {}) as Record<string, unknown>;
  for (const k of Object.keys(TEKS_DEFAULT) as TeksKey[]) {
    const v = typeof tIn[k] === "string" ? (tIn[k] as string).trim().slice(0, 120) : "";
    if (v && v !== TEKS_DEFAULT[k]) teks[k] = v;
  }
  const heroPilihan = Array.isArray(r.heroPilihan) ? [...new Set(r.heroPilihan.map(idOk).filter((x): x is number => x !== null))].slice(0, 50) : [];
  return {
    heroPilihan, urutan, sembunyi, teks,
    heroJumlah: r.heroJumlah === null || r.heroJumlah === undefined || r.heroJumlah === "" ? null : bulat(r.heroJumlah, 1, 50, 4),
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

export const teksBeranda = (cfg: Beranda, k: TeksKey) => cfg.teks[k] || TEKS_DEFAULT[k];
