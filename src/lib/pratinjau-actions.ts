// PAKET-56: simpan perubahan teks dari Pratinjau & Editor (judul/tombol beranda dan judul/keterangan halaman)
"use server";
import { revalidatePath } from "next/cache";
import { requireReviewer } from "./auth";
import { getSetting, setSetting } from "./pengaturan";
import { bersihkanBeranda } from "./beranda";
import { bersihkanTeksHalaman } from "./teks-halaman";
import { TEKS_DEFAULT, HALAMAN_TEKS } from "./teks-data";

export async function simpanTeks(ubahan: Record<string, string>): Promise<{ ok: boolean; jumlah: number }> {
  await requireReviewer();
  const beranda = bersihkanBeranda(await getSetting<unknown>("beranda", null));
  const halaman = bersihkanTeksHalaman(await getSetting<unknown>("teksHalaman", null)) as Record<string, { judul?: string; deskripsi?: string }>;
  let jumlah = 0;
  let adaBeranda = false;
  let adaHalaman = false;
  for (const [kunci, nilaiMentah] of Object.entries(ubahan ?? {})) {
    const nilai = String(nilaiMentah ?? "").replace(/\s+/g, " ").trim().slice(0, 600);
    const [a, b, c] = kunci.split(".");
    if (a === "beranda" && b in TEKS_DEFAULT) {
      const k = b as keyof typeof TEKS_DEFAULT;
      if (nilai && nilai !== TEKS_DEFAULT[k]) beranda.teks[k] = nilai.slice(0, 120); else delete beranda.teks[k];
      adaBeranda = true; jumlah++;
    } else if (a === "halaman" && HALAMAN_TEKS.some((h) => h.id === b) && (c === "judul" || c === "deskripsi")) {
      const h = HALAMAN_TEKS.find((x) => x.id === b)!;
      const cur = { ...(halaman[b] ?? {}) };
      if (nilai && nilai !== (c === "judul" ? h.judul : h.deskripsi)) cur[c] = nilai; else delete cur[c];
      halaman[b] = cur;
      adaHalaman = true; jumlah++;
    }
  }
  if (adaBeranda) await setSetting("beranda", beranda);
  if (adaHalaman) await setSetting("teksHalaman", bersihkanTeksHalaman(halaman));
  if (jumlah > 0) revalidatePath("/", "layout");
  return { ok: true, jumlah };
}
