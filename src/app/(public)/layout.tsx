import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import AiAssistant from "@/components/ai-assistant";
import { PageTransition, ScrollProgress } from "@/components/route-effects";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ScrollProgress />
      <Navbar />
      <main id="main-content" className="min-w-0 flex-1 bg-[#0d4a34]">
        <PageTransition>{children}</PageTransition>
      </main>
      <Footer />
      <AiAssistant />
    </>
  );
}
