import type { ReactNode } from "react";
import { Space_Grotesk } from "next/font/google";
import "../(public)/globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

// This is a separate root layout for the obscured admin routes. It intentionally
// renders no public Navbar or Footer — only the required document shell.
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`dark ${spaceGrotesk.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background font-sans text-text">
        {children}
      </body>
    </html>
  );
}
