// PAKET-53: judul bagian (mis. "Video Pilihan") yang melekat di bawah header saat halaman digulir atas-bawah.
// Melekat hanya selama bagian induknya masih terlihat: induk langsung elemen ini = batas lengketnya.
// Saat melekat, judul diberi latar agar isi yang lewat di bawahnya tidak bertumpuk dengan garis dan tulisan.
"use client";
import { useEffect, useRef, useState } from "react";
import { SectionTitle } from "./SectionTitle";

export function JudulMelekat({ children }: { children: React.ReactNode }) {
  const [tinggi, setTinggi] = useState(64);
  const [melekat, setMelekat] = useState(false);
  const penanda = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    const el = penanda.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => setMelekat(!e.isIntersecting && e.boundingClientRect.top < (e.rootBounds?.top ?? 0)),
      { rootMargin: `-${tinggi}px 0px 0px 0px`, threshold: 0 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [tinggi]);

  return (
    <>
      <div ref={penanda} aria-hidden="true" />
      <div
        className={`sticky z-30 -my-2 py-2 transition-shadow ${melekat ? "bg-ms-bg shadow-[0_8px_10px_-8px_rgba(0,0,0,0.55)]" : ""}`}
        style={{ top: tinggi }}
      >
        <SectionTitle>{children}</SectionTitle>
      </div>
    </>
  );
}
