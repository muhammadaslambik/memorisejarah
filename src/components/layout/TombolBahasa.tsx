// PAKET-12C: tombol bahasa (ikon bumi). Terjemahan otomatis memakai Google Translate; skripnya baru dimuat
// setelah pengunjung memilih bahasa selain Indonesia. Teks asli situs tetap bahasa Indonesia.
"use client";
import { useEffect, useRef, useState } from "react";
import { useTutupLuar } from "@/lib/tutup-luar";
import { pasangPengamanTerjemah } from "@/lib/aman-terjemah";

const BAHASA = [
  { kode: "id", nama: "Bahasa Indonesia" },
  { kode: "jw", nama: "Basa Jawa" },
  { kode: "su", nama: "Basa Sunda" },
  { kode: "ms", nama: "Bahasa Melayu" },
  { kode: "ar", nama: "\u0627\u0644\u0639\u0631\u0628\u064A\u0629 (Arab)" },
  { kode: "zh-CN", nama: "\u4E2D\u6587 (Mandarin)" },
  { kode: "en", nama: "English" },
  { kode: "fr", nama: "Fran\u00E7ais" },
  { kode: "ru", nama: "\u0420\u0443\u0441\u0441\u043A\u0438\u0439" },
  { kode: "es", nama: "Espa\u00F1ol" },
];
// PAKET-50: seluruh tombol bahasa bersifat notranslate (nama bahasa harus tetap asli), jadi keterangan dan label tombol
// diterjemahkan dengan kamus sendiri mengikuti bahasa yang sedang aktif.
const CATATAN: Record<string, string> = {
  id: "Terjemahan otomatis oleh Google Translate. Teks asli situs berbahasa Indonesia.",
  jw: "Terjemahan otomatis dening Google Translate. Teks asli situs iki nganggo basa Indonesia.",
  su: "Tarjamahan otomatis ku Google Translate. T\u00E9ks asli situs ieu dina basa Indon\u00E9sia.",
  ms: "Terjemahan automatik oleh Google Translate. Teks asal laman web ini dalam bahasa Indonesia.",
  ar: "\u062A\u0631\u062C\u0645\u0629 \u062A\u0644\u0642\u0627\u0626\u064A\u0629 \u0628\u0648\u0627\u0633\u0637\u0629 Google Translate. \u0627\u0644\u0646\u0635 \u0627\u0644\u0623\u0635\u0644\u064A \u0644\u0644\u0645\u0648\u0642\u0639 \u0628\u0627\u0644\u0644\u063A\u0629 \u0627\u0644\u0625\u0646\u062F\u0648\u0646\u064A\u0633\u064A\u0629.",
  "zh-CN": "\u7531 Google \u7FFB\u8BD1\u81EA\u52A8\u7FFB\u8BD1\u3002\u672C\u7AD9\u539F\u6587\u4E3A\u5370\u5EA6\u5C3C\u897F\u4E9A\u8BED\u3002",
  en: "Automatically translated by Google Translate. The site\u2019s original text is in Indonesian.",
  fr: "Traduction automatique par Google Traduction. Le texte original du site est en indon\u00E9sien.",
  ru: "\u0410\u0432\u0442\u043E\u043C\u0430\u0442\u0438\u0447\u0435\u0441\u043A\u0438\u0439 \u043F\u0435\u0440\u0435\u0432\u043E\u0434 \u043E\u0442 Google Translate. \u041E\u0440\u0438\u0433\u0438\u043D\u0430\u043B\u044C\u043D\u044B\u0439 \u0442\u0435\u043A\u0441\u0442 \u0441\u0430\u0439\u0442\u0430 \u2014 \u043D\u0430 \u0438\u043D\u0434\u043E\u043D\u0435\u0437\u0438\u0439\u0441\u043A\u043E\u043C \u044F\u0437\u044B\u043A\u0435.",
  es: "Traducci\u00F3n autom\u00E1tica de Google Translate. El texto original del sitio est\u00E1 en indonesio.",
};
const PILIH: Record<string, string> = {
  id: "Pilih bahasa", jw: "Pilih basa", su: "Pilih basa", ms: "Pilih bahasa",
  ar: "\u0627\u062E\u062A\u0631 \u0627\u0644\u0644\u063A\u0629", "zh-CN": "\u9009\u62E9\u8BED\u8A00",
  en: "Choose language", fr: "Choisir la langue", ru: "\u0412\u044B\u0431\u0440\u0430\u0442\u044C \u044F\u0437\u044B\u043A", es: "Elegir idioma",
};
const SUMBER = "https://translate.google.com/translate_a/element.js?cb=msTerjemahSiap";

