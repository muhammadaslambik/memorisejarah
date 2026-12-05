// PAKET-55: jembatan antara halaman situs dan Pratinjau & Editor di CMS. Hanya aktif bila halaman dimuat di dalam
// bingkai pratinjau (window.name = "pratinjau-kanvas"); pengunjung biasa tidak terpengaruh sama sekali.
// Mode Edit: bagian yang disorot diberi garis putus-putus, klik membuka penyunting yang sesuai di panel CMS.
"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const NAMA = "pratinjau-kanvas";
const dalamBingkai = () => typeof window !== "undefined" && window.name === NAMA;
const kirim = (d: Record<string, unknown>) => window.parent.postMessage({ pratinjau: true, ...d }, location.origin);
const daftarBagian = () => {
  const a = Array.from(document.querySelectorAll<HTMLElement>("[data-bagian]"));
  return a.length > 0 ? a : Array.from(document.querySelectorAll<HTMLElement>("main h1, main h2"));
};

export function JembatanKanvas() {
  const jalur = usePathname();
  const edit = useRef(false);
  const hover = useRef<HTMLElement | null>(null);

  // pendengar tetap: pesan dari panel induk, sorotan, dan klik
  useEffect(() => {
    if (!dalamBingkai()) return;
    const gaya = document.createElement("style");
    gaya.textContent = "html.ms-edit [data-ms-hover]{outline:2px dashed #d9a441!important;outline-offset:3px;cursor:pointer!important}html.ms-edit a,html.ms-edit [data-edit]{cursor:pointer}";
    document.head.appendChild(gaya);

    const kandidat = (t: EventTarget | null): { el: HTMLElement; edit?: string; path?: string } | null => {
      let n = t instanceof Element ? (t as HTMLElement) : null;
      while (n && n !== document.body) {
        const de = n.getAttribute("data-edit");
        if (de) return { el: n, edit: de };
        if (n.tagName === "A" && !n.closest("header,footer")) {
          const h = n.getAttribute("href") ?? "";
          if (h.startsWith("/")) return { el: n, path: h.split("#")[0].split("?")[0] };
        }
        n = n.parentElement;
      }
      return null;
    };
    const tandai = (el: HTMLElement | null) => {
      if (hover.current === el) return;
      hover.current?.removeAttribute("data-ms-hover");
      el?.setAttribute("data-ms-hover", "1");
      hover.current = el;
    };
    const over = (e: MouseEvent) => { if (edit.current) tandai(kandidat(e.target)?.el ?? null); };
    const klik = (e: MouseEvent) => {
      if (!edit.current) return;
      const tujuan = e.target as Element;
      const a = tujuan.closest("a");
      if (a && a.closest("header,footer")) { // menu situs tetap bisa dipakai untuk berpindah halaman
        if (!(a.getAttribute("href") ?? "").startsWith("/")) e.preventDefault();
        return;
      }
      const k = kandidat(e.target);
      if (k) { e.preventDefault(); e.stopPropagation(); kirim({ type: "edit", edit: k.edit, path: k.path }); return; }
      if (a) { e.preventDefault(); return; }
      if (tujuan.closest("button,input,select,textarea,summary,label,[role=button],iframe")) return;
      e.preventDefault();
      kirim({ type: "edit", path: location.pathname });
    };
    const pesan = (e: MessageEvent) => {
      if (e.origin !== location.origin || !e.data || !e.data.pratinjau) return;
      const d = e.data as { type: string; edit?: boolean; indeks?: number };
      if (d.type === "mode") {
        edit.current = !!d.edit;
        document.documentElement.classList.toggle("ms-edit", edit.current);
        if (!edit.current) tandai(null);
      } else if (d.type === "lompat" && typeof d.indeks === "number") {
        const el = daftarBagian()[d.indeks];
        if (el) {
          el.style.scrollMarginTop = `${(document.querySelector("header")?.getBoundingClientRect().height ?? 64) + 8}px`;
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
    };
    document.addEventListener("mouseover", over);
    document.addEventListener("click", klik, true);
    window.addEventListener("message", pesan);
    return () => {
      document.removeEventListener("mouseover", over);
      document.removeEventListener("click", klik, true);
      window.removeEventListener("message", pesan);
      gaya.remove();
    };
  }, []);

  // setiap pindah halaman: beri tahu panel induk (alamat dan daftar bagian)
  useEffect(() => {
    if (!dalamBingkai()) return;
    kirim({ type: "halaman", path: location.pathname + location.search });
    const susun = () => kirim({
      type: "struktur",
      bagian: daftarBagian().map((el, i) => ({ indeks: i, label: (el.getAttribute("data-bagian") || el.textContent || "").trim().slice(0, 48) || `Bagian ${i + 1}` })),
    });
    const t1 = setTimeout(susun, 500);
    const t2 = setTimeout(susun, 1800);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [jalur]);

  return null;
}
