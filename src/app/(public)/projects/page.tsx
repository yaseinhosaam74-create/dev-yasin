import MaintenanceGuard from "@/components/MaintenanceGuard";
import Projects from "@/components/Projects";

export default function ProjectsPage() {
  return (
    <MaintenanceGuard pageId="projects">
      <main className="min-h-screen bg-light-bg">
        <Projects />
      </main>
    </MaintenanceGuard>
  );
}
