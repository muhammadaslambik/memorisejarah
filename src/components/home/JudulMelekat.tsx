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
      <div className="relative z-30 -my-2 w-fit bg-ms-bg py-2 pr-4 max-sm:pl-3 sm:sticky" style={{ top: tinggi }}>
        <h2 data-teks={teks} className="inline-flex shrink-0 items-center rounded-full bg-gradient-to-r from-red-900 to-amber-700 px-4 py-2 text-sm font-semibold text-white">{children}</h2>
      </div>
    </>
  );
}
