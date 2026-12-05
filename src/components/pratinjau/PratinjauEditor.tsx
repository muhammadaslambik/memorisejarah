// PAKET-55: Pratinjau & Editor. Halaman situs tampil di kanvas (ukuran perangkat bisa dipilih); pada mode Edit,
// mengklik sebuah bagian membuka penyunting CMS yang sesuai di panel kanan. Setelah menyimpan, kanvas dimuat ulang otomatis.
"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

type Perangkat = { id: string; label: string; w: number; h: number };
const GRUP: { judul: string; item: Perangkat[] }[] = [
  { judul: "Desktop", item: [
    { id: "penuh", label: "Responsif (penuh)", w: 0, h: 0 }, { id: "d1920", label: "Desktop 1920\u00D71080", w: 1920, h: 1080 },
    { id: "d1440", label: "Desktop 1440\u00D7900", w: 1440, h: 900 }, { id: "l1280", label: "Laptop 1280\u00D7800", w: 1280, h: 800 },
    { id: "l1024", label: "Laptop kecil 1024\u00D7768", w: 1024, h: 768 },
  ] },
  { judul: "Tablet", item: [
    { id: "ipp13", label: "iPad Pro 13\" (1032\u00D71376)", w: 1032, h: 1376 }, { id: "ipair", label: "iPad Air (820\u00D71180)", w: 820, h: 1180 },
    { id: "ipmini", label: "iPad Mini (768\u00D71024)", w: 768, h: 1024 }, { id: "surf", label: "Surface Pro (912\u00D71368)", w: 912, h: 1368 },
  ] },
  { judul: "Ponsel", item: [
    { id: "i16pm", label: "iPhone 16 Pro Max (440\u00D7956)", w: 440, h: 956 }, { id: "i16", label: "iPhone 16 (393\u00D7852)", w: 393, h: 852 },
    { id: "ise", label: "iPhone SE (375\u00D7667)", w: 375, h: 667 }, { id: "px9", label: "Google Pixel 9 (412\u00D7915)", w: 412, h: 915 },
    { id: "s24", label: "Samsung Galaxy S24 (360\u00D7780)", w: 360, h: 780 }, { id: "a55", label: "Samsung Galaxy A55 (480\u00D71040)", w: 480, h: 1040 },
    { id: "fold", label: "Galaxy Z Fold, terlipat (344\u00D7882)", w: 344, h: 882 }, { id: "kecil", label: "Android kecil (320\u00D7568)", w: 320, h: 568 },
  ] },
];
const SEMUA = GRUP.flatMap((g) => g.item);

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

const tombol = "rounded-lg border border-white/15 px-3 py-1.5 text-sm text-[#f2e7d5] transition hover:border-[#d9a441] hover:text-[#d9a441]";
const pilih = "rounded-lg border border-white/15 bg-[#241a10] px-2.5 py-1.5 text-sm text-[#f2e7d5] outline-none focus:border-[#d9a441]";

