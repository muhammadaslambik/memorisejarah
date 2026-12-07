// PAKET-63: melekat hanya di tablet (600-1279px). Di desktop (1280px ke atas) dan HP judul menggulir bersama videonya.
// PAKET-62: latar penutup garis kini membulat mengikuti tombol judul (bukan kotak), dan judul melekat mulai lebar 600px (tablet).
// PAKET-59: "top" hanya berlaku saat melekat (tablet ke atas) lewat variabel CSS; sebelumnya di HP ikut menggeser judul ke bawah.
// Pembungkus berupa flex dan tombol setinggi 36px agar garis tepat sejajar di tengah tombol.
// PAKET-58: di HP pembungkus judul diberi relative agar tampil di atas garis (sebelumnya garis menimpa tombol judul).
// PAKET-56: di layar HP judul menggulir biasa (tidak melekat); melekat mulai ukuran tablet ke atas.
// PAKET-53/54: judul "Video Pilihan" saat hanya 1 video terlihat: HANYA tombol judulnya yang melekat di bawah header
// selagi halaman digulir; garis memanjang di sampingnya ikut menggulir. Melekat selama blok induknya terlihat.
// Induk langsung komponen ini harus berupa elemen `relative` yang membungkus judul dan isinya.
"use client";
import { useEffect, useState } from "react";

export function JudulMelekat({ children, teks }: { children: React.ReactNode; teks?: string }) {
  const [tinggi, setTinggi] = useState(64);
  // tinggi header berbeda di HP (dua baris) dan desktop (satu baris): ukur langsung
  useEffect(() => {
    const ukur = () => {
      const h = document.querySelector("header")?.getBoundingClientRect().height;
      if (h) setTinggi(Math.round(h));
    };
    ukur();
    window.addEventListener("resize", ukur);
    return () => window.removeEventListener("resize", ukur);
  }, []);
  return (
    <>
      {/* garis: ikut menggulir, berada di belakang tombol judul */}
      <span aria-hidden="true" className="pointer-events-none absolute left-0 right-0 top-[18px] h-px bg-ms-line max-sm:right-3" />
      <div className="relative z-30 -m-1.5 flex w-fit rounded-full bg-ms-bg p-1.5 max-sm:ml-1.5 min-[600px]:max-[1279px]:sticky min-[600px]:max-[1279px]:top-[var(--ms-header)]" style={{ "--ms-header": `${tinggi}px` } as React.CSSProperties}>
        <h2 data-teks={teks} className="inline-flex h-9 shrink-0 items-center rounded-full bg-gradient-to-r from-red-900 to-amber-700 px-4 py-2 text-sm font-semibold text-white">{children}</h2>
      </div>
    </>
  );
}
