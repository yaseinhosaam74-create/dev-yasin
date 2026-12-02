import About from "@/components/About";
import MaintenanceGuard from "@/components/MaintenanceGuard";

export default function AboutPage() {
  return (
    <MaintenanceGuard pageId="about">
      <main className="min-h-screen bg-light-bg pt-32 pb-16">
        <About />
      </main>
    </MaintenanceGuard>
  );
}
