import type { ReactNode } from "react";

// Admin routes share the root document shell but keep a native cursor so
// form controls remain precise while the public site uses the custom cursor.
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="admin-ui flex min-h-full flex-1 cursor-auto flex-col bg-light-bg font-sans text-light-text">
      {children}
    </div>
  );
}
