// PAKET-55/56: Pratinjau & Editor seperti CMS portfolio.
// Mode Edit: halaman tampil di kanvas; klik teks untuk mengetik langsung, klik kartu/tombol untuk membuka penyunting di panel kanan;
//            perubahan teks disimpan dengan tombol Simpan. Mode Tinjau: lihat halaman di bingkai Desktop, Tablet, Ponsel, atau Semua sekaligus.
"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { simpanTeks } from "@/lib/pratinjau-actions";
import { TEKS_DEFAULT, HALAMAN_TEKS, TEKS_KELOMPOK } from "@/lib/teks-data";

type Jenis = "penuh" | "desktop" | "tablet" | "ponsel";
type Perangkat = { id: string; label: string; w: number; h: number; jenis: Jenis };
const P = (id: string, label: string, w: number, h: number, jenis: Jenis): Perangkat => ({ id, label, w, h, jenis });
const GRUP: { judul: string; item: Perangkat[] }[] = [
  { judul: "Desktop", item: [
    P("penuh", "Responsif (penuh)", 0, 0, "penuh"), P("d1920", "Desktop 1920\u00D71080", 1920, 1080, "desktop"), P("d1440", "Desktop 1440\u00D7900", 1440, 900, "desktop"),
    P("l1280", "Laptop 1280\u00D7800", 1280, 800, "desktop"), P("l1024", "Laptop kecil 1024\u00D7768", 1024, 768, "desktop"),
  ] },
  { judul: "Tablet", item: [
    P("ipp13", "iPad Pro 13\" (1032\u00D71376)", 1032, 1376, "tablet"), P("ipair", "iPad Air (820\u00D71180)", 820, 1180, "tablet"),
    P("ipmini", "iPad Mini (768\u00D71024)", 768, 1024, "tablet"), P("surf", "Surface Pro (912\u00D71368)", 912, 1368, "tablet"),
  ] },
  { judul: "Ponsel", item: [
    P("i16pm", "iPhone 16 Pro Max (440\u00D7956)", 440, 956, "ponsel"), P("i16", "iPhone 16 (393\u00D7852)", 393, 852, "ponsel"),
    P("ise", "iPhone SE (375\u00D7667)", 375, 667, "ponsel"), P("px9", "Google Pixel 9 (412\u00D7915)", 412, 915, "ponsel"),
    P("s24", "Samsung Galaxy S24 (360\u00D7780)", 360, 780, "ponsel"), P("a55", "Samsung Galaxy A55 (480\u00D71040)", 480, 1040, "ponsel"),
    P("fold", "Galaxy Z Fold, terlipat (344\u00D7882)", 344, 882, "ponsel"), P("kecil", "Android kecil (320\u00D7568)", 320, 568, "ponsel"),
  ] },
];
const SEMUA = GRUP.flatMap((g) => g.item);
const TINJAU: Record<"desktop" | "tablet" | "ponsel", Perangkat> = {
  desktop: P("t-d", "Desktop \u00B7 1440\u00D7900", 1440, 900, "desktop"),
  tablet: P("t-t", "Tablet \u00B7 820\u00D71180", 820, 1180, "tablet"),
  ponsel: P("t-p", "Ponsel \u00B7 390\u00D7844", 390, 844, "ponsel"),
};
const BZ: Record<Jenis, number> = { penuh: 0, desktop: 1, tablet: 12, ponsel: 9 };
const ATAS: Record<Jenis, number> = { penuh: 0, desktop: 24, tablet: 0, ponsel: 0 };

const HALAMAN: [string, string][] = [
  ["/", "Beranda"], ["/artikel", "Artikel"], ["/gambar", "Gambar"], ["/video", "Video"], ["/pustaka", "Pustaka"],
  ["/agenda", "Agenda Kegiatan"], ["/informasi", "Informasi"], ["/tentang", "Tentang"], ["/tentang/redaksi", "Susunan Redaksi"],
  ["/cari", "Pencarian"], ["/privasi", "Kebijakan Privasi"],
];
const PINTAS: [string, string][] = [
  ["/admin/beranda", "Susunan Beranda"], ["/admin/halaman", "Teks Halaman"], ["/admin/situs", "Pengaturan Situs"],
  ["/admin/artikel", "Artikel"], ["/admin/video", "Video"], ["/admin/gambar", "Gambar"], ["/admin/kategori", "Kategori"],
  ["/admin/informasi", "Informasi"], ["/admin/agenda", "Agenda & Program"], ["/admin/pustaka", "Pustaka"],
  ["/admin/redaksi", "Redaksi"], ["/admin/tentang", "Halaman Tentang"],
];

