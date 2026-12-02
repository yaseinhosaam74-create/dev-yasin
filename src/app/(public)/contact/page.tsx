import Contact from "@/components/Contact";
import MaintenanceGuard from "@/components/MaintenanceGuard";

export default function ContactPage() {
  return (
    <MaintenanceGuard pageId="contact">
      <main className="min-h-screen bg-light-bg pt-32 pb-16">
        <Contact />
      </main>
    </MaintenanceGuard>
  );
}
