"use client";

import dynamic from "next/dynamic";

const AdminDashboard = dynamic(() => import("@/components/AdminDashboard"), {
  ssr: false,
  loading: () => (
    <main className="flex min-h-screen items-center justify-center bg-black">
      <p className="text-sm text-white/50">Loading...</p>
    </main>
  ),
});

export default function DashboardPage() {
  return <AdminDashboard />;
}
