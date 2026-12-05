// PAKET-55: Pratinjau & Editor seluruh halaman situs
import { PratinjauEditor } from "@/components/pratinjau/PratinjauEditor";
import { requireReviewer } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function Pratinjau({ searchParams }: { searchParams: Promise<{ halaman?: string }> }) {
  await requireReviewer();
  const { halaman } = await searchParams;
  const awal = typeof halaman === "string" && halaman.startsWith("/") && !halaman.startsWith("//") && !halaman.startsWith("/admin") ? halaman : "/";
  return <PratinjauEditor awal={awal} />;
}
