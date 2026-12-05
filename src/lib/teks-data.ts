// PAKET-56: data teks yang bisa diedit (murni, tanpa impor server) agar aman dipakai di komponen klien seperti Pratinjau & Editor.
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