const bawaanTeks = (k: string): string => {
  const [a, b, c] = k.split(".");
  if (a === "beranda") return (TEKS_DEFAULT as Record<string, string>)[b] ?? "";
  if (a === "halaman") { const h = HALAMAN_TEKS.find((x) => x.id === b); return h ? (c === "judul" ? h.judul : h.deskripsi) : ""; }
  return "";
};
const labelTeks = (k: string): string => {
  const [a, b, c] = k.split(".");
  if (a === "beranda") { for (const g of TEKS_KELOMPOK) { const f = g.kunci.find((x) => x.k === b); if (f) return `${g.judul} \u2014 ${f.label}`; } }
  if (a === "halaman") { const h = HALAMAN_TEKS.find((x) => x.id === b); if (h) return `${h.label} \u2014 ${c === "judul" ? "Judul" : "Keterangan"}`; }
  return k;
};

const tombol = "rounded-lg border border-white/15 px-3 py-1.5 text-sm text-[#f2e7d5] transition hover:border-[#d9a441] hover:text-[#d9a441]";
const pilih = "rounded-lg border border-white/15 bg-[#241a10] px-2.5 py-1.5 text-sm text-[#f2e7d5] outline-none focus:border-[#d9a441]";
const segmen = (aktif: boolean) => `px-3.5 py-1.5 text-sm ${aktif ? "bg-[#d9a441]/25 font-semibold text-[#d9a441]" : "text-[#cdbb9d] hover:text-[#f2e7d5]"}`;

type Ukur = { w: number; h: number };

// PAKET-57/59/60/61: di bingkai tablet dan ponsel, penunjuk gulir di dalam halaman tipis (4px), abu-abu jelas dan membulat,
// jalur transparan. Hanya tampil saat halaman digulir dan menghilang 1 detik setelah berhenti.
const gayaGulir = (f: HTMLIFrameElement) => {
  try {
    const dok = f.contentDocument, win = f.contentWindow;
    if (!dok || !win || dok.querySelector("style[data-ms-gulir]")) return;
    const gaya = dok.createElement("style");
    gaya.setAttribute("data-ms-gulir", "1");
    gaya.textContent = [
      "html::-webkit-scrollbar{width:4px!important;height:4px!important;background:transparent!important}",
      "html::-webkit-scrollbar-track{background:transparent!important}",
      "html::-webkit-scrollbar-button{display:none!important}",
      "html::-webkit-scrollbar-thumb{background-color:transparent!important;border-radius:4px!important;transition:background-color .25s ease}",
      "html.ms-gulir::-webkit-scrollbar-thumb{background-color:rgba(120,120,120,.95)!important}",
      "@supports not selector(::-webkit-scrollbar){html{scrollbar-width:thin;scrollbar-color:transparent transparent}html.ms-gulir{scrollbar-color:rgba(120,120,120,.95) transparent}}",
    ].join("");
    dok.head.appendChild(gaya);
    const akar = dok.documentElement;
    // PAKET-62: jalur gulir transparan memperlihatkan latar di belakang halaman; samakan dengan warna halaman agar tidak tampak garis putih panjang
    const samakanLatar = () => {
      const el = dok.querySelector("main > div") as HTMLElement | null;
      const c = el ? win.getComputedStyle(el).backgroundColor : "";
      if (!c || c === "rgba(0, 0, 0, 0)" || c === "transparent") return;
      akar.style.background = c;
      f.style.background = c;
      if (f.parentElement) f.parentElement.style.background = c;
    };
    samakanLatar();
    win.setTimeout(samakanLatar, 700);
    let waktu = 0;
    win.addEventListener("scroll", () => {
      if (!akar.classList.contains("ms-gulir")) samakanLatar();
      akar.classList.add("ms-gulir");
      win.clearTimeout(waktu);
      waktu = win.setTimeout(() => akar.classList.remove("ms-gulir"), 1000);
    }, { passive: true });
  } catch { /* lintas asal: abaikan */ }
};

