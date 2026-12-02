import Hero from "@/components/Hero";
import MaintenanceGuard from "@/components/MaintenanceGuard";

export default function Home() {
  return (
    <MaintenanceGuard pageId="home">
      <main className="min-h-screen bg-light-bg">
        <Hero />
      </main>
    </MaintenanceGuard>
  );
}
