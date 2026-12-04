// PAKET-12D2: tombol "Lihat Biografi" pada profil redaksi; membuka biografi lengkap di dalam kartu profil.
// PAKET-45: saat biografi terbuka, tombol "Sembunyikan Biografi" melekat di bawah header selagi halaman digulir
// (HP, tablet, desktop). Di desktop (>= 1024px) tombol yang hampir tenggelam bergeser ke ruang kosong di kiri
// agar tidak menutupi teks, lalu kembali ke tempat semula saat digulir ke atas.
"use client";
import { useEffect, useRef, useState } from "react";

const CELAH = 8; // jarak tombol dari tepi bawah header (px)
const GESER = 16; // jarak tombol dari kolom teks saat bergeser ke kiri (px)

export function BiografiLengkap({ html }: { html: string }) {
  const [buka, setBuka] = useState(false);
  const [tinggiHeader, setTinggiHeader] = useState(64);
  const [melekat, setMelekat] = useState(false);
  const [geser, setGeser] = useState(0);
  const penanda = useRef<HTMLDivElement>(null);
  const pembungkus = useRef<HTMLDivElement>(null);

  // tinggi header berbeda di HP (dua baris) dan desktop (satu baris): ukur langsung
  useEffect(() => {
    const ukur = () => {
      const h = document.querySelector("header")?.getBoundingClientRect().height;
      if (h) setTinggiHeader(Math.round(h));
    };
    ukur();
    window.addEventListener("resize", ukur);
    return () => window.removeEventListener("resize", ukur);
  }, []);

  // penanda di tempat asli tombol: bila keluar lewat atas layar berarti tombol sedang melekat
  useEffect(() => {
    const el = penanda.current;
    if (!buka || !el) { setMelekat(false); return; }
    const io = new IntersectionObserver(
      ([e]) => setMelekat(!e.isIntersecting && e.boundingClientRect.top < (e.rootBounds?.top ?? 0)),
      { rootMargin: `-${tinggiHeader + CELAH}px 0px 0px 0px`, threshold: 0 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [buka, tinggiHeader]);

  // desktop: hitung seberapa jauh tombol perlu bergeser ke kiri (0 bila ruangnya tidak cukup)
  useEffect(() => {
    const hitung = () => {
      const el = pembungkus.current;
      if (!melekat || !el || !window.matchMedia("(min-width: 1024px)").matches) { setGeser(0); return; }
      const lebar = el.offsetWidth;
      const kiri = (penanda.current ?? el).getBoundingClientRect().left;
      const perlu = lebar + GESER;
      setGeser(kiri - perlu >= CELAH ? perlu : 0);
    };
    hitung();
    window.addEventListener("resize", hitung);
    return () => window.removeEventListener("resize", hitung);
  }, [melekat, buka]);

  const alih = () => {
    if (buka && melekat) {
      // menutup saat sudah jauh di bawah: bawa pembaca kembali ke tempat tombol semula
      setBuka(false);
      requestAnimationFrame(() => penanda.current?.scrollIntoView({ block: "center" }));
      return;
    }
    setBuka(!buka);
  };

  return (
    <div className="mt-5">
      <div ref={penanda} aria-hidden="true" />
      <div
        ref={pembungkus}
        className="sticky z-30 w-fit transition-transform duration-300 ease-out"
        style={{ top: tinggiHeader + CELAH, transform: geser ? `translateX(-${geser}px)` : undefined }}
      >
        <button
          type="button"
          onClick={alih}
          aria-expanded={buka}
          className={`rounded-full border border-ms-gold/60 px-5 py-2 text-sm font-semibold text-ms-gold transition hover:bg-ms-gold/10 ${melekat ? "bg-ms-surface shadow-lg shadow-black/40" : ""}`}
        >
          {buka ? "Sembunyikan Biografi" : "Lihat Biografi"}
        </button>
      </div>
      {buka && (
        <div
          className="prose prose-invert mt-5 max-w-none border-t border-ms-line pt-5 prose-headings:font-serif prose-h3:mb-2 prose-h3:mt-6 prose-h3:text-lg prose-h3:uppercase prose-h3:tracking-wide prose-p:my-2 prose-a:text-ms-gold prose-li:my-0.5"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      )}
    </div>
  );
}
