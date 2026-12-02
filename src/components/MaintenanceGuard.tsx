"use client";

import { useEffect, useState, type ReactNode } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { motion } from "framer-motion";
import { Wrench } from "lucide-react";
import { db } from "@/lib/firebase";

export type MaintenancePageId = "home" | "about" | "projects" | "contact";

type MaintenanceGuardProps = {
  children: ReactNode;
  /** When provided, the matching settings/pages entry is checked too. */
  pageId?: MaintenancePageId;
};

const DEFAULT_GLOBAL_MESSAGE =
  "We're currently making some improvements. The site will be back online shortly.";
const DEFAULT_PAGE_MESSAGE =
  "This section is currently under maintenance. Please check back soon.";

const asString = (value: unknown): string =>
  typeof value === "string" ? value : "";

function readRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : {};
}

function MaintenanceScreen({
  message,
  eyebrow,
  title,
  fullScreen,
}: {
  message: string;
  eyebrow: string;
  title: string;
  fullScreen: boolean;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={
        fullScreen
          ? "fixed inset-0 z-[100] flex min-h-screen items-center justify-center bg-light-bg px-6 py-24"
          : "relative isolate flex min-h-[60vh] items-center justify-center overflow-hidden bg-light-bg px-6 py-24"
      }
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,color-mix(in_srgb,var(--color-brand-accent)_12%,transparent),transparent_60%)]"
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 mx-auto max-w-xl text-center"
      >
        <span className="mx-auto mb-8 flex h-16 w-16 items-center justify-center rounded-2xl border border-brand-accent/40 bg-brand-accent/10 text-brand-accent shadow-[0_0_40px_color-mix(in_srgb,var(--color-brand-accent)_15%,transparent)]">
          <Wrench className="h-7 w-7" />
        </span>

        <p className="text-[11px] font-semibold tracking-[0.35em] text-brand-accent uppercase">
          {eyebrow}
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-light-text sm:text-4xl">
          {title}
        </h1>
        <div className="mx-auto mt-4 h-px w-16 bg-brand-accent" />
        <p className="mt-6 text-base leading-relaxed whitespace-pre-line text-light-muted">
          {message}
        </p>
      </motion.div>
    </div>
  );
}

export default function MaintenanceGuard({
  children,
  pageId,
}: MaintenanceGuardProps) {
  const [globalMaintenanceMode, setGlobalMaintenanceMode] = useState(false);
  const [globalMaintenanceMessage, setGlobalMaintenanceMessage] =
    useState("");
  const [pageMaintenanceMode, setPageMaintenanceMode] = useState(false);
  const [pageMaintenanceMessage, setPageMaintenanceMessage] = useState("");

  useEffect(() => {
    const unsubscribeGlobal = onSnapshot(
      doc(db, "settings", "global"),
      (snapshot) => {
        const data = snapshot.data() ?? {};
        setGlobalMaintenanceMode(data.globalMaintenanceMode === true);
        setGlobalMaintenanceMessage(asString(data.globalMaintenanceMessage));
      },
      (error) =>
        console.error("Error fetching global maintenance settings: ", error),
    );

    let unsubscribePages: (() => void) | undefined;

    if (pageId) {
      unsubscribePages = onSnapshot(
        doc(db, "settings", "pages"),
        (snapshot) => {
          const data = readRecord(snapshot.data());
          const pageConfig = readRecord(data[pageId]);
          setPageMaintenanceMode(pageConfig.pageMaintenanceMode === true);
          setPageMaintenanceMessage(
            asString(pageConfig.pageMaintenanceMessage),
          );
        },
        (error) =>
          console.error("Error fetching page maintenance settings: ", error),
      );
    }

    return () => {
      unsubscribeGlobal();
      unsubscribePages?.();
    };
  }, [pageId]);

  // Global maintenance wins and hides everything else on the site.
  if (globalMaintenanceMode) {
    return (
      <MaintenanceScreen
        eyebrow="Site status"
        title="We'll be right back"
        message={
          globalMaintenanceMessage.trim() || DEFAULT_GLOBAL_MESSAGE
        }
        fullScreen
      />
    );
  }

  // Per-section maintenance replaces only the wrapped section.
  if (pageId && pageMaintenanceMode) {
    return (
      <MaintenanceScreen
        eyebrow="Section status"
        title="Temporarily unavailable"
        message={pageMaintenanceMessage.trim() || DEFAULT_PAGE_MESSAGE}
        fullScreen={false}
      />
    );
  }

  return <>{children}</>;
}
