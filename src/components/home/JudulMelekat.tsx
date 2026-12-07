// PAKET-66: jarak judul ke video dikembalikan normal (24px di bawah tombol) seperti bagian lain; tinggi wadah 70 -> 104px.
// PAKET-65: judul "Video Pilihan" saat hanya 1 video terlihat.
// Desktop (1280px ke atas): tombol judul tertahan di bawah header selama bagian atas video belum menyentuh header; begitu bagian atas
// video menyentuh header, tombol ikut menggulir naik bersama video. Garis di sampingnya selalu ikut menggulir.
// HP dan tablet: judul menggulir biasa.
// Cara kerja: tombol sticky di dalam wadah setinggi 104px; batas bawah wadah membuat tombol terlepas tepat saat atas video (60px di bawah
// atas blok) mencapai header. Induk langsung komponen ini harus berupa elemen `relative` yang membungkus judul dan isinya,
// dan isinya (video) ditarik naik 44px di desktop agar atas video tetap 60px di bawah atas blok (lihat beranda).
"use client";
import { useEffect, useState } from "react";

export function JudulMelekat({ children, teks }: { children: React.ReactNode; teks?: string }) {
  const [tinggi, setTinggi] = useState(64);
  // tinggi header diukur langsung agar pas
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
      <div className="flow-root xl:pointer-events-none xl:h-[104px]">
        <div
          className="relative z-30 -m-1.5 flex w-fit rounded-full bg-ms-bg p-1.5 max-sm:ml-1.5 xl:pointer-events-auto xl:sticky xl:top-[calc(var(--ms-header)+8px)]"
          style={{ "--ms-header": `${tinggi}px` } as React.CSSProperties}
        >
          <h2 data-teks={teks} className="inline-flex h-9 shrink-0 items-center rounded-full bg-gradient-to-r from-red-900 to-amber-700 px-4 py-2 text-sm font-semibold text-white">{children}</h2>
        </div>
      </div>
    </>
  );
}