export function PratinjauEditor({ awal }: { awal: string }) {
  const [src, setSrc] = useState(awal);
  const [alamat, setAlamat] = useState(awal);
  const [mode, setMode] = useState<"edit" | "lihat">("edit");
  const [perangkat, setPerangkat] = useState("penuh");
  const [kustom, setKustom] = useState({ w: 1000, h: 700 });
  const [panel, setPanel] = useState<string | null>(null);
  const [panelKunci, setPanelKunci] = useState(0);
  const [tab, setTab] = useState<"isian" | "struktur">("isian");
  const [struktur, setStruktur] = useState<{ indeks: number; label: string }[]>([]);
  const [ukuran, setUkuran] = useState({ w: 0, h: 0 });
  const kanvas = useRef<HTMLIFrameElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const modeRef = useRef(mode);
  const abaikan = useRef(0);
  modeRef.current = mode;

  const kirimKanvas = useCallback((d: Record<string, unknown>) => kanvas.current?.contentWindow?.postMessage({ pratinjau: true, ...d }, location.origin), []);
  const muatUlang = useCallback(() => { try { kanvas.current?.contentWindow?.location.reload(); } catch { setSrc((s) => s); } }, []);
  const bukaPanel = useCallback((url: string) => {
    setTab("isian");
    setPanel((lama) => {
      if (lama === url) { setPanelKunci((k) => k + 1); abaikan.current = 1; return lama; }
      abaikan.current = 1;
      return url;
    });
  }, []);

  // pesan dari jembatan di dalam kanvas
  useEffect(() => {
    const tangani = async (e: MessageEvent) => {
      if (e.origin !== location.origin || e.source !== kanvas.current?.contentWindow || !e.data?.pratinjau) return;
      const d = e.data as { type: string; path?: string; edit?: string; bagian?: { indeks: number; label: string }[] };
      if (d.type === "halaman") {
        setAlamat(d.path ?? "/");
        setStruktur([]);
        kirimKanvas({ type: "mode", edit: modeRef.current === "edit" });
      } else if (d.type === "struktur") {
        setStruktur(d.bagian ?? []);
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
  }, [bukaPanel, kirimKanvas]);

  useEffect(() => { kirimKanvas({ type: "mode", edit: mode === "edit" }); }, [mode, kirimKanvas]);

  // ukur area kanvas untuk menskalakan ukuran perangkat
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setUkuran({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const lompat = (p: string) => {
    const bersih = p.trim().startsWith("/") ? p.trim() : `/${p.trim()}`;
    if (bersih === src) muatUlang(); else setSrc(bersih);
    setAlamat(bersih);
  };

  const dev = perangkat === "kustom" ? { id: "kustom", label: "", w: kustom.w, h: kustom.h } : SEMUA.find((p) => p.id === perangkat) ?? SEMUA[0];
  const penuh = dev.w === 0;
  const skala = penuh || !ukuran.w ? 1 : Math.min(1, (ukuran.w - 32) / dev.w, (ukuran.h - 32) / dev.h);
  const alamatDikenal = HALAMAN.some(([h]) => h === alamat);

  return (
    <div className="fixed inset-0 z-[70] flex flex-col bg-[#15100b] text-[#f2e7d5]" style={{ fontFamily: "var(--font-cms), system-ui, sans-serif" }}>
      <div className="flex flex-wrap items-center gap-2 border-b border-white/10 bg-[#1b130c] px-3 py-2">
        <Link href="/admin" className={tombol}>&larr; Admin</Link>
        <strong className="mr-1 font-serif text-base">Pratinjau &amp; Editor</strong>
        <select aria-label="Halaman" value={alamatDikenal ? alamat : "__lain"} onChange={(e) => e.target.value !== "__lain" && lompat(e.target.value)} className={pilih}>
          {HALAMAN.map(([h, n]) => <option key={h} value={h}>{n}</option>)}
          <option value="__lain">Halaman lain</option>
        </select>
        <input
          value={alamat} onChange={(e) => setAlamat(e.target.value)} aria-label="Alamat halaman" spellCheck={false}
          onKeyDown={(e) => { if (e.key === "Enter") lompat(alamat); }}
          className={`${pilih} hidden w-56 md:block`}
        />
        <div className="flex overflow-hidden rounded-lg border border-white/15" role="group" aria-label="Mode">
          {(["edit", "lihat"] as const).map((m) => (
            <button key={m} type="button" onClick={() => setMode(m)} aria-pressed={mode === m}
              className={`px-3 py-1.5 text-sm ${mode === m ? "bg-[#d9a441] font-semibold text-[#1b1108]" : "text-[#f2e7d5] hover:text-[#d9a441]"}`}>
              {m === "edit" ? "Edit" : "Lihat"}
            </button>
          ))}
        </div>
        <select aria-label="Ukuran perangkat" value={perangkat} onChange={(e) => setPerangkat(e.target.value)} className={pilih}>
          {GRUP.map((g) => <optgroup key={g.judul} label={g.judul}>{g.item.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}</optgroup>)}
          <option value="kustom">Ukuran kustom...</option>
        </select>
        {perangkat === "kustom" && (
          <span className="flex items-center gap-1 text-sm">
            <input type="number" min={240} max={3000} value={kustom.w} onChange={(e) => setKustom({ ...kustom, w: Math.max(240, Number(e.target.value) || 240) })} className={`${pilih} w-20`} aria-label="Lebar" />
            &times;
            <input type="number" min={240} max={3000} value={kustom.h} onChange={(e) => setKustom({ ...kustom, h: Math.max(240, Number(e.target.value) || 240) })} className={`${pilih} w-20`} aria-label="Tinggi" />
          </span>
        )}
        <span className="ml-auto flex items-center gap-2">
          <button type="button" onClick={muatUlang} className={tombol}>&#8635; Muat ulang</button>
          <Link href={alamat.split("?")[0] || "/"} className={tombol}>Situs</Link>
        </span>
      </div>

      <div className="relative flex min-h-0 flex-1">
        <div ref={area} className="min-w-0 flex-1 overflow-auto bg-[#0f0b07] p-4 max-lg:p-2">
          <div className={penuh ? "h-full w-full" : "mx-auto"} style={penuh ? undefined : { width: dev.w * skala, height: dev.h * skala }}>
            <iframe
              ref={kanvas} name="pratinjau-kanvas" title="Pratinjau halaman" src={src}
              className="block rounded-md border border-white/10 bg-white"
              style={penuh ? { width: "100%", height: "100%" } : { width: dev.w, height: dev.h, transform: `scale(${skala})`, transformOrigin: "top left" }}
            />
          </div>
        </div>

        <aside className="flex w-[26rem] max-w-[46vw] shrink-0 flex-col border-l border-white/10 bg-[#1b130c] max-lg:absolute max-lg:inset-x-0 max-lg:bottom-0 max-lg:h-[62%] max-lg:w-full max-lg:max-w-none max-lg:border-l-0 max-lg:border-t">
          <div className="flex items-center border-b border-white/10">
            {(["isian", "struktur"] as const).map((t) => (
              <button key={t} type="button" onClick={() => setTab(t)}
                className={`flex-1 px-3 py-2.5 text-sm font-semibold ${tab === t ? "border-b-2 border-[#d9a441] text-[#d9a441]" : "text-[#cdbb9d] hover:text-[#f2e7d5]"}`}>
                {t === "isian" ? "Isian" : "Struktur"}
              </button>
            ))}
            {panel && tab === "isian" && <button type="button" onClick={() => setPanel(null)} aria-label="Tutup penyunting" className="px-3 text-lg text-[#cdbb9d] hover:text-[#f2e7d5]">&times;</button>}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto">
            {tab === "isian" ? (
              panel ? (
                <iframe
                  key={panelKunci} name="pratinjau-panel" title="Penyunting" src={panel} className="h-full w-full border-0"
                  onLoad={() => { if (abaikan.current > 0) abaikan.current--; else muatUlang(); }}
                />
              ) : (
                <div className="space-y-4 p-4 text-sm">
                  <p className="text-[#cdbb9d]">{mode === "edit" ? "Klik bagian mana saja di halaman untuk mengedit isinya di sini." : "Beralih ke mode Edit, lalu klik bagian halaman untuk mengeditnya."}</p>
                  <p className="font-semibold">Buka penyunting langsung</p>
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
      </div>
    </div>
  );
}
