// PAKET-45: tombol kembali di profil redaksi. Dari artikel -> "Kembali ke artikel"; selain itu -> "Susunan Redaksi".
import Link from "next/link";

export function TautanKembali({ slugArtikel }: { slugArtikel?: string }) {
  const href = slugArtikel ? `/artikel/${slugArtikel}` : "/tentang/redaksi";
  return (
    <Link href={href} className="text-sm text-ms-cream/60 hover:text-ms-gold">
      &larr; {slugArtikel ? "Kembali ke artikel" : "Susunan Redaksi"}
    </Link>
  );
}
