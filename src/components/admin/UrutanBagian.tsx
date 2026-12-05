// PAKET-54: atur urutan dan tampil/sembunyi bagian beranda. Nilai dikirim lewat dua input tersembunyi (JSON).
"use client";
import { useState } from "react";

export function UrutanBagian({ awal, sembunyiAwal, label }: { awal: string[]; sembunyiAwal: string[]; label: Record<string, string> }) {
  const [urut, setUrut] = useState<string[]>(awal);
  const [sembunyi, setSembunyi] = useState<string[]>(sembunyiAwal);
  const pindah = (i: number, arah: number) => {
    const j = i + arah;
    if (j < 0 || j >= urut.length) return;
    const baru = [...urut];
    [baru[i], baru[j]] = [baru[j], baru[i]];
    setUrut(baru);
  };
  const alih = (id: string) => setSembunyi(sembunyi.includes(id) ? sembunyi.filter((x) => x !== id) : [...sembunyi, id]);
  return (
    <div className="mt-1">
      <input type="hidden" name="urutan" value={JSON.stringify(urut)} />
      <input type="hidden" name="sembunyi" value={JSON.stringify(sembunyi)} />
      <ol className="space-y-1.5">
        {urut.map((id, i) => (
          <li key={id} className="flex items-center gap-3 rounded-lg border border-[var(--a-line)] bg-[var(--a-card2)] px-3 py-2 text-sm text-[var(--a-text)]">
            <span className="a-muted w-5 shrink-0 text-xs">{i + 1}</span>
            <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2">
              <input type="checkbox" checked={!sembunyi.includes(id)} onChange={() => alih(id)} />
              <span className={`truncate ${sembunyi.includes(id) ? "opacity-50 line-through" : ""}`}>{label[id] ?? id}</span>
            </label>
            <button type="button" onClick={() => pindah(i, -1)} disabled={i === 0} aria-label="Naikkan" className="a-btn-soft px-2 py-1 disabled:opacity-30">&uarr;</button>
            <button type="button" onClick={() => pindah(i, 1)} disabled={i === urut.length - 1} aria-label="Turunkan" className="a-btn-soft px-2 py-1 disabled:opacity-30">&darr;</button>
          </li>
        ))}
      </ol>
    </div>
  );
}