type GT = { translate: { TranslateElement: new (opsi: object, id: string) => unknown } };
type W = Window & { msTerjemahSiap?: () => void; google?: GT };

const kodeAktif = (): string => {
  const m = document.cookie.match(/(?:^|;\s*)googtrans=([^;]*)/);
  const k = m ? decodeURIComponent(m[1]).split("/")[2] : "";
  return k && BAHASA.some((b) => b.kode === k) ? k : "id";
};

const hapusKuki = () => {
  const mati = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
  document.cookie = mati;
  const bagian = location.hostname.split(".");
  for (let i = 0; i < bagian.length - 1; i++) {
    const d = bagian.slice(i).join(".");
    document.cookie = `${mati}; domain=${d}`;
    document.cookie = `${mati}; domain=.${d}`;
  }
};

const muatWidget = () => {
  if (document.getElementById("ms-gt")) return;
  pasangPengamanTerjemah(); // cegah halaman runtuh ketika React mengubah teks yang sudah dibungkus Google Translate
  const w = window as W;
  const wadah = document.createElement("div");
  wadah.id = "google_translate_element";
  wadah.className = "notranslate";
  wadah.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
  document.body.appendChild(wadah);
  w.msTerjemahSiap = () => {
    if (w.google) new w.google.translate.TranslateElement({ pageLanguage: "id", includedLanguages: "jw,su,ms,ar,zh-CN,en,fr,ru,es", autoDisplay: false }, "google_translate_element");
  };
  const s = document.createElement("script");
  s.id = "ms-gt";
  s.src = SUMBER;
  s.async = true;
  document.body.appendChild(s);
};

export function TombolBahasa({ className }: { className: string }) {
  const [buka, setBuka] = useState(false);
  const [aktif, setAktif] = useState("id");
  const kotak = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const k = kodeAktif();
    setAktif(k);
    if (k !== "id") muatWidget();
  }, []);

  useTutupLuar(buka, [kotak], () => setBuka(false)); // PAKET-15K: klik di luar hanya menutup

  const pilih = (kode: string) => {
    setBuka(false);
    if (kode === aktif) return;
    hapusKuki();
    if (kode !== "id") document.cookie = `googtrans=/id/${kode}; path=/`;
    location.reload();
  };

  const g = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <div ref={kotak} className="relative notranslate">
      <button type="button" onClick={() => setBuka(!buka)} aria-label={PILIH[aktif]} aria-expanded={buka} title={PILIH[aktif]} className={className}>
        <svg {...g} className="h-5 w-5" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
        </svg>
      </button>
      {buka && (
        <div className="fixed inset-x-3 top-16 z-50 max-h-[calc(100vh-5rem)] overflow-y-auto rounded-xl border border-ms-line bg-ms-surface p-2 shadow-2xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:w-56" role="menu">
          {BAHASA.map((b) => (
            <button
              key={b.kode}
              type="button"
              role="menuitemradio"
              aria-checked={b.kode === aktif}
              onClick={() => pilih(b.kode)}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:text-ms-gold ${b.kode === aktif ? "font-semibold text-ms-gold" : "text-ms-cream/80"}`}
            >
              <span>{b.nama}</span>
              {b.kode === aktif && <span aria-hidden="true">&#10003;</span>}
            </button>
          ))}
          <p dir={aktif === "ar" ? "rtl" : undefined} className="mt-1 border-t border-ms-line px-3 pt-2 text-[11px] leading-snug text-ms-cream/55">{CATATAN[aktif] ?? CATATAN.id}</p>
        </div>
      )}
    </div>
  );
}