function Bingkai({ d, skala, label, samping = false, nama, src, refIframe }: { d: Perangkat; skala: number; label?: string; samping?: boolean; nama: string; src: string; refIframe?: React.Ref<HTMLIFrameElement> }) {
  const bz = BZ[d.jenis], atas = ATAS[d.jenis];
  const lw = Math.round(d.w * skala), lh = Math.round(d.h * skala);
  const radius = d.jenis === "ponsel" ? 18 : d.jenis === "tablet" ? 20 : 5; // PAKET-62: tablet sama lembutnya dengan ponsel; sudut layar dalam juga membulat
  return (
    <figure className={`m-0 shrink-0 ${samping ? "flex flex-row-reverse items-start gap-3" : ""}`}>
      {label && !samping && <figcaption className="mb-2 text-xs text-[#cdbb9d]">{label}</figcaption>}
      <div className="relative shadow-2xl" style={{ width: lw + bz * 2, height: lh + bz * 2 + atas, borderRadius: radius, background: d.jenis === "desktop" ? "#2a2118" : "#141414", border: d.jenis === "desktop" ? "1px solid rgba(255,255,255,.14)" : "1px solid rgba(255,255,255,.08)", boxSizing: "border-box" }}>
        {atas > 0 && (
          <div className="absolute inset-x-0 top-0 flex items-center gap-1.5 px-2.5 text-[10px] text-[#a8957a]" style={{ height: atas }}>
            <i className="h-2 w-2 rounded-full bg-[#ec6a5e]" /><i className="h-2 w-2 rounded-full bg-[#f4bf4f]" /><i className="h-2 w-2 rounded-full bg-[#61c554]" />
            <span className="ml-2 truncate">memorisejarah.eu.org</span>
          </div>
        )}
        <div className="absolute overflow-hidden bg-white" style={{ left: bz, top: bz + atas, width: lw, height: lh, borderRadius: d.jenis === "desktop" ? 4 : Math.max(8, radius - bz) }}>
          <iframe
            ref={refIframe} name={nama} title={label ?? "Pratinjau halaman"} src={src}
            onLoad={(e) => { if (d.jenis === "ponsel" || d.jenis === "tablet") gayaGulir(e.currentTarget); }}
            style={{ position: "absolute", left: 0, top: 0, width: d.w, height: d.h, maxWidth: "none", border: 0, background: "#fff", transform: `scale(${skala})`, transformOrigin: "0 0" }}
          />
        </div>
      </div>
      {label && samping && <figcaption className="whitespace-nowrap pt-1 text-right text-xs text-[#cdbb9d]">{label}</figcaption>}
    </figure>
  );
}

