import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { PemutarProvider } from "@/components/video/PemutarGlobal";
import { JembatanKanvas } from "@/components/pratinjau/JembatanKanvas";

export default function SitusLayout({ children }: { children: React.ReactNode }) {
  return (
    <PemutarProvider>
      <JembatanKanvas />
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1 pb-16">{children}</main>
        <Footer />
      </div>
    </PemutarProvider>
  );
}
