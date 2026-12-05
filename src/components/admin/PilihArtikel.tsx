// PAKET-52: warna daftar hasil mengikuti tema CMS (terang/gelap) agar terbaca.
// PAKET-51: pemilih artikel untuk CMS. Mode satu (sorotan) atau banyak (daftar berurutan); nilainya dikirim lewat input tersembunyi.
"use client";
import { useMemo, useState } from "react";

export type OpsiArtikel = { id: number; title: string; tanggal: string };

export function PilihArtikel({ nama, semua, awal, banyak = false }: { nama: string; semua: OpsiArtikel[]; awal: number[]; banyak?: boolean }) {
  const [ids, setIds] = useState<number[]>(awal);
  const [q, setQ] = useState("");
  const peta = useMemo(() => new Map(semua.map((a) => [a.id, a])), [semua]);
  const hasil = useMemo(() => {
    const k = q.trim().toLowerCase();
    return semua.filter((a) => !ids.includes(a.id) && (!k || a.title.toLowerCase().includes(k))).slice(0, 8);
  }, [q, ids, semua]);

  const tambah = (id: number) => { setIds(banyak ? [...ids, id] : [id]); setQ(""); };
  const hapus = (id: number) => setIds(ids.filter((x) => x !== id));
  const pindah = (i: number, arah: number) => {
    const j = i + arah;
    if (j < 0 || j >= ids.length) return;
    const baru = [...ids];
    [baru[i], baru[j]] = [baru[j], baru[i]];
    setIds(baru);
  };

  return (
    <div className="mt-1 space-y-2">
      <input type="hidden" name={nama} value={banyak ? JSON.stringify(ids) : String(ids[0] ?? "")} />
      {ids.length > 0 ? (
        <ol className="space-y-1.5">
          {ids.map((id, i) => {
            const a = peta.get(id);
            if (!a) return null;
            return (
              <li key={id} className="flex items-center gap-2 rounded-lg border border-[var(--a-line)] bg-[var(--a-card2)] px-3 py-2 text-sm text-[var(--a-text)]">
                {banyak && <span className="a-muted w-5 shrink-0 text-xs">{i + 1}</span>}
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{a.title}</span>
                  <span className="a-muted block text-xs">{a.tanggal}</span>
                </span>
                {banyak && (
                  <>
                    <button type="button" onClick={() => pindah(i, -1)} disabled={i === 0} aria-label="Naikkan" className="a-btn-soft px-2 py-1 disabled:opacity-30">&uarr;</button>
                    <button type="button" onClick={() => pindah(i, 1)} disabled={i === ids.length - 1} aria-label="Turunkan" className="a-btn-soft px-2 py-1 disabled:opacity-30">&darr;</button>
                  </>
                )}
                <button type="button" onClick={() => hapus(id)} aria-label="Hapus dari pilihan" className="a-btn-soft px-2 py-1">&times;</button>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="a-muted text-xs">{banyak ? "Belum ada artikel dipilih (memakai pilihan otomatis)." : "Belum dipilih (memakai pilihan otomatis)."}</p>
      )}
      <input
        type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={banyak ? "Cari judul untuk menambah artikel..." : "Cari judul untuk memilih artikel..."}
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (hasil[0]) tambah(hasil[0].id); } }}
        className="w-full"
      />
      {q.trim() !== "" && (
        <ul className="max-h-60 overflow-y-auto rounded-lg border border-[var(--a-line)] bg-[var(--a-card2)] text-sm text-[var(--a-text)] shadow-lg">
          {hasil.length === 0 && <li className="a-muted px-3 py-2 text-xs">Tidak ada artikel terbit yang cocok.</li>}
          {hasil.map((a) => (
            <li key={a.id}>
              <button type="button" onClick={() => tambah(a.id)} className="block w-full px-3 py-2 text-left text-[var(--a-text)] hover:bg-[color-mix(in_srgb,var(--a-accent)_16%,transparent)]">
                <span className="block truncate">{a.title}</span>
                <span className="a-muted block text-xs">{a.tanggal}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
