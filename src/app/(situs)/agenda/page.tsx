// PAKET-2C
import { getTeksHalaman } from "@/lib/teks-halaman";
import { AgendaKartu } from "@/components/home/AgendaKartu";

export const metadata = { title: "Agenda Kegiatan" };

export default async function Agenda() {
  const th = await getTeksHalaman("agenda");
  return (
    <div className="-mb-16 min-h-[70vh] bg-ms-bg pb-24 text-ms-cream">
      <section className="hp-mepet mx-auto max-w-[90rem] px-1 pt-12 sm:px-6 md:px-10 lg:px-16">
        <h1 data-teks="halaman.agenda.judul" className="font-serif text-2xl sm:text-4xl font-bold md:text-5xl">{th.judul}</h1>
        <p data-teks="halaman.agenda.deskripsi" className="mt-3 max-w-2xl text-ms-cream/70">{th.deskripsi}</p>
        <AgendaKartu />
      </section>
    </div>
  );
}