"use client";

import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { BriefcaseBusiness, GitBranch } from "lucide-react";
import { db } from "@/lib/firebase";

export default function Footer() {
  const [githubUrl, setGithubUrl] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");

  useEffect(() => {
    const unsubscribe = onSnapshot(
      doc(db, "settings", "main"),
      (snapshot) => {
        const data = snapshot.data();
        setGithubUrl(
          typeof data?.githubUrl === "string" ? data.githubUrl.trim() : "",
        );
        setLinkedinUrl(
          typeof data?.linkedinUrl === "string" ? data.linkedinUrl.trim() : "",
        );
      },
      (error) => {
        console.error("Error fetching site settings: ", error);
      },
    );

    return () => unsubscribe();
  }, []);

  const socials = [
    { label: "GitHub", href: githubUrl, icon: GitBranch },
    { label: "LinkedIn", href: linkedinUrl, icon: BriefcaseBusiness },
  ].filter((social) => social.href !== "");

  return (
    <footer className="border-t border-zinc-800 bg-black px-6 py-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 sm:flex-row">
        <p className="text-center text-sm text-white/40 sm:text-left">
          © 2024 Yasin Hosaam. All rights reserved.
        </p>

        {socials.length > 0 && (
          <div className="flex items-center gap-3">
            {socials.map(({ label, href, icon: Icon }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-zinc-800 bg-zinc-900/60 p-2.5 text-white/50 transition-all duration-300 hover:-translate-y-1 hover:border-[#FF0000] hover:text-[#FF0000] hover:shadow-[0_0_20px_rgba(255,0,0,0.3)]"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        )}
      </div>
    </footer>
  );
}
