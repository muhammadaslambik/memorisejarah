// PAKET-51: simpan pengaturan susunan beranda (admin dan editor)
"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireReviewer } from "./auth";
import { setSetting } from "./pengaturan";
import { bersihkanBeranda } from "./beranda";

export async function saveBeranda(fd: FormData) {
  await requireReviewer();
  let samping: unknown = [];
  try { samping = JSON.parse(String(fd.get("pilihanSamping") ?? "[]")); } catch { samping = []; }
  const hasil = bersihkanBeranda({
    pilihanUtama: String(fd.get("pilihanUtama") ?? "") || null,
    pilihanSamping: samping,
    pilihanAwal: fd.get("pilihanAwal"),
    terbaruTampil: fd.get("terbaruTampil"), terbaruJumlah: fd.get("terbaruJumlah"),
    videoTampil: fd.get("videoTampil"), videoJumlah: fd.get("videoJumlah"),
  });
  await setSetting("beranda", hasil);
  revalidatePath("/");
  redirect("/admin/beranda?ok=1");
}

export async function resetBeranda() {
  await requireReviewer();
  await setSetting("beranda", null);
  revalidatePath("/");
  redirect("/admin/beranda?ok=reset");
}
