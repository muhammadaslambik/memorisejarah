// PAKET-53/54/62/63/64: judul "Video Pilihan" saat hanya 1 video terlihat. Di semua ukuran layar judul ikut menggulir
// bersama videonya (tidak lagi melekat). Garis memanjang di sampingnya digambar di belakang tombol judul; latar penutup garis
// membulat mengikuti tombol. Induk langsung komponen ini harus berupa elemen `relative` yang membungkus judul dan isinya.
export function JudulMelekat({ children, teks }: { children: React.ReactNode; teks?: string }) {
  return (
    <>
      {/* garis: berada di belakang tombol judul */}
      <span aria-hidden="true" className="pointer-events-none absolute left-0 right-0 top-[18px] h-px bg-ms-line max-sm:right-3" />
      <div className="relative z-30 -m-1.5 flex w-fit rounded-full bg-ms-bg p-1.5 max-sm:ml-1.5">
        <h2 data-teks={teks} className="inline-flex h-9 shrink-0 items-center rounded-full bg-gradient-to-r from-red-900 to-amber-700 px-4 py-2 text-sm font-semibold text-white">{children}</h2>
      </div>
    </>
  );
}
