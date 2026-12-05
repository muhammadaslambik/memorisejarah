// PAKET-55/56: jembatan antara halaman situs dan Pratinjau & Editor di CMS. Hanya aktif bila halaman dimuat di dalam
// bingkai pratinjau (window.name = "pratinjau-kanvas"); pengunjung biasa tidak terpengaruh sama sekali.
// Mode Edit: teks bertanda data-teks bisa diketik langsung di halaman; bagian lain (kartu artikel, video, gambar, dan seterusnya)
// membuka penyunting CMS yang sesuai di panel. Alt + klik menjalankan tautan/tombol seperti biasa.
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
const salin = (kunci: string, nilai: string, kecuali?: Element | null) => {
  document.querySelectorAll<HTMLElement>(`[data-teks="${CSS.escape(kunci)}"]`).forEach((el) => { if (el !== kecuali) el.textContent = nilai; });
};

export function JembatanKanvas() {
  const jalur = usePathname();
  const edit = useRef(false);
  const hover = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!dalamBingkai()) return;
    const gaya = document.createElement("style");
    gaya.textContent = [
      "html.ms-edit [data-ms-hover]{outline:2px dashed #d9a441!important;outline-offset:3px;cursor:pointer!important}",
      "html.ms-edit [data-teks]{cursor:text}",
      "html.ms-edit [data-teks]:not([data-ms-edit]):hover{outline:2px dashed #d9a441;outline-offset:3px}",
      "[data-ms-edit]{outline:2px solid #d9a441!important;outline-offset:3px;cursor:text!important;border-radius:4px}",
    ].join("");
    document.head.appendChild(gaya);

    let sedangEdit: HTMLElement | null = null;
    const selesai = () => {
      if (!sedangEdit) return;
      sedangEdit.removeAttribute("contenteditable");
      sedangEdit.removeAttribute("data-ms-edit");
      sedangEdit = null;
    };
    const mulai = (el: HTMLElement, kunci: string, x: number, y: number) => {
      if (sedangEdit === el) return;
      selesai();
      sedangEdit = el;
      el.setAttribute("contenteditable", "plaintext-only");
      if (el.contentEditable !== "plaintext-only") el.setAttribute("contenteditable", "true");
      el.setAttribute("data-ms-edit", "1");
      el.focus();
      try { // letakkan kursor di titik yang diklik
        const dok = document as Document & { caretRangeFromPoint?: (x: number, y: number) => Range | null };
        const rentang = dok.caretRangeFromPoint?.(x, y);
        if (rentang) { const sel = window.getSelection(); sel?.removeAllRanges(); sel?.addRange(rentang); }
      } catch { /* abaikan */ }
      kirim({ type: "teks", key: kunci, value: el.textContent ?? "" });
    };

    const kandidat = (t: EventTarget | null): { el: HTMLElement; edit?: string; path?: string; teks?: string } | null => {
      let n = t instanceof Element ? (t as HTMLElement) : null;
      while (n && n !== document.body) {
        const tk = n.getAttribute("data-teks");
        if (tk) return { el: n, teks: tk };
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
    const over = (e: MouseEvent) => {
      if (!edit.current) return;
      const k = kandidat(e.target);
      tandai(k && !k.teks ? k.el : null);
    };
    const klik = (e: MouseEvent) => {
      if (!edit.current || e.altKey) return;
      const tujuan = e.target as Element;
      if (tujuan.closest("[contenteditable]")) { e.preventDefault(); e.stopPropagation(); return; } // sedang mengetik
      const a = tujuan.closest("a");
      if (a && a.closest("header,footer")) { // menu situs tetap bisa dipakai untuk berpindah halaman
        if (!(a.getAttribute("href") ?? "").startsWith("/")) e.preventDefault();
        return;
      }
      const k = kandidat(e.target);
      if (k?.teks) { e.preventDefault(); e.stopPropagation(); mulai(k.el, k.teks, e.clientX, e.clientY); return; }
      selesai();
      if (k) { e.preventDefault(); e.stopPropagation(); kirim({ type: "edit", edit: k.edit, path: k.path }); return; }
      if (a) { e.preventDefault(); return; }
      if (tujuan.closest("button,input,select,textarea,summary,label,[role=button],iframe")) return;
      e.preventDefault();
      kirim({ type: "edit", path: location.pathname });
    };
    const ketik = (e: Event) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>("[data-teks][contenteditable]");
      if (!el) return;
      const kunci = el.getAttribute("data-teks") ?? "";
      const nilai = el.textContent ?? "";
      salin(kunci, nilai, el);
      kirim({ type: "teks-ubah", key: kunci, value: nilai });
    };
    const tombol = (e: KeyboardEvent) => {
      if (!sedangEdit) return;
      if (e.key === "Enter" || e.key === "Escape") { e.preventDefault(); sedangEdit.blur(); selesai(); }
    };
    const lepas = (e: FocusEvent) => { if (sedangEdit && e.target === sedangEdit) selesai(); };
    const pesan = (e: MessageEvent) => {
      if (e.origin !== location.origin || !e.data || !e.data.pratinjau) return;
      const d = e.data as { type: string; edit?: boolean; indeks?: number; key?: string; value?: string };
      if (d.type === "mode") {
        edit.current = !!d.edit;
        document.documentElement.classList.toggle("ms-edit", edit.current);
        if (!edit.current) { tandai(null); selesai(); }
      } else if (d.type === "setTeks" && d.key !== undefined) {
        salin(d.key, d.value ?? "", sedangEdit);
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
    document.addEventListener("input", ketik, true);
    document.addEventListener("keydown", tombol, true);
    document.addEventListener("focusout", lepas, true);
    window.addEventListener("message", pesan);
    return () => {
      document.removeEventListener("mouseover", over);
      document.removeEventListener("click", klik, true);
      document.removeEventListener("input", ketik, true);
      document.removeEventListener("keydown", tombol, true);
      document.removeEventListener("focusout", lepas, true);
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
