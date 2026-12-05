// PAKET-55: simpan teks judul/keterangan halaman daftar
"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireReviewer } from "./auth";
import { setSetting } from "./pengaturan";
import { HALAMAN_TEKS, bersihkanTeksHalaman } from "./teks-halaman";

export async function saveTeksHalaman(fd: FormData) {
  await requireReviewer();
  const mentah: Record<string, { judul: string; deskripsi: string }> = {};
  for (const h of HALAMAN_TEKS) mentah[h.id] = { judul: String(fd.get(`judul_${h.id}`) ?? ""), deskripsi: String(fd.get(`deskripsi_${h.id}`) ?? "") };
  await setSetting("teksHalaman", bersihkanTeksHalaman(mentah));
  revalidatePath("/", "layout");
  redirect("/admin/halaman?ok=1");
}