export function PratinjauEditor({ awal }: { awal: string }) {
  const [src, setSrc] = useState(awal);
  const [alamat, setAlamat] = useState(awal);
  const [mode, setMode] = useState<"edit" | "tinjau">("edit");
  const [perangkat, setPerangkat] = useState("penuh");
  const [kustom, setKustom] = useState({ w: 1000, h: 700 });
  const [putar, setPutar] = useState(false);
  const [zoom, setZoom] = useState("fit");
  const [seg, setSeg] = useState<"desktop" | "tablet" | "ponsel" | "semua">("semua");
  const [panel, setPanel] = useState<string | null>(null);
  const [panelKunci, setPanelKunci] = useState(0);
  const [tab, setTab] = useState<"isian" | "struktur">("isian");
  const [struktur, setStruktur] = useState<{ indeks: number; label: string }[]>([]);
  const [ukuran, setUkuran] = useState<Ukur>({ w: 0, h: 0 });
  const [ubahan, setUbahan] = useState<Record<string, string>>({});
  const [asli, setAsli] = useState<Record<string, string>>({});
  const [teksAktif, setTeksAktif] = useState<string | null>(null);
  const [status, setStatus] = useState<"" | "menyimpan" | "tersimpan" | "gagal">("");
  const [barisPerangkat, setBarisPerangkat] = useState(true);
  const [menu, setMenu] = useState(false);
  const [panelTutup, setPanelTutup] = useState(false);
  const kanvas = useRef<HTMLIFrameElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const modeRef = useRef(mode);
  const abaikan = useRef(0);
  const ubahanRef = useRef(ubahan);
  const asliRef = useRef(asli);
  modeRef.current = mode;
  ubahanRef.current = ubahan;
  asliRef.current = asli;
  const jumlahUbahan = Object.keys(ubahan).length;

  const kirimKanvas = useCallback((d: Record<string, unknown>) => kanvas.current?.contentWindow?.postMessage({ pratinjau: true, ...d }, location.origin), []);
  const muatUlang = useCallback(() => { try { kanvas.current?.contentWindow?.location.reload(); } catch { /* abaikan */ } }, []);
  const bukaPanel = useCallback((url: string) => {
    setTab("isian");
    setPanelTutup(false);
    setTeksAktif(null);
    setPanel((lama) => {
      abaikan.current = 1;
      if (lama === url) { setPanelKunci((k) => k + 1); return lama; }
      return url;
    });
  }, []);

  const ubahTeks = useCallback((kunci: string, nilai: string, gema: boolean) => {
    setUbahan((u) => {
      const baru = { ...u };
      const dasar = asliRef.current[kunci];
      if (dasar !== undefined && nilai === dasar) delete baru[kunci]; else baru[kunci] = nilai;
      return baru;
    });
    setStatus("");
    if (gema) kirimKanvas({ type: "setTeks", key: kunci, value: nilai });
  }, [kirimKanvas]);

  // pesan dari jembatan di dalam kanvas
  useEffect(() => {
    const tangani = async (e: MessageEvent) => {
      if (e.origin !== location.origin || e.source !== kanvas.current?.contentWindow || !e.data?.pratinjau) return;
      const d = e.data as { type: string; path?: string; edit?: string; key?: string; value?: string; bagian?: { indeks: number; label: string }[] };
      if (d.type === "halaman") {
        setAlamat(d.path ?? "/");
        setStruktur([]);
        kirimKanvas({ type: "mode", edit: modeRef.current === "edit" });
        for (const [k, v] of Object.entries(ubahanRef.current)) kirimKanvas({ type: "setTeks", key: k, value: v }); // terapkan lagi perubahan yang belum disimpan
      } else if (d.type === "struktur") {
        setStruktur(d.bagian ?? []);
      } else if (d.type === "teks" && d.key) {
        const k = d.key;
        setAsli((a) => (k in a ? a : { ...a, [k]: d.value ?? "" }));
        setTeksAktif(k);
        setTab("isian");
        setPanelTutup(false);
      } else if (d.type === "teks-ubah" && d.key) {
        ubahTeks(d.key, d.value ?? "", false);
      } else if (d.type === "edit") {
        if (d.edit) return bukaPanel(d.edit);
        try {
          const r = await fetch(`/api/pratinjau/resolve?path=${encodeURIComponent(d.path ?? "/")}`);
          const j = (await r.json()) as { url: string | null };
          if (j.url) bukaPanel(j.url);
        } catch { /* abaikan */ }
      }
    };
    window.addEventListener("message", tangani);
    return () => window.removeEventListener("message", tangani);
  }, [bukaPanel, kirimKanvas, ubahTeks]);

  useEffect(() => { kirimKanvas({ type: "mode", edit: mode === "edit" }); }, [mode, kirimKanvas]);

  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setUkuran({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // peringatan bila menutup halaman saat masih ada perubahan yang belum disimpan
  useEffect(() => {
    if (jumlahUbahan === 0) return;
    const f = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", f);
    return () => window.removeEventListener("beforeunload", f);
  }, [jumlahUbahan]);

  const simpan = async () => {
    if (jumlahUbahan === 0) return;
    setStatus("menyimpan");
    try {
      await simpanTeks(ubahan);
      setAsli((a) => ({ ...a, ...ubahan }));
      setUbahan({});
      setStatus("tersimpan");
      muatUlang();
    } catch { setStatus("gagal"); }
  };

  const lompat = (p: string) => {
    const bersih = p.trim().startsWith("/") ? p.trim() : `/${p.trim()}`;
    if (bersih === src) muatUlang(); else setSrc(bersih);
    setAlamat(bersih);
  };

  // ---------- ukuran kanvas ----------
  const edit = mode === "edit";
  const devEdit: Perangkat = perangkat === "kustom" ? P("kustom", "", kustom.w, kustom.h, "desktop") : SEMUA.find((p) => p.id === perangkat) ?? SEMUA[0];
  const tukar = (d: Perangkat): Perangkat => (putar && d.jenis !== "penuh" ? { ...d, w: d.h, h: d.w } : d);
  const daftar: Perangkat[] = edit ? [tukar(devEdit)] : seg === "semua" ? [TINJAU.desktop, TINJAU.tablet, TINJAU.ponsel] : [tukar(TINJAU[seg])];
  const penuh = edit && daftar[0].jenis === "penuh";
  const aw = ukuran.w, ah = ukuran.h;
  const sumW = daftar.reduce((a, d) => a + d.w, 0);
  const sumBz = daftar.reduce((a, d) => a + BZ[d.jenis] * 2, 0);
  const gaps = 24 * (daftar.length - 1);
  const maksH = Math.max(...daftar.map((d) => d.h + BZ[d.jenis] * 2 + ATAS[d.jenis]));
  const fit = penuh || !aw ? 1 : Math.max(0.1, Math.min(1, (aw - 48 - sumBz - gaps - (!edit && seg !== "semua" ? 150 : 0)) / (sumW || 1), (ah - (!edit && seg !== "semua" ? 48 : 90)) / (maksH || 1)));
  const skala = zoom === "fit" ? fit : Number(zoom) / 100;
  const alamatDikenal = HALAMAN.some(([h]) => h === alamat);
  const nama = edit ? "pratinjau-kanvas" : "pratinjau-tinjau";

  const barisStatus = status === "menyimpan" ? "Menyimpan..." : status === "gagal" ? "Gagal menyimpan" : jumlahUbahan > 0 ? `${jumlahUbahan} perubahan belum disimpan` : "Semua tersimpan";

  const selHalaman = (cls: string) => (
    <select aria-label="Halaman" value={alamatDikenal ? alamat : "__lain"} onChange={(e) => e.target.value !== "__lain" && lompat(e.target.value)} className={`${pilih} ${cls}`}>
      {HALAMAN.map(([h, n]) => <option key={h} value={h}>{n}</option>)}
      <option value="__lain">Halaman lain</option>
    </select>
  );
  const grupMode = (
    <div className="flex shrink-0 overflow-hidden rounded-lg border border-white/15" role="group" aria-label="Mode">
      <button type="button" onClick={() => setMode("edit")} aria-pressed={edit} className={segmen(edit)}>Edit</button>
      <button type="button" onClick={() => setMode("tinjau")} aria-pressed={!edit} className={segmen(!edit)}>Tinjau</button>
    </div>
  );
  const btnPerangkat = (
    <button type="button" onClick={() => setBarisPerangkat(!barisPerangkat)} aria-pressed={barisPerangkat}
      title={barisPerangkat ? "Sembunyikan pengaturan perangkat" : "Tampilkan pengaturan perangkat"}
      aria-label={barisPerangkat ? "Sembunyikan pengaturan perangkat" : "Tampilkan pengaturan perangkat"}
      className={`${tombol} shrink-0 ${barisPerangkat ? "border-[#d9a441]/60 text-[#d9a441]" : ""}`}>
      <span aria-hidden="true">&#9645;</span><span className="max-sm:hidden"> Perangkat</span> <span aria-hidden="true">{barisPerangkat ? "\u25B4" : "\u25BE"}</span>
    </button>
  );
  const btnSimpan = (
    <button type="button" onClick={simpan} disabled={jumlahUbahan === 0 || status === "menyimpan"}
      className={`shrink-0 rounded-lg px-4 py-1.5 text-sm font-semibold transition ${jumlahUbahan > 0 ? "bg-[#d9a441] text-[#1b1108] hover:brightness-110" : "cursor-not-allowed bg-[#d9a441]/25 text-[#1b1108]/60"}`}>
      Simpan{jumlahUbahan > 0 ? ` (${jumlahUbahan})` : ""}
    </button>
  );
  const teksStatus = <span className={`text-xs ${jumlahUbahan > 0 || status === "gagal" ? "text-[#f4bf4f]" : "text-[#a8957a]"}`}>{barisStatus}</span>;

  return (
    <div className="fixed inset-0 z-[70] flex flex-col bg-[#15100b] text-[#f2e7d5]" style={{ fontFamily: "var(--font-cms), system-ui, sans-serif" }}>
      <div className="border-b border-white/10 bg-[#1b130c]">
        {/* layar sedang ke atas: satu baris */}
        <div className="flex items-center gap-2 px-3 py-2 max-md:hidden">
          <Link href="/admin" className={tombol}>&larr; Admin</Link>
          <strong className="mr-1 font-serif text-base">Pratinjau &amp; Editor</strong>
          {selHalaman("")}
          <input value={alamat} onChange={(e) => setAlamat(e.target.value)} aria-label="Alamat halaman" spellCheck={false}
            onKeyDown={(e) => { if (e.key === "Enter") lompat(alamat); }} className={`${pilih} hidden w-52 xl:block`} />
          {grupMode}
          {btnPerangkat}
          <span className="ml-auto flex items-center gap-2">
            <button type="button" onClick={muatUlang} className={tombol}>&#8635; Muat ulang</button>
            <Link href={alamat.split("?")[0] || "/"} className={tombol}>Situs</Link>
            {teksStatus}
            {btnSimpan}
          </span>
        </div>
        {/* HP: dua baris ringkas; aksi lain ada di menu titik tiga */}
        <div className="md:hidden">
          <div className="flex items-center gap-2 px-3 pt-2">
            <Link href="/admin" aria-label="Kembali ke Admin" className={tombol}>&larr;</Link>
            {selHalaman("min-w-0 flex-1")}
            {btnSimpan}
            <div className="relative">
              <button type="button" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-label="Menu lainnya" className={`${tombol} px-3`}>&#8942;</button>
              {menu && (
                <>
                  <button type="button" aria-label="Tutup menu" onClick={() => setMenu(false)} className="fixed inset-0 z-40 cursor-default" />
                  <div className="absolute right-0 top-full z-50 mt-1 w-64 space-y-2 rounded-xl border border-white/15 bg-[#241a10] p-3 shadow-2xl">
                    <button type="button" onClick={() => { muatUlang(); setMenu(false); }} className={`${tombol} block w-full text-left`}>&#8635; Muat ulang</button>
                    <Link href={alamat.split("?")[0] || "/"} className={`${tombol} block w-full`}>Situs</Link>
                    <input value={alamat} onChange={(e) => setAlamat(e.target.value)} aria-label="Alamat halaman" spellCheck={false}
                      onKeyDown={(e) => { if (e.key === "Enter") { lompat(alamat); setMenu(false); } }} className={`${pilih} w-full`} />
                  </div>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 px-3 py-2">
            {grupMode}
            {btnPerangkat}
            <span className="min-w-0 truncate">{teksStatus}</span>
          </div>
        </div>
      </div>

      {barisPerangkat && (
      <div className="flex items-center gap-2 overflow-x-auto whitespace-nowrap border-b border-white/10 bg-[#1b130c] px-3 py-2 [scrollbar-width:none] [&>*]:shrink-0">
        {edit ? (
          <>
            <select aria-label="Ukuran perangkat" value={perangkat} onChange={(e) => setPerangkat(e.target.value)} className={`${pilih} max-w-[16rem]`}>
              {GRUP.map((g) => <optgroup key={g.judul} label={g.judul}>{g.item.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}</optgroup>)}
              <option value="kustom">Ukuran kustom...</option>
            </select>
            {!penuh && (
              <>
                <input type="number" min={240} max={3000} value={putar ? devEdit.h : devEdit.w} aria-label="Lebar" className={`${pilih} w-20`}
                  onChange={(e) => { const n = Math.max(240, Number(e.target.value) || 240); setKustom(putar ? { w: devEdit.w, h: n } : { w: n, h: devEdit.h }); setPerangkat("kustom"); }} />
                &times;
                <input type="number" min={240} max={3000} value={putar ? devEdit.w : devEdit.h} aria-label="Tinggi" className={`${pilih} w-20`}
                  onChange={(e) => { const n = Math.max(240, Number(e.target.value) || 240); setKustom(putar ? { w: n, h: devEdit.h } : { w: devEdit.w, h: n }); setPerangkat("kustom"); }} />
                <button type="button" onClick={() => setPutar(!putar)} className={tombol}>&#10227; Putar</button>
                <select aria-label="Perbesaran" value={zoom} onChange={(e) => setZoom(e.target.value)} className={pilih}>
                  <option value="fit">Fit ({Math.round(fit * 100)}%)</option>
                  {[25, 50, 75, 100].map((z) => <option key={z} value={z}>{z}%</option>)}
                </select>
              </>
            )}
          </>
        ) : (
          <>
            <div className="flex overflow-hidden rounded-lg border border-white/15" role="group" aria-label="Perangkat">
              {(["desktop", "tablet", "ponsel", "semua"] as const).map((s) => (
                <button key={s} type="button" onClick={() => setSeg(s)} aria-pressed={seg === s} className={segmen(seg === s)}>{s === "semua" ? "Semua" : s[0].toUpperCase() + s.slice(1)}</button>
              ))}
            </div>
            {seg !== "semua" && seg !== "desktop" && <button type="button" onClick={() => setPutar(!putar)} className={tombol}>&#10227; Putar</button>}
            <select aria-label="Perbesaran" value={zoom} onChange={(e) => setZoom(e.target.value)} className={pilih}>
              <option value="fit">Fit ({Math.round(fit * 100)}%)</option>
              {[25, 50, 75, 100].map((z) => <option key={z} value={z}>{z}%</option>)}
            </select>
            <span className="text-sm text-[#cdbb9d] max-md:hidden">Situs bisa diklik di sini (menu, tombol, tautan).</span>
          </>
        )}
      </div>
      )}

      <div className="relative flex min-h-0 flex-1 max-lg:flex-col">
        <div ref={area} className={`min-w-0 flex-1 overflow-auto bg-[#0f0b07] ${penuh ? "" : "p-6 max-lg:p-3"}`}
          style={penuh ? undefined : { backgroundImage: "radial-gradient(rgba(255,255,255,.06) 1px, transparent 1px)", backgroundSize: "18px 18px" }}>
          {penuh ? (
            <iframe ref={kanvas} name={nama} title="Pratinjau halaman" src={src} className="block h-full w-full border-0 bg-white" style={{ maxWidth: "none" }} />
          ) : (
            <div className={`flex items-start gap-6 ${daftar.length > 1 ? "justify-start xl:justify-center" : "justify-center"}`} style={{ minWidth: "min-content" }}>
              {daftar.map((d) => (
                <Bingkai key={d.id + (putar ? "r" : "")} d={d} skala={skala} nama={nama} src={src}
                  samping={!edit && seg !== "semua"} label={edit ? undefined : d.label.replace(/\d+\u00D7\d+/, `${d.w}\u00D7${d.h}`)} refIframe={daftar.length === 1 || d.jenis === "desktop" ? kanvas : undefined} />
              ))}
            </div>
          )}
        </div>

        {edit && (
          <aside className={`flex w-[26rem] max-w-[46vw] shrink-0 flex-col border-l border-white/10 bg-[#1b130c] max-lg:w-full max-lg:max-w-none max-lg:border-l-0 max-lg:border-t ${panelTutup ? "max-lg:h-auto" : "max-lg:h-[46%]"}`}>
            <div className="flex items-center border-b border-white/10">
              {(["isian", "struktur"] as const).map((t) => (
                <button key={t} type="button" onClick={() => setTab(t)}
                  className={`flex-1 px-3 py-2.5 text-sm font-semibold ${tab === t ? "border-b-2 border-[#d9a441] text-[#d9a441]" : "text-[#cdbb9d] hover:text-[#f2e7d5]"}`}>
                  {t === "isian" ? "Isian" : "Struktur"}
                </button>
              ))}
              <button type="button" onClick={() => setPanelTutup(!panelTutup)} aria-expanded={!panelTutup} aria-label={panelTutup ? "Buka panel" : "Ciutkan panel"} className="px-3 text-lg text-[#cdbb9d] hover:text-[#f2e7d5] lg:hidden">{panelTutup ? "\u25B4" : "\u25BE"}</button>
              {tab === "isian" && (panel || teksAktif) && <button type="button" onClick={() => { setPanel(null); setTeksAktif(null); }} aria-label="Tutup penyunting" className="px-3 text-lg text-[#cdbb9d] hover:text-[#f2e7d5]">&times;</button>}
            </div>

            <div className={`min-h-0 flex-1 overflow-y-auto ${panelTutup ? "max-lg:hidden" : ""}`}>
              {tab === "isian" ? (
                teksAktif ? (
                  <div className="m-3 space-y-3 rounded-xl border border-white/10 p-4 text-sm">
                    <h3 className="font-serif text-lg">Teks</h3>
                    <p className="text-xs text-[#a8957a]">{labelTeks(teksAktif)}</p>
                    <textarea
                      value={ubahan[teksAktif] ?? asli[teksAktif] ?? ""} rows={3}
                      onChange={(e) => { const v = e.target.value.replace(/\n/g, " "); ubahTeks(teksAktif, v, true); }}
                      className="w-full rounded-lg border border-white/15 bg-[#241a10] p-3 text-[#f2e7d5] outline-none focus:border-[#d9a441]" />
                    <button type="button" onClick={() => ubahTeks(teksAktif, bawaanTeks(teksAktif), true)} className={tombol}>Kembalikan ke bawaan</button>
                    <p className="text-xs text-[#a8957a]">Anda juga bisa mengetik langsung di halaman. Perubahan tersimpan setelah menekan <strong>Simpan</strong>.</p>
                  </div>
                ) : panel ? (
                  <iframe
                    key={panelKunci} name="pratinjau-panel" title="Penyunting" src={panel} className="h-full w-full border-0"
                    onLoad={() => { if (abaikan.current > 0) abaikan.current--; else if (Object.keys(ubahanRef.current).length === 0) muatUlang(); }}
                  />
                ) : (
                  <div className="space-y-4 p-4 text-sm leading-relaxed text-[#cdbb9d]">
                    <p><strong className="text-[#f2e7d5]">Klik teks</strong> di halaman untuk mengetik langsung. <strong className="text-[#f2e7d5]">Klik kartu artikel, video, gambar, atau bagian lain</strong> untuk membuka penyuntingnya di sini.</p>
                    <p>Perubahan teks baru tersimpan setelah Anda menekan <strong className="text-[#f2e7d5]">Simpan</strong>. Penyunting lain (artikel, video, dan seterusnya) menyimpan sendiri.</p>
                    <p><strong className="text-[#f2e7d5]">Alt + klik</strong> menjalankan tautan atau tombol seperti biasa saat mode Edit. Mode <strong className="text-[#f2e7d5]">Tinjau</strong> menampilkan halaman di bingkai Desktop, Tablet, dan Ponsel.</p>
                    <p className="pt-1 font-semibold text-[#f2e7d5]">Buka penyunting langsung</p>
                    <div className="flex flex-wrap gap-2">
                      {PINTAS.map(([h, n]) => <button key={h} type="button" onClick={() => bukaPanel(h)} className={tombol}>{n}</button>)}
                    </div>
                  </div>
                )
              ) : (
                <div className="p-3">
                  <p className="px-1 pb-2 text-xs text-[#cdbb9d]">Lompat ke bagian halaman di kanvas.</p>
                  {struktur.length === 0 && <p className="px-1 text-sm text-[#cdbb9d]">Memuat bagian halaman...</p>}
                  <ul className="space-y-1.5">
                    {struktur.map((b) => (
                      <li key={b.indeks}>
                        <button type="button" onClick={() => kirimKanvas({ type: "lompat", indeks: b.indeks })} className="w-full rounded-lg border border-white/10 px-3 py-2.5 text-left text-sm hover:border-[#d9a441] hover:text-[#d9a441]">{b.label}</button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
