"use client";

import dynamic from "next/dynamic";

const AdminLogin = dynamic(() => import("@/components/AdminLogin"), {
  ssr: false,
  loading: () => (
    <main className="flex min-h-screen items-center justify-center bg-light-bg">
      <p className="text-sm text-light-muted">Loading...</p>
    </main>
  ),
});

export default function LoginPage() {
  return <AdminLogin />;
}
