// PAKET-12D3: nama penulis di artikel = tautan ke halaman penulis /nama-penulis (atau halaman tulisan bila belum punya profil).
// PAKET-45: bila datang dari sebuah artikel, slug artikel dibawa lewat ?dari= agar tombol kembali di profil bisa "Kembali ke artikel".
import Link from "next/link";
import type { RingkasPenulis } from "@/lib/penulis";

export function PenulisInfo({ data, dariArtikel }: { data: RingkasPenulis; dariArtikel?: string }) {
  const href = data.profilSlug
    ? `/${data.profilSlug}${dariArtikel ? `?dari=${encodeURIComponent(dariArtikel)}` : ""}`
    : `/penulis/${data.id}`;
  return (
    <Link href={href} className="font-semibold text-ms-gold underline decoration-dotted underline-offset-4 hover:decoration-solid">
      {data.nama.split(",")[0]}
    </Link>
  );
}
