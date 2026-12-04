// PAKET-3A: dropdown yang tidak terpotong oleh area menu yang bisa digeser
// PAKET-48: isi menu selalu ada di halaman (hanya disembunyikan), supaya ikut diterjemahkan Google Translate di mode terjemahan.
// Sebelumnya menu baru dibuat saat disorot, sehingga teksnya muncul setelah proses terjemahan selesai dan tetap berbahasa Indonesia.
"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { navItem, navMenuBox } from "./nav-style";
import { useTutupLuar } from "@/lib/tutup-luar";

export function NavDropdown({ label, href, children }: { label: string; href?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const buka = () => {
    const r = ref.current?.getBoundingClientRect();
    if (r) setPos({ top: r.bottom, left: r.left });
  };
  const tutup = () => setPos(null);
  useTutupLuar(pos !== null, [ref], tutup); // klik pertama di luar hanya menutup menu

  useEffect(() => {
    if (!pos) return;
    window.addEventListener("scroll", tutup, true);
    return () => window.removeEventListener("scroll", tutup, true);
  }, [pos]);

  const cls = `${navItem} whitespace-nowrap`;
  return (
    <div
      ref={ref}
      className="shrink-0"
      onMouseEnter={buka}
      onMouseLeave={tutup}
      onFocus={buka}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) tutup(); }}
    >
      {href ? (
        <Link href={href} className={cls}>{label} &#9662;</Link>
      ) : (
        <button type="button" onClick={() => (pos ? tutup() : buka())} className={cls}>{label} &#9662;</button>
      )}
      <div
        style={{ top: pos?.top ?? 0, left: pos?.left ?? 0 }}
        className={`${navMenuBox} ${pos ? "" : "invisible pointer-events-none opacity-0"}`}
        aria-hidden={!pos}
        onClick={tutup}
      >
        {children}
      </div>
    </div>
  );
}