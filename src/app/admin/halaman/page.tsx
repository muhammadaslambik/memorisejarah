// PAKET-55: judul dan keterangan halaman daftar (Gambar, Video, Agenda, dan seterusnya)
import { PageHeader } from "@/components/admin/PageHeader";
import { requireReviewer } from "@/lib/auth";
import { HALAMAN_TEKS, getSemuaTeksHalaman } from "@/lib/teks-halaman";
import { saveTeksHalaman } from "@/lib/halaman-actions";

export const dynamic = "force-dynamic";

export default async function AdminHalaman({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  await requireReviewer();
  const { ok } = await searchParams;
  const simpan = await getSemuaTeksHalaman();
  const input = "mt-1 w-full";
  return (
    <div className="max-w-3xl">
      <PageHeader ikon="tentang" judul="Teks Halaman" deskripsi={<>Ubah judul dan keterangan di bagian atas tiap halaman daftar. Kolom yang dikosongkan memakai teks bawaan.</>} />
      {ok === "1" && <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">Perubahan disimpan.</p>}
      <form action={saveTeksHalaman} className="mt-6 space-y-5">
        {HALAMAN_TEKS.map((h) => (
          <fieldset key={h.id} id={h.id} className="space-y-3 rounded-xl bg-white/70 p-5">
            <legend className="px-1 text-sm font-medium">{h.label}</legend>
            <label className="block text-sm">Judul
              <input name={`judul_${h.id}`} defaultValue={simpan[h.id]?.judul ?? ""} placeholder={h.judul} maxLength={150} className={input} />
            </label>
            {h.deskripsi !== "" && (
              <label className="block text-sm">Keterangan
                <textarea name={`deskripsi_${h.id}`} defaultValue={simpan[h.id]?.deskripsi ?? ""} placeholder={h.deskripsi} maxLength={600} rows={2} className={input} />
              </label>
            )}
          </fieldset>
        ))}
        <button className="rounded-lg bg-gold px-5 py-2 text-white">Simpan</button>
      </form>
    </div>
  );
}
