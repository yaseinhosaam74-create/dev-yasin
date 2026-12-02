"use client";

import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { onAuthStateChanged, signOut } from "firebase/auth";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  ContactRound,
  Edit,
  FolderKanban,
  Globe2,
  Home,
  Info,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Plus,
  Save,
  Search,
  Settings2,
  Share2,
  ShieldAlert,
  Trash2,
  UploadCloud,
  X,
  type LucideIcon,
} from "lucide-react";
import AdminAnalytics from "@/components/AdminAnalytics";
import { SKILLS_MAP, SOCIALS_MAP } from "@/lib/constants";
import { auth, db } from "@/lib/firebase";

type SectionId =
  | "dashboard"
  | "analytics"
  | "global"
  | "home"
  | "about"
  | "projects"
  | "contact"
  | "socials"
  | "seo";

type PageKey = Extract<SectionId, "home" | "about" | "projects" | "contact">;

type PageConfig = {
  pageMaintenanceMode: boolean;
  pageMaintenanceMessage: string;
  content?: Record<string, unknown>;
};

type PagesConfig = Record<PageKey, PageConfig>;

type Project = {
  id: string;
  title: string;
  description: string;
  techStack: string[];
  link: string;
  githubRepo: string;
  imageUrl: string;
  imageUrls: string[];
};

type SocialLink = {
  id: string;
  platform: string;
  url: string;
  isVisible: boolean;
};

type Feedback = {
  kind: "success" | "error";
  message: string;
};

type NavItem = {
  id: SectionId;
  label: string;
  hint: string;
  icon: LucideIcon;
};

const NAV_ITEMS: NavItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    hint: "Overview & quick actions",
    icon: LayoutDashboard,
  },
  {
    id: "analytics",
    label: "Analytics",
    hint: "Traffic & engagement",
    icon: BarChart3,
  },
  {
    id: "global",
    label: "Global Settings",
    hint: "Brand, logo, maintenance",
    icon: Settings2,
  },
  {
    id: "home",
    label: "Home Page",
    hint: "Hero & page status",
    icon: Home,
  },
  {
    id: "about",
    label: "About Page",
    hint: "Bio, stack, gallery",
    icon: Info,
  },
  {
    id: "projects",
    label: "Projects",
    hint: "Portfolio entries",
    icon: FolderKanban,
  },
  {
    id: "contact",
    label: "Contact Page",
    hint: "Form copy & status",
    icon: ContactRound,
  },
  {
    id: "socials",
    label: "Socials",
    hint: "Public links & icons",
    icon: Share2,
  },
  {
    id: "seo",
    label: "SEO",
    hint: "Metadata & tracking",
    icon: Search,
  },
];

const asString = (value: unknown): string =>
  typeof value === "string" ? value : "";

function readRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : {};
}

function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];

  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
}

function toSocialLinks(value: unknown): SocialLink[] {
  if (!Array.isArray(value)) return [];

  return value
    .filter(
      (item): item is Record<string, unknown> =>
        typeof item === "object" && item !== null,
    )
    .map((item) => ({
      id: crypto.randomUUID(),
      platform: asString(item.platform),
      url: asString(item.url),
      isVisible: item.isVisible === true,
    }))
    .filter((link) => link.platform.trim() && link.url.trim());
}

function createEmptyPageConfig(): PageConfig {
  return {
    pageMaintenanceMode: false,
    pageMaintenanceMessage: "",
  };
}

function createEmptyPages(): PagesConfig {
  return {
    home: createEmptyPageConfig(),
    about: createEmptyPageConfig(),
    projects: createEmptyPageConfig(),
    contact: createEmptyPageConfig(),
  };
}

function readPageConfig(value: unknown): PageConfig {
  const data = readRecord(value);
  return {
    pageMaintenanceMode: data.pageMaintenanceMode === true,
    pageMaintenanceMessage: asString(data.pageMaintenanceMessage),
    content: readRecord(data.content),
  };
}

function normalizeKeywords(value: string): string {
  return value
    .split(",")
    .map((keyword) => keyword.trim())
    .filter(Boolean)
    .join(", ");
}

async function uploadImage(file: File): Promise<string> {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    throw new Error("Cloudinary is not configured. Check your .env.local values.");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", uploadPreset);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    { method: "POST", body: formData },
  );

  if (!response.ok) {
    throw new Error(`Upload failed with status ${response.status}`);
  }

  const data: { secure_url?: string } = await response.json();
  const secureUrl = asString(data.secure_url).trim();
  if (!secureUrl) {
    throw new Error("Cloudinary did not return a secure_url");
  }

  return secureUrl;
}

const inputClass =
  "w-full rounded-xl border border-light-text/10 bg-light-surface px-4 py-3 text-sm text-light-text placeholder:text-light-muted/70 transition-colors duration-200 focus:border-brand-accent focus:ring-1 focus:ring-brand-accent/40 focus:outline-none";
const textareaClass = `${inputClass} resize-y`;
const fileInputClass =
  "w-full rounded-xl border border-light-text/10 bg-light-surface px-4 py-3 text-sm text-light-muted transition-colors duration-200 file:mr-4 file:rounded-full file:border-0 file:bg-brand-accent file:px-4 file:py-2 file:text-xs file:font-semibold file:text-light-text hover:file:bg-brand-accent focus:border-brand-accent focus:ring-1 focus:ring-brand-accent/40 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60";
const primaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-brand-accent bg-brand-accent px-5 py-2.5 text-sm font-semibold tracking-wide text-light-text shadow-lg shadow-brand-accent/40 transition-all duration-200 hover:scale-105 hover:border-brand-accent hover:bg-brand-accent hover:shadow-brand-accent/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent disabled:cursor-not-allowed disabled:opacity-60";
const secondaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-light-text/10 bg-light-surface px-5 py-2.5 text-sm font-semibold tracking-wide text-light-muted transition-all duration-200 hover:scale-105 hover:border-brand-accent hover:text-light-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent disabled:cursor-not-allowed disabled:opacity-60";
const iconButtonClass =
  "inline-flex h-8 w-8 items-center justify-center rounded-lg border border-light-text/10 text-light-muted/70 transition-all duration-200 hover:scale-105 hover:border-brand-accent hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent";
const cardClass =
  "rounded-2xl border border-light-text/10 bg-light-surface p-5 shadow-xl shadow-light-text/10 transition-all duration-300 hover:border-[#FF4D4D] hover:shadow-md sm:p-6";

function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="mb-2 block text-sm font-medium text-light-muted"
      >
        {label}
      </label>
      {children}
      {hint && <p className="mt-2 text-xs text-light-muted/70">{hint}</p>}
    </div>
  );
}

function ToggleRow({
  id,
  label,
  description,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-6 rounded-xl border border-light-text/10 bg-light-surface p-4 transition-all duration-300 hover:border-[#FF4D4D] hover:shadow-md">
      <div>
        <label htmlFor={id} className="text-sm font-medium text-light-text">
          {label}
        </label>
        <p className="mt-1 text-xs leading-relaxed text-light-muted/70">
          {description}
        </p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent ${
          checked
            ? "border-brand-accent bg-brand-accent"
            : "border-light-text/10 bg-light-surface"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-light-surface shadow transition-transform duration-200 ${
            checked ? "translate-x-5" : "translate-x-0.5"
          }`}
        />
      </button>
    </div>
  );
}

function StatusBanner({ feedback }: { feedback?: Feedback | null }) {
  if (!feedback) return null;

  const isSuccess = feedback.kind === "success";
  const Icon = isSuccess ? CheckCircle2 : AlertCircle;

  return (
    <div
      role={isSuccess ? "status" : "alert"}
      className={`mb-5 flex items-center gap-3 rounded-xl border px-4 py-3 text-sm ${
        isSuccess
          ? "border-brand-accent/30 bg-brand-accent/10 text-light-text"
          : "border-brand-accent/40 bg-brand-accent/30 text-brand-accent"
      }`}
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span>{feedback.message}</span>
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-6 flex items-start gap-4">
      <span className="mt-2 h-px w-8 shrink-0 bg-brand-accent" />
      <div>
        <p className="text-[11px] font-semibold tracking-[0.3em] text-brand-accent uppercase">
          {eyebrow}
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-light-text sm:text-3xl">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-light-muted/70">
          {description}
        </p>
      </div>
    </div>
  );
}

function SaveBar({
  note,
  saving,
  onSave,
}: {
  note: string;
  saving: boolean;
  onSave: () => void;
}) {
  return (
    <div className="sticky bottom-4 z-20 mt-6 flex flex-col gap-3 rounded-2xl border border-light-text/10 bg-light-bg px-4 py-4 shadow-2xl shadow-light-text/10 backdrop-blur-xl transition-all duration-300 hover:border-[#FF4D4D] hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2 text-xs text-light-muted/70">
        <ShieldAlert className="h-4 w-4 shrink-0 text-brand-accent" />
        <span>{note}</span>
      </div>
      <button
        type="button"
        onClick={onSave}
        disabled={saving}
        className={primaryButtonClass}
      >
        {saving ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Saving...
          </>
        ) : (
          <>
            <Save className="h-4 w-4" />
            Save Changes
          </>
        )}
      </button>
    </div>
  );
}

export default function ControlPage() {
  const router = useRouter();

  const [activeSection, setActiveSection] = useState<SectionId>("dashboard");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [checking, setChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [savingSection, setSavingSection] = useState("");
  const [loadError, setLoadError] = useState("");
  const [feedback, setFeedback] = useState<Partial<Record<SectionId, Feedback>>>(
    {},
  );

  // Global settings (settings/global).
  const [siteTitle, setSiteTitle] = useState("");
  const [siteDescription, setSiteDescription] = useState("");
  const [siteLogoUrl, setSiteLogoUrl] = useState("");
  const [marqueeText, setMarqueeText] = useState("");
  const [globalMaintenanceMode, setGlobalMaintenanceMode] = useState(false);
  const [globalMaintenanceMessage, setGlobalMaintenanceMessage] = useState("");
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [logoError, setLogoError] = useState("");

  // Home page content.
  const [heroName, setHeroName] = useState("");
  const [heroTagline, setHeroTagline] = useState("");

  // About page content.
  const [aboutTitle, setAboutTitle] = useState("");
  const [aboutBio, setAboutBio] = useState("");
  const [aboutTechStack, setAboutTechStack] = useState<string[]>([]);
  const [newAboutTech, setNewAboutTech] = useState("");
  const [aboutImages, setAboutImages] = useState<string[]>([]);
  const [aboutImageUrl, setAboutImageUrl] = useState("");
  const [uploadingAboutImage, setUploadingAboutImage] = useState(false);
  const [aboutImageError, setAboutImageError] = useState("");

  // Projects collection.
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectTitle, setProjectTitle] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [projectTechStack, setProjectTechStack] = useState<string[]>([]);
  const [projectLink, setProjectLink] = useState("");
  const [projectGithubRepo, setProjectGithubRepo] = useState("");
  const [projectImageUrl, setProjectImageUrl] = useState("");
  const [projectImageUrls, setProjectImageUrls] = useState<string[]>([]);
  const [projectImageInput, setProjectImageInput] = useState("");
  const [projectImageMode, setProjectImageMode] = useState<"file" | "url">(
    "file",
  );
  const [uploadingProjectImage, setUploadingProjectImage] = useState(false);
  const [projectImageError, setProjectImageError] = useState("");
  const [editingProjectId, setEditingProjectId] = useState("");
  const [submittingProject, setSubmittingProject] = useState(false);

  // Contact page content.
  const [contactPageHeading, setContactPageHeading] = useState("");
  const [contactPageIntro, setContactPageIntro] = useState("");
  const [contactPageEmail, setContactPageEmail] = useState("");

  // Per-page maintenance configuration (settings/pages).
  const [pagesConfig, setPagesConfig] = useState<PagesConfig>(createEmptyPages());

  // Social links.
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [socialPlatform, setSocialPlatform] = useState("");
  const [socialUrl, setSocialUrl] = useState("");

  // SEO settings.
  const [seoHomeTitle, setSeoHomeTitle] = useState("");
  const [seoHomeDescription, setSeoHomeDescription] = useState("");
  const [seoHomeKeywords, setSeoHomeKeywords] = useState("");
  const [seoAboutTitle, setSeoAboutTitle] = useState("");
  const [seoAboutDescription, setSeoAboutDescription] = useState("");
  const [seoAboutKeywords, setSeoAboutKeywords] = useState("");
  const [seoProjectsTitle, setSeoProjectsTitle] = useState("");
  const [seoProjectsDescription, setSeoProjectsDescription] = useState("");
  const [seoProjectsKeywords, setSeoProjectsKeywords] = useState("");
  const [seoContactTitle, setSeoContactTitle] = useState("");
  const [seoContactDescription, setSeoContactDescription] = useState("");
  const [seoContactKeywords, setSeoContactKeywords] = useState("");
  const [seoGoogleAnalyticsId, setSeoGoogleAnalyticsId] = useState("");

  const activeMeta =
    NAV_ITEMS.find((item) => item.id === activeSection) ?? NAV_ITEMS[0];

  const setSectionFeedback = (section: SectionId, next: Feedback | null) => {
    setFeedback((current) => {
      const updated = { ...current };
      if (next) updated[section] = next;
      else delete updated[section];
      return updated;
    });
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        setAuthenticated(false);
        setChecking(false);
        router.replace("/yh-login");
        return;
      }

      setAuthenticated(true);
      setChecking(false);
    });

    return () => unsubscribe();
  }, [router]);

  useEffect(() => {
    if (!authenticated) return;

    const unsubscribe = onSnapshot(
      collection(db, "projects"),
      (snapshot) => {
        setProjects(
          snapshot.docs.map((projectDoc) => {
            const data = projectDoc.data();
            const imageUrl = asString(data.imageUrl);
            const storedImages = toStringArray(data.imageUrls);
            return {
              id: projectDoc.id,
              title: asString(data.title) || "Untitled",
              description: asString(data.description),
              techStack: Array.isArray(data.techStack)
                ? data.techStack.filter(
                    (tech): tech is string => typeof tech === "string",
                  )
                : [],
              link: asString(data.link) || "#",
              githubRepo: asString(data.githubRepo),
              imageUrl,
              imageUrls:
                storedImages.length > 0
                  ? storedImages
                  : imageUrl
                    ? [imageUrl]
                    : [],
            };
          }),
        );
      },
      () => setLoadError("Unable to load projects."),
    );

    return () => unsubscribe();
  }, [authenticated]);

  useEffect(() => {
    if (!authenticated) return;

    let cancelled = false;

    const loadSettings = async () => {
      try {
        const [generalSnapshot, mainSnapshot, globalSnapshot, pagesSnapshot, socialsSnapshot, seoSnapshot] =
          await Promise.all([
            getDoc(doc(db, "settings", "general")),
            getDoc(doc(db, "settings", "main")),
            getDoc(doc(db, "settings", "global")),
            getDoc(doc(db, "settings", "pages")),
            getDoc(doc(db, "settings", "socials")),
            getDoc(doc(db, "settings", "seo")),
          ]);

        if (cancelled) return;

        const general = generalSnapshot.data() ?? {};
        const main = mainSnapshot.data() ?? {};
        const global = globalSnapshot.data() ?? {};
        const pages = pagesSnapshot.data() ?? {};
        const socials = socialsSnapshot.data() ?? {};
        const seo = seoSnapshot.data() ?? {};

        setSiteTitle(
          asString(global.siteTitle || general.siteTitle || main.siteTitle),
        );
        setSiteDescription(
          asString(
            global.siteDescription ||
              general.siteDescription ||
              main.siteDescription,
          ),
        );
        setSiteLogoUrl(
          asString(global.siteLogoUrl || general.faviconUrl || main.faviconUrl),
        );
        setMarqueeText(
          asString(
            general.marqueeText ||
              general.MarqueeText ||
              main.marqueeText ||
              main.MarqueeText,
          ),
        );
        setGlobalMaintenanceMode(global.globalMaintenanceMode === true);
        setGlobalMaintenanceMessage(asString(global.globalMaintenanceMessage));

        setHeroName(asString(main.heroName));
        setHeroTagline(asString(main.heroTagline));

        setAboutTitle(asString(general.aboutTitle || main.aboutTitle));
        setAboutBio(asString(general.aboutBio || main.aboutBio));
        setAboutTechStack(toStringArray(general.techStack ?? main.techStack));
        setAboutImages(toStringArray(general.aboutImages ?? main.aboutImages));

        const contactContent = readRecord(
          readRecord(pages.contact).content,
        );
        setContactPageHeading(asString(contactContent.heading));
        setContactPageIntro(asString(contactContent.intro));
        setContactPageEmail(asString(contactContent.email));

        setPagesConfig({
          home: readPageConfig(pages.home),
          about: readPageConfig(pages.about),
          projects: readPageConfig(pages.projects),
          contact: readPageConfig(pages.contact),
        });

        setSocialLinks(toSocialLinks(socials.links));

        setSeoHomeTitle(asString(seo.homeTitle));
        setSeoHomeDescription(asString(seo.homeDescription));
        setSeoHomeKeywords(asString(seo.homeKeywords));
        setSeoAboutTitle(asString(seo.aboutTitle));
        setSeoAboutDescription(asString(seo.aboutDescription));
        setSeoAboutKeywords(asString(seo.aboutKeywords));
        setSeoProjectsTitle(asString(seo.projectsTitle));
        setSeoProjectsDescription(asString(seo.projectsDescription));
        setSeoProjectsKeywords(asString(seo.projectsKeywords));
        setSeoContactTitle(asString(seo.contactTitle));
        setSeoContactDescription(asString(seo.contactDescription));
        setSeoContactKeywords(asString(seo.contactKeywords));
        setSeoGoogleAnalyticsId(asString(seo.googleAnalyticsId));
      } catch (error) {
        console.error("Error loading CMS settings: ", error);
        if (!cancelled) {
          setLoadError("Could not load settings. Fields are empty.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadSettings();

    return () => {
      cancelled = true;
    };
  }, [authenticated]);

  const buildGlobalPayload = () => ({
    siteTitle: siteTitle.trim(),
    siteDescription: siteDescription.trim(),
    siteLogoUrl: siteLogoUrl.trim(),
    globalMaintenanceMode,
    globalMaintenanceMessage: globalMaintenanceMessage.trim(),
  });

  const buildGeneralPayload = () => ({
    siteTitle: siteTitle.trim(),
    siteDescription: siteDescription.trim(),
    faviconUrl: siteLogoUrl.trim(),
    marqueeText: marqueeText.trim(),
    MarqueeText: marqueeText.trim(),
    aboutTitle: aboutTitle.trim(),
    aboutBio: aboutBio.trim(),
    techStack: aboutTechStack.map((item) => item.trim()).filter(Boolean),
    aboutImages: aboutImages.map((item) => item.trim()).filter(Boolean),
  });

  const buildMainPayload = () => ({
    ...buildGeneralPayload(),
    heroName: heroName.trim(),
    heroTagline: heroTagline.trim(),
  });

  const buildPageContent = (page: PageKey): Record<string, unknown> => {
    switch (page) {
      case "home":
        return {
          heroName: heroName.trim(),
          heroTagline: heroTagline.trim(),
        };
      case "about":
        return {
          title: aboutTitle.trim(),
          bio: aboutBio.trim(),
          techStack: aboutTechStack.map((item) => item.trim()).filter(Boolean),
          images: aboutImages.map((item) => item.trim()).filter(Boolean),
        };
      case "projects":
        return {
          source: "projects collection",
        };
      case "contact":
        return {
          heading: contactPageHeading.trim(),
          intro: contactPageIntro.trim(),
          email: contactPageEmail.trim(),
        };
    }
  };

  const runSave = async (
    section: SectionId,
    action: () => Promise<void>,
    successMessage: string,
  ) => {
    setSavingSection(section);
    setSectionFeedback(section, null);

    try {
      await action();
      setSectionFeedback(section, {
        kind: "success",
        message: successMessage,
      });
    } catch (error) {
      console.error("Error saving CMS changes: ", error);
      setSectionFeedback(section, {
        kind: "error",
        message: "Could not save changes. Please try again.",
      });
    } finally {
      setSavingSection("");
    }
  };

  const updatePageValue = <K extends keyof PageConfig>(
    page: PageKey,
    key: K,
    value: PageConfig[K],
  ) => {
    setPagesConfig((current) => ({
      ...current,
      [page]: { ...current[page], [key]: value },
    }));
  };

  const saveGlobalSection = async () => {
    await runSave(
      "global",
      async () => {
        await Promise.all([
          setDoc(doc(db, "settings", "global"), buildGlobalPayload(), {
            merge: true,
          }),
          setDoc(doc(db, "settings", "pages"), pagesConfig, { merge: true }),
          setDoc(doc(db, "settings", "general"), buildGeneralPayload(), {
            merge: true,
          }),
          setDoc(doc(db, "settings", "main"), buildMainPayload(), {
            merge: true,
          }),
        ]);
      },
      "Global settings saved successfully.",
    );
  };

  const savePageSection = async (page: PageKey) => {
    const nextPages: PagesConfig = {
      ...pagesConfig,
      [page]: {
        ...pagesConfig[page],
        content: buildPageContent(page),
      },
    };

    const label =
      NAV_ITEMS.find((item) => item.id === page)?.label ?? "Page";

    await runSave(
      page,
      async () => {
        const writes: Promise<unknown>[] = [
          setDoc(doc(db, "settings", "global"), buildGlobalPayload(), {
            merge: true,
          }),
          setDoc(doc(db, "settings", "pages"), nextPages, { merge: true }),
        ];

        if (page === "home" || page === "about") {
          writes.push(
            setDoc(doc(db, "settings", "main"), buildMainPayload(), {
              merge: true,
            }),
          );
        }

        if (page === "about") {
          writes.push(
            setDoc(doc(db, "settings", "general"), buildGeneralPayload(), {
              merge: true,
            }),
          );
        }

        if (page === "projects") {
          writes.push(
            setDoc(
              doc(db, "settings", "general"),
              {
                marqueeText: marqueeText.trim(),
                MarqueeText: marqueeText.trim(),
              },
              { merge: true },
            ),
          );
        }

        await Promise.all(writes);
        setPagesConfig(nextPages);
      },
      `${label} settings saved successfully.`,
    );
  };

  const saveSocialSection = async () => {
    await runSave(
      "socials",
      async () => {
        await setDoc(
          doc(db, "settings", "socials"),
          {
            links: socialLinks.map(({ platform, url, isVisible }) => ({
              platform: platform.trim(),
              url: url.trim(),
              isVisible,
            })),
          },
          { merge: true },
        );
      },
      "Social links saved successfully.",
    );
  };

  const saveSeoSection = async () => {
    await runSave(
      "seo",
      async () => {
        await setDoc(
          doc(db, "settings", "seo"),
          {
            homeTitle: seoHomeTitle.trim(),
            homeDescription: seoHomeDescription.trim(),
            homeKeywords: normalizeKeywords(seoHomeKeywords),
            aboutTitle: seoAboutTitle.trim(),
            aboutDescription: seoAboutDescription.trim(),
            aboutKeywords: normalizeKeywords(seoAboutKeywords),
            projectsTitle: seoProjectsTitle.trim(),
            projectsDescription: seoProjectsDescription.trim(),
            projectsKeywords: normalizeKeywords(seoProjectsKeywords),
            contactTitle: seoContactTitle.trim(),
            contactDescription: seoContactDescription.trim(),
            contactKeywords: normalizeKeywords(seoContactKeywords),
            googleAnalyticsId: seoGoogleAnalyticsId.trim(),
          },
          { merge: true },
        );
      },
      "SEO settings saved successfully.",
    );
  };

  const navigate = (section: SectionId) => {
    setActiveSection(section);
    setMobileNavOpen(false);
  };

  const handleLogout = async () => {
    await signOut(auth);
    router.replace("/yh-login");
  };

  const clearProjectForm = () => {
    setProjectTitle("");
    setProjectDescription("");
    setProjectTechStack([]);
    setProjectLink("");
    setProjectGithubRepo("");
    setProjectImageUrl("");
    setProjectImageUrls([]);
    setProjectImageInput("");
    setProjectImageMode("file");
    setProjectImageError("");
    setEditingProjectId("");
  };

  const getProjectData = () => ({
    title: projectTitle.trim(),
    description: projectDescription.trim(),
    techStack: projectTechStack.map((tech) => tech.trim()).filter(Boolean),
    link: projectLink.trim(),
    githubRepo: projectGithubRepo.trim(),
    imageUrl: projectImageUrl.trim(),
    imageUrls: projectImageUrls.map((url) => url.trim()).filter(Boolean),
  });

  const handleProjectSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSectionFeedback("projects", null);
    setSubmittingProject(true);

    try {
      await addDoc(collection(db, "projects"), getProjectData());
      clearProjectForm();
      setSectionFeedback("projects", {
        kind: "success",
        message: "Project added successfully.",
      });
    } catch (error) {
      console.error("Error adding project: ", error);
      setSectionFeedback("projects", {
        kind: "error",
        message: "Could not save the project.",
      });
    } finally {
      setSubmittingProject(false);
    }
  };

  const handleEditProject = (project: Project) => {
    const imageUrls =
      project.imageUrls.length > 0
        ? project.imageUrls
        : project.imageUrl
          ? [project.imageUrl]
          : [];
    const coverImage = project.imageUrl || imageUrls[0] || "";

    setEditingProjectId(project.id);
    setProjectTitle(project.title);
    setProjectDescription(project.description);
    setProjectTechStack(project.techStack);
    setProjectLink(project.link);
    setProjectGithubRepo(project.githubRepo);
    setProjectImageUrl(coverImage);
    setProjectImageUrls(imageUrls);
    setProjectImageInput(coverImage);
    setProjectImageError("");
  };

  const handleProjectUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingProjectId) return;

    setSectionFeedback("projects", null);
    setSubmittingProject(true);

    try {
      await updateDoc(doc(db, "projects", editingProjectId), getProjectData());
      clearProjectForm();
      setSectionFeedback("projects", {
        kind: "success",
        message: "Project updated successfully.",
      });
    } catch (error) {
      console.error("Error updating project: ", error);
      setSectionFeedback("projects", {
        kind: "error",
        message: "Could not update the project.",
      });
    } finally {
      setSubmittingProject(false);
    }
  };

  const handleDeleteProject = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this project?")) return;

    setSectionFeedback("projects", null);

    try {
      await deleteDoc(doc(db, "projects", id));
      if (editingProjectId === id) clearProjectForm();
      setSectionFeedback("projects", {
        kind: "success",
        message: "Project deleted successfully.",
      });
    } catch (error) {
      console.error("Error deleting project: ", error);
      setSectionFeedback("projects", {
        kind: "error",
        message: "Could not delete the project.",
      });
    }
  };

  const handleProjectImageUpload = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;

    setUploadingProjectImage(true);
    setProjectImageError("");
    try {
      const results = await Promise.allSettled(
        files.map((file) => uploadImage(file)),
      );
      const uploadedUrls = results.flatMap((result) =>
        result.status === "fulfilled" ? [result.value] : [],
      );
      const failedCount = results.length - uploadedUrls.length;

      if (uploadedUrls.length > 0) {
        setProjectImageUrls((current) => [...current, ...uploadedUrls]);
        setProjectImageUrl((current) => current || uploadedUrls[0]);
        setProjectImageInput((current) => current || uploadedUrls[0]);
      }

      if (failedCount > 0) {
        setProjectImageError(
          `${failedCount} image${failedCount === 1 ? "" : "s"} could not be uploaded.`,
        );
      }
    } catch (error) {
      console.error("Error uploading project images: ", error);
      setProjectImageError(
        error instanceof Error ? error.message : "Could not upload the images.",
      );
    } finally {
      setUploadingProjectImage(false);
      event.target.value = "";
    }
  };

  const handleApplyProjectImageUrl = () => {
    const url = projectImageInput.trim();
    if (!url) return;

    setProjectImageUrl(url);
    setProjectImageUrls((current) =>
      current.includes(url) ? current : [...current, url],
    );
    setProjectImageError("");
  };

  const handleRemoveProjectImage = (index: number) => {
    const removedUrl = projectImageUrls[index];
    const nextImages = projectImageUrls.filter(
      (_, imageIndex) => imageIndex !== index,
    );

    setProjectImageUrls(nextImages);
    if (projectImageUrl === removedUrl) {
      setProjectImageUrl(nextImages[0] ?? "");
    }
    if (projectImageInput === removedUrl) {
      setProjectImageInput(nextImages[0] ?? "");
    }
  };

  const toggleProjectTech = (skill: string) => {
    setProjectTechStack((current) =>
      current.includes(skill)
        ? current.filter((item) => item !== skill)
        : [...current, skill],
    );
  };

  const handleLogoUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadingLogo(true);
    setLogoError("");
    try {
      setSiteLogoUrl(await uploadImage(file));
    } catch (error) {
      console.error("Error uploading logo: ", error);
      setLogoError(
        error instanceof Error ? error.message : "Could not upload the logo.",
      );
    } finally {
      setUploadingLogo(false);
      event.target.value = "";
    }
  };

  const handleAboutImageUpload = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;

    setUploadingAboutImage(true);
    setAboutImageError("");
    try {
      const results = await Promise.allSettled(
        files.map((file) => uploadImage(file)),
      );
      const uploadedUrls = results.flatMap((result) =>
        result.status === "fulfilled" ? [result.value] : [],
      );
      const failedCount = results.length - uploadedUrls.length;

      if (uploadedUrls.length > 0) {
        setAboutImages((current) => [...current, ...uploadedUrls]);
      }

      if (failedCount > 0) {
        setAboutImageError(
          `${failedCount} image${failedCount === 1 ? "" : "s"} could not be uploaded.`,
        );
      }
    } catch (error) {
      console.error("Error uploading about images: ", error);
      setAboutImageError(
        error instanceof Error ? error.message : "Could not upload the images.",
      );
    } finally {
      setUploadingAboutImage(false);
      event.target.value = "";
    }
  };

  const handleAddAboutTech = () => {
    const value = newAboutTech.trim();
    if (!value) return;

    setAboutTechStack((current) =>
      current.some((item) => item.toLowerCase() === value.toLowerCase())
        ? current
        : [...current, value],
    );
    setNewAboutTech("");
  };

  const handleAddSocialLink = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const platform = socialPlatform.trim();
    const url = socialUrl.trim();
    if (!platform || !url) return;

    setSocialLinks((current) => [
      ...current,
      { id: crypto.randomUUID(), platform, url, isVisible: true },
    ]);
    setSocialPlatform("");
    setSocialUrl("");
  };

  const renderNavItems = (onNavigate: (section: SectionId) => void) =>
    NAV_ITEMS.map((item) => {
      const Icon = item.icon;
      const isActive = activeSection === item.id;

      return (
        <button
          key={item.id}
          type="button"
          onClick={() => onNavigate(item.id)}
          className={`group flex w-full items-center gap-3 border-l-2 px-3 py-2.5 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent ${
            isActive
              ? "border-brand-accent text-brand-accent"
              : "border-transparent text-light-muted/70 hover:text-light-text"
          }`}
        >
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors duration-200 ${
              isActive
                ? "border-brand-accent/40 bg-brand-accent/15 text-brand-accent"
                : "border-light-text/10 bg-light-surface text-light-muted/70 group-hover:border-brand-accent/30 group-hover:text-brand-accent"
            }`}
          >
            <Icon className="h-[18px] w-[18px]" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium">
              {item.label}
            </span>
            <span className="mt-0.5 block truncate text-[11px] text-light-muted/70">
              {item.hint}
            </span>
          </span>
          {isActive && (
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-accent" />
          )}
        </button>
      );
    });

  const renderDashboard = () => (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Overview"
        title="Welcome back"
        description="A single control center for your portfolio content, page availability, integrations and search metadata."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Projects",
            value: String(projects.length),
            icon: FolderKanban,
          },
          {
            label: "Social links",
            value: String(socialLinks.length),
            icon: Share2,
          },
          {
            label: "Site status",
            value: globalMaintenanceMode ? "Maintenance" : "Live",
            icon: Globe2,
          },
          {
            label: "Gallery images",
            value: String(aboutImages.length),
            icon: UploadCloud,
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className={cardClass}>
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium tracking-wide text-light-muted/70 uppercase">
                  {stat.label}
                </p>
                <Icon className="h-4 w-4 text-brand-accent" />
              </div>
              <p className="mt-4 text-2xl font-semibold text-light-text">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      <div className={cardClass}>
        <h2 className="text-sm font-semibold text-light-text">Quick actions</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {NAV_ITEMS.filter((item) => item.id !== "dashboard").map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className="flex items-center gap-3 rounded-xl border border-light-text/10 bg-light-surface p-4 text-left transition-all duration-200 hover:scale-105 hover:border-[#FF4D4D] hover:bg-light-surface hover:shadow-md"
              >
                <Icon className="h-4 w-4 text-brand-accent" />
                <span className="text-sm text-light-muted">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  const renderGlobalSection = () => (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="CMS / Global"
        title="Global Settings"
        description="Manage identity assets and the site-wide maintenance experience. Changes here are mirrored to the public metadata documents."
      />
      <StatusBanner feedback={feedback.global} />

      <section className={cardClass}>
        <h2 className="text-sm font-semibold text-light-text">Brand & identity</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Site Title" htmlFor="global-site-title">
            <input
              id="global-site-title"
              value={siteTitle}
              onChange={(event) => setSiteTitle(event.target.value)}
              placeholder="Yasin Hosaam | Portfolio"
              className={inputClass}
            />
          </Field>
          <Field label="Logo / Favicon URL" htmlFor="global-logo-url">
            <input
              id="global-logo-url"
              value={siteLogoUrl}
              onChange={(event) => setSiteLogoUrl(event.target.value)}
              placeholder="https://example.com/logo.png"
              className={inputClass}
            />
          </Field>
        </div>
        <div className="mt-5">
          <Field
            label="Site Description (Meta Description)"
            htmlFor="global-site-description"
            hint="Used as the default meta description across the site."
          >
            <textarea
              id="global-site-description"
              rows={3}
              value={siteDescription}
              onChange={(event) => setSiteDescription(event.target.value)}
              placeholder="A brief description of your site for search engines..."
              className={textareaClass}
            />
          </Field>
        </div>
        <div className="mt-5">
          <Field
            label="MarqueeText"
            htmlFor="global-marquee-text"
            hint="Comma-separated phrases used by the Projects page marquee."
          >
            <input
              id="global-marquee-text"
              value={marqueeText}
              onChange={(event) => setMarqueeText(event.target.value)}
              placeholder="Selected Work, Digital Experiences, Creative Development, 2026"
              className={inputClass}
            />
          </Field>
        </div>
        <div className="mt-5">
          <input
            type="file"
            accept="image/*"
            onChange={handleLogoUpload}
            disabled={uploadingLogo}
            className={fileInputClass}
          />
          {uploadingLogo && (
            <p className="mt-2 flex items-center gap-2 text-xs text-light-muted/70">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Uploading logo...
            </p>
          )}
          {logoError && (
            <p role="alert" className="mt-2 text-xs text-brand-accent">
              {logoError}
            </p>
          )}
        </div>
      </section>

      <section className={cardClass}>
        <h2 className="text-sm font-semibold text-light-text">Availability</h2>
        <div className="mt-5 space-y-4">
          <ToggleRow
            id="global-maintenance-mode"
            label="Global maintenance mode"
            description="Temporarily place the entire site into maintenance state."
            checked={globalMaintenanceMode}
            onChange={setGlobalMaintenanceMode}
          />
          <Field
            label="Global maintenance message"
            htmlFor="global-maintenance-message"
            hint="Shown to visitors while maintenance mode is enabled."
          >
            <textarea
              id="global-maintenance-message"
              rows={3}
              value={globalMaintenanceMessage}
              onChange={(event) =>
                setGlobalMaintenanceMessage(event.target.value)
              }
              placeholder="We're making some improvements. Back soon."
              className={textareaClass}
            />
          </Field>
        </div>
      </section>

      <SaveBar
        note="Writes settings/global, settings/pages, settings/general and settings/main."
        saving={savingSection === "global"}
        onSave={() => void saveGlobalSection()}
      />
    </div>
  );

  const renderMaintenanceCard = (page: PageKey) => (
    <section className={cardClass}>
      <h2 className="text-sm font-semibold text-light-text">Page availability</h2>
      <div className="mt-5 space-y-4">
        <ToggleRow
          id={`${page}-maintenance-mode`}
          label="Page maintenance mode"
          description={`Temporarily hide the ${NAV_ITEMS.find((item) => item.id === page)?.label ?? page} page from visitors.`}
          checked={pagesConfig[page].pageMaintenanceMode}
          onChange={(value) =>
            updatePageValue(page, "pageMaintenanceMode", value)
          }
        />
        <Field
          label="Page maintenance message"
          htmlFor={`${page}-maintenance-message`}
          hint="Stored in settings/pages alongside the maintenance toggle."
        >
          <textarea
            id={`${page}-maintenance-message`}
            rows={3}
            value={pagesConfig[page].pageMaintenanceMessage}
            onChange={(event) =>
              updatePageValue(
                page,
                "pageMaintenanceMessage",
                event.target.value,
              )
            }
            placeholder="This page is currently unavailable."
            className={textareaClass}
          />
        </Field>
      </div>
    </section>
  );

  const renderHomeSection = () => (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="CMS / Pages"
        title="Home Page"
        description="Edit the hero copy and control availability of the landing page."
      />
      <StatusBanner feedback={feedback.home} />

      <section className={cardClass}>
        <h2 className="text-sm font-semibold text-light-text">Hero content</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Hero Name" htmlFor="home-hero-name">
            <input
              id="home-hero-name"
              value={heroName}
              onChange={(event) => setHeroName(event.target.value)}
              placeholder="Yasin Hosaam"
              className={inputClass}
            />
          </Field>
          <Field label="Hero Tagline" htmlFor="home-hero-tagline">
            <input
              id="home-hero-tagline"
              value={heroTagline}
              onChange={(event) => setHeroTagline(event.target.value)}
              placeholder="Building modern web experiences"
              className={inputClass}
            />
          </Field>
        </div>
      </section>

      {renderMaintenanceCard("home")}

      <SaveBar
        note="Writes settings/pages.home and mirrors hero copy to settings/main."
        saving={savingSection === "home"}
        onSave={() => void savePageSection("home")}
      />
    </div>
  );

  const renderAboutSection = () => (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="CMS / Pages"
        title="About Page"
        description="Manage the introduction, technology chips, image gallery and page availability."
      />
      <StatusBanner feedback={feedback.about} />

      <section className={cardClass}>
        <h2 className="text-sm font-semibold text-light-text">Introduction</h2>
        <div className="mt-5 space-y-5">
          <Field label="About Title" htmlFor="about-title">
            <input
              id="about-title"
              value={aboutTitle}
              onChange={(event) => setAboutTitle(event.target.value)}
              placeholder="About Me"
              className={inputClass}
            />
          </Field>
          <Field label="About Bio" htmlFor="about-bio">
            <textarea
              id="about-bio"
              rows={7}
              value={aboutBio}
              onChange={(event) => setAboutBio(event.target.value)}
              placeholder="Tell visitors about yourself"
              className={textareaClass}
            />
          </Field>
        </div>
      </section>

      <section className={cardClass}>
        <h2 className="text-sm font-semibold text-light-text">Tech stack</h2>
        <p className="mt-1 text-xs text-light-muted/70">
          Add technologies one at a time. They render as chips on the public
          About section.
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <select
            id="about-new-tech"
            value={newAboutTech}
            onChange={(event) => setNewAboutTech(event.target.value)}
            className={inputClass}
          >
            <option value="">Select a skill</option>
            {Object.keys(SKILLS_MAP).map((skill) => (
              <option key={skill} value={skill}>
                {skill}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleAddAboutTech}
            disabled={!newAboutTech}
            className={secondaryButtonClass}
          >
            <Plus className="h-4 w-4" />
            Add Tech
          </button>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {aboutTechStack.length === 0 ? (
            <span className="text-xs text-light-muted/70">
              No technologies added yet.
            </span>
          ) : (
            aboutTechStack.map((item, index) => (
              <span
                key={`${item}-${index}`}
                className="inline-flex items-center gap-2 rounded-full border border-brand-accent/40 bg-brand-accent/10 px-3 py-1.5 text-xs text-light-muted"
              >
                {item}
                <button
                  type="button"
                  onClick={() =>
                    setAboutTechStack((current) =>
                      current.filter((_, itemIndex) => itemIndex !== index),
                    )
                  }
                  aria-label={`Remove ${item}`}
                  className="text-light-muted/70 transition-colors hover:text-brand-accent"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            ))
          )}
        </div>
      </section>

      <section className={cardClass}>
        <h2 className="text-sm font-semibold text-light-text">Image gallery</h2>
        <p className="mt-1 text-xs text-light-muted/70">
          Images are rendered in the responsive About slider in the order shown.
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            id="about-image-url"
            value={aboutImageUrl}
            onChange={(event) => setAboutImageUrl(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                if (!aboutImageUrl.trim()) return;
                setAboutImages((current) => [
                  ...current,
                  aboutImageUrl.trim(),
                ]);
                setAboutImageUrl("");
                setAboutImageError("");
              }
            }}
            placeholder="https://example.com/about.jpg"
            className={inputClass}
          />
          <button
            type="button"
            onClick={() => {
              if (!aboutImageUrl.trim()) {
                setAboutImageError("Enter an image URL.");
                return;
              }
              setAboutImages((current) => [...current, aboutImageUrl.trim()]);
              setAboutImageUrl("");
              setAboutImageError("");
            }}
            className={secondaryButtonClass}
          >
            <Plus className="h-4 w-4" />
            Add Image
          </button>
        </div>
        <div className="mt-4">
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleAboutImageUpload}
            disabled={uploadingAboutImage}
            className={fileInputClass}
          />
        </div>
        {uploadingAboutImage && (
          <p className="mt-2 flex items-center gap-2 text-xs text-light-muted/70">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Uploading images...
          </p>
        )}
        {aboutImageError && (
          <p role="alert" className="mt-2 text-xs text-brand-accent">
            {aboutImageError}
          </p>
        )}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {aboutImages.map((image, index) => (
            <div
              key={`${image}-${index}`}
              className="relative aspect-square overflow-hidden rounded-xl border border-light-text/10 bg-light-bg"
            >
              <Image
                src={image}
                alt={`About gallery image ${index + 1}`}
                fill
                unoptimized
                sizes="(max-width: 640px) 50vw, 25vw"
                className="object-cover"
              />
              <button
                type="button"
                onClick={() =>
                  setAboutImages((current) =>
                    current.filter((_, imageIndex) => imageIndex !== index),
                  )
                }
                aria-label={`Remove image ${index + 1}`}
                className="absolute top-2 right-2 rounded-lg border border-light-text/10 bg-light-bg p-1.5 text-light-muted transition-colors hover:border-brand-accent hover:text-brand-accent"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {renderMaintenanceCard("about")}

      <SaveBar
        note="Writes settings/pages.about, settings/general and settings/main."
        saving={savingSection === "about"}
        onSave={() => void savePageSection("about")}
      />
    </div>
  );

  const renderProjectsSection = () => (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="CMS / Pages"
        title="Projects"
        description="Add, edit and remove portfolio entries, and control availability of the Projects page."
      />
      <StatusBanner feedback={feedback.projects} />
      {loadError && (
        <p role="alert" className="text-xs text-brand-accent">
          {loadError}
        </p>
      )}

      <div className="grid gap-6 xl:grid-cols-2">
        <section className={cardClass}>
          <h2 className="text-sm font-semibold text-light-text">
            {editingProjectId ? "Edit project" : "Add new project"}
          </h2>
          <form
            onSubmit={editingProjectId ? handleProjectUpdate : handleProjectSubmit}
            className="mt-5 space-y-4"
          >
            <Field label="Title" htmlFor="project-title">
              <input
                id="project-title"
                value={projectTitle}
                onChange={(event) => setProjectTitle(event.target.value)}
                required
                placeholder="My awesome project"
                className={inputClass}
              />
            </Field>
            <Field label="Description" htmlFor="project-description">
              <textarea
                id="project-description"
                rows={4}
                value={projectDescription}
                onChange={(event) => setProjectDescription(event.target.value)}
                required
                placeholder="What does this project do?"
                className={textareaClass}
              />
            </Field>
            <Field
              label="Tech stack"
              htmlFor="project-tech"
              hint="Click one or more technologies to include them in this project."
            >
              <div
                id="project-tech"
                role="group"
                aria-label="Project tech stack"
                className="flex flex-wrap gap-2"
              >
                {Array.from(
                  new Set([...Object.keys(SKILLS_MAP), ...projectTechStack]),
                )
                  .sort((a, b) => a.localeCompare(b))
                  .map((skill) => {
                    const isSelected = projectTechStack.includes(skill);

                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => toggleProjectTech(skill)}
                        aria-pressed={isSelected}
                        className={`rounded-full border px-3 py-1.5 text-xs font-medium tracking-[0.08em] uppercase transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent ${
                          isSelected
                            ? "bg-[#FF4D4D] text-white border-[#FF4D4D]"
                            : "bg-transparent text-gray-600 border-gray-300 hover:border-[#FF4D4D]"
                        }`}
                      >
                        {skill}
                      </button>
                    );
                  })}
              </div>
            </Field>
            <Field label="Project link" htmlFor="project-link">
              <input
                id="project-link"
                type="url"
                value={projectLink}
                onChange={(event) => setProjectLink(event.target.value)}
                required
                placeholder="https://example.com"
                className={inputClass}
              />
            </Field>
            <Field label="GitHub repo URL" htmlFor="project-github-repo">
              <input
                id="project-github-repo"
                type="url"
                value={projectGithubRepo}
                onChange={(event) => setProjectGithubRepo(event.target.value)}
                placeholder="https://github.com/username/repo"
                className={inputClass}
              />
            </Field>

            <div>
              <div className="mb-1 flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-light-muted">
                  Project images
                </span>
                <div className="flex rounded-lg border border-light-text/10 bg-light-bg p-1">
                  {(["file", "url"] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setProjectImageMode(mode)}
                      className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                        projectImageMode === mode
                          ? "bg-brand-accent text-light-text"
                          : "text-light-muted/70 hover:text-light-text"
                      }`}
                    >
                      {mode === "file" ? "Upload" : "URL"}
                    </button>
                  ))}
                </div>
              </div>
              <p className="mb-3 text-xs text-light-muted/70">
                Select the cover by clicking a thumbnail. The cover is shown on
                the public Projects page.
              </p>

              {projectImageMode === "file" ? (
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleProjectImageUpload}
                  disabled={uploadingProjectImage}
                  className={fileInputClass}
                />
              ) : (
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    id="project-image-url"
                    type="url"
                    value={projectImageInput}
                    onChange={(event) =>
                      setProjectImageInput(event.target.value)
                    }
                    placeholder="https://example.com/image.png"
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={handleApplyProjectImageUrl}
                    className={secondaryButtonClass}
                  >
                    Apply
                  </button>
                </div>
              )}

              {uploadingProjectImage && (
                <p className="mt-2 flex items-center gap-2 text-xs text-light-muted/70">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Uploading images...
                </p>
              )}
              {projectImageError && (
                <p role="alert" className="mt-2 text-xs text-brand-accent">
                  {projectImageError}
                </p>
              )}
              {projectImageUrls.length > 0 && (
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {projectImageUrls.map((url, index) => {
                    const isCover = projectImageUrl === url;

                    return (
                      <div
                        key={`${url}-${index}`}
                        className={`group relative aspect-video overflow-hidden rounded-xl border bg-light-bg ${
                          isCover
                            ? "border-brand-accent"
                            : "border-light-text/10"
                        }`}
                      >
                        <Image
                          src={url}
                          alt={`Project image ${index + 1}`}
                          fill
                          unoptimized
                          sizes="(max-width: 640px) 50vw, 240px"
                          className="object-cover"
                        />
                        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-light-bg/90 p-2">
                          <button
                            type="button"
                            onClick={() => {
                              setProjectImageUrl(url);
                              setProjectImageInput(url);
                            }}
                            aria-pressed={isCover}
                            className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                              isCover
                                ? "bg-brand-accent text-light-text"
                                : "border border-light-text/10 text-light-muted hover:border-brand-accent hover:text-light-text"
                            }`}
                          >
                            {isCover ? "Cover" : "Set cover"}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveProjectImage(index)}
                            aria-label={`Remove project image ${index + 1}`}
                            className="rounded-md border border-light-text/10 p-1 text-light-muted/70 transition-colors hover:border-brand-accent hover:text-brand-accent"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="submit"
                disabled={submittingProject}
                className={primaryButtonClass}
              >
                {submittingProject ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : editingProjectId ? (
                  "Update Project"
                ) : (
                  "Add Project"
                )}
              </button>
              {editingProjectId && (
                <button
                  type="button"
                  onClick={clearProjectForm}
                  className={secondaryButtonClass}
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        </section>

        <section className={cardClass}>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-light-text">All projects</h2>
            <span className="rounded-full border border-brand-accent/40 bg-brand-accent/10 px-2.5 py-1 text-xs text-light-muted">
              {projects.length}
            </span>
          </div>
          {projects.length === 0 ? (
            <p className="mt-6 rounded-xl border border-dashed border-light-text/10 px-4 py-10 text-center text-xs text-light-muted/70">
              No projects yet.
            </p>
          ) : (
            <ul className="mt-5 space-y-2">
              {projects.map((project) => (
                <li
                  key={project.id}
                  className={`flex items-center justify-between gap-3 rounded-xl border p-3 transition-all duration-300 hover:border-[#FF4D4D] hover:shadow-md ${
                    editingProjectId === project.id
                      ? "border-brand-accent/50 bg-brand-accent/20"
                      : "border-light-text/10 bg-light-bg"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm text-light-muted">
                      {project.title}
                    </p>
                    <p className="mt-1 truncate text-xs text-light-muted/70">
                      {project.techStack.join(" · ")}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => handleEditProject(project)}
                      aria-label={`Edit ${project.title}`}
                      className={iconButtonClass}
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteProject(project.id)}
                      aria-label={`Delete ${project.title}`}
                      className={iconButtonClass}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className={cardClass}>
        <h2 className="text-sm font-semibold text-light-text">Marquee</h2>
        <div className="mt-5">
          <Field
            label="MarqueeText"
            htmlFor="projects-marquee-text"
            hint="Comma-separated phrases shown in the moving Projects banner. Saved to settings/general."
          >
            <input
              id="projects-marquee-text"
              value={marqueeText}
              onChange={(event) => setMarqueeText(event.target.value)}
              placeholder="Selected Work, Digital Experiences, Creative Development, 2026"
              className={inputClass}
            />
          </Field>
        </div>
      </section>

      {renderMaintenanceCard("projects")}

      <SaveBar
        note="Writes settings/pages.projects and settings/general.marqueeText. Projects themselves are saved to the projects collection."
        saving={savingSection === "projects"}
        onSave={() => void savePageSection("projects")}
      />
    </div>
  );

  const renderContactSection = () => (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="CMS / Pages"
        title="Contact Page"
        description="Manage contact copy and control availability of the Contact section. Social destinations are managed in the Socials section."
      />
      <StatusBanner feedback={feedback.contact} />

      <section className={cardClass}>
        <h2 className="text-sm font-semibold text-light-text">Contact content</h2>
        <div className="mt-5 space-y-5">
          <Field label="Heading" htmlFor="contact-heading">
            <input
              id="contact-heading"
              value={contactPageHeading}
              onChange={(event) => setContactPageHeading(event.target.value)}
              placeholder="Get In Touch"
              className={inputClass}
            />
          </Field>
          <Field label="Intro copy" htmlFor="contact-intro">
            <textarea
              id="contact-intro"
              rows={4}
              value={contactPageIntro}
              onChange={(event) => setContactPageIntro(event.target.value)}
              placeholder="Have a project in mind? Let's talk."
              className={textareaClass}
            />
          </Field>
          <Field label="Reply-to email" htmlFor="contact-email">
            <input
              id="contact-email"
              type="email"
              value={contactPageEmail}
              onChange={(event) => setContactPageEmail(event.target.value)}
              placeholder="hello@example.com"
              className={inputClass}
            />
          </Field>
        </div>
      </section>

      {renderMaintenanceCard("contact")}

      <SaveBar
        note="Writes settings/pages.contact and the shared settings/global document."
        saving={savingSection === "contact"}
        onSave={() => void savePageSection("contact")}
      />
    </div>
  );

  const renderSocialsSection = () => (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="CMS / Integrations"
        title="Socials"
        description="Control which links appear in the public Contact section and Footer. Visibility changes push live through Firestore."
      />
      <StatusBanner feedback={feedback.socials} />

      <section className={cardClass}>
        <h2 className="text-sm font-semibold text-light-text">Add a link</h2>
        <form
          onSubmit={handleAddSocialLink}
          className="mt-5 grid gap-3 sm:grid-cols-[1fr_2fr_auto] sm:items-end"
        >
          <Field label="Platform" htmlFor="social-platform">
            <select
              id="social-platform"
              value={socialPlatform}
              onChange={(event) => setSocialPlatform(event.target.value)}
              className={inputClass}
            >
              <option value="">Select platform</option>
              {Object.keys(SOCIALS_MAP).map((platform) => (
                <option key={platform} value={platform}>
                  {platform}
                </option>
              ))}
            </select>
          </Field>
          <Field label="URL" htmlFor="social-url">
            <input
              id="social-url"
              type="url"
              value={socialUrl}
              onChange={(event) => setSocialUrl(event.target.value)}
              placeholder="https://github.com/username"
              className={inputClass}
            />
          </Field>
          <button type="submit" className={secondaryButtonClass}>
            <Plus className="h-4 w-4" />
            Add
          </button>
        </form>
      </section>

      <section className={cardClass}>
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-light-text">Saved links</h2>
          <span className="rounded-full border border-brand-accent/40 bg-brand-accent/10 px-2.5 py-1 text-xs text-light-muted">
            {socialLinks.length}
          </span>
        </div>
        {socialLinks.length === 0 ? (
          <p className="mt-6 rounded-xl border border-dashed border-light-text/10 px-4 py-10 text-center text-xs text-light-muted/70">
            No social links yet.
          </p>
        ) : (
          <ul className="mt-5 space-y-2">
            {socialLinks.map((link) => (
              <li
                key={link.id}
                className="flex flex-col gap-3 rounded-xl border border-light-text/10 bg-light-bg p-3 transition-all duration-300 hover:border-[#FF4D4D] hover:shadow-md sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="text-sm text-light-muted">{link.platform}</p>
                  <p className="mt-1 truncate text-xs text-light-muted/70">
                    {link.url}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <label className="flex items-center gap-2 text-xs text-light-muted">
                    <input
                      type="checkbox"
                      checked={link.isVisible}
                      onChange={() =>
                        setSocialLinks((current) =>
                          current.map((item) =>
                            item.id === link.id
                              ? { ...item, isVisible: !item.isVisible }
                              : item,
                          ),
                        )
                      }
                      className="h-4 w-4 accent-brand-accent"
                    />
                    Visible
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setSocialLinks((current) =>
                        current.filter((item) => item.id !== link.id),
                      )
                    }
                    aria-label={`Delete ${link.platform} link`}
                    className={iconButtonClass}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <SaveBar
        note="Writes settings/socials. Public components update instantly via onSnapshot."
        saving={savingSection === "socials"}
        onSave={() => void saveSocialSection()}
      />
    </div>
  );

  const renderSeoSection = () => (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="CMS / Search"
        title="SEO"
        description="Per-page metadata and analytics settings stored in settings/seo."
      />
      <StatusBanner feedback={feedback.seo} />

      <section className={cardClass}>
        <h2 className="text-sm font-semibold text-light-text">Homepage</h2>
        <div className="mt-5 grid gap-4">
          <Field label="Home title" htmlFor="seo-home-title">
            <input
              id="seo-home-title"
              value={seoHomeTitle}
              onChange={(event) => setSeoHomeTitle(event.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Home description" htmlFor="seo-home-description">
            <textarea
              id="seo-home-description"
              rows={3}
              value={seoHomeDescription}
              onChange={(event) => setSeoHomeDescription(event.target.value)}
              className={textareaClass}
            />
          </Field>
          <Field label="Home keywords" htmlFor="seo-home-keywords">
            <input
              id="seo-home-keywords"
              value={seoHomeKeywords}
              onChange={(event) => setSeoHomeKeywords(event.target.value)}
              placeholder="portfolio, next.js, firebase"
              className={inputClass}
            />
          </Field>
        </div>
      </section>

      <section className={cardClass}>
        <h2 className="text-sm font-semibold text-light-text">About page</h2>
        <div className="mt-5 grid gap-4">
          <Field label="About title" htmlFor="seo-about-title">
            <input
              id="seo-about-title"
              value={seoAboutTitle}
              onChange={(event) => setSeoAboutTitle(event.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="About description" htmlFor="seo-about-description">
            <textarea
              id="seo-about-description"
              rows={3}
              value={seoAboutDescription}
              onChange={(event) => setSeoAboutDescription(event.target.value)}
              className={textareaClass}
            />
          </Field>
          <Field label="About keywords" htmlFor="seo-about-keywords">
            <input
              id="seo-about-keywords"
              value={seoAboutKeywords}
              onChange={(event) => setSeoAboutKeywords(event.target.value)}
              className={inputClass}
            />
          </Field>
        </div>
      </section>

      <section className={cardClass}>
        <h2 className="text-sm font-semibold text-light-text">Projects page</h2>
        <div className="mt-5 grid gap-4">
          <Field label="Projects title" htmlFor="seo-projects-title">
            <input
              id="seo-projects-title"
              value={seoProjectsTitle}
              onChange={(event) => setSeoProjectsTitle(event.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Projects description" htmlFor="seo-projects-description">
            <textarea
              id="seo-projects-description"
              rows={3}
              value={seoProjectsDescription}
              onChange={(event) =>
                setSeoProjectsDescription(event.target.value)
              }
              className={textareaClass}
            />
          </Field>
          <Field label="Projects keywords" htmlFor="seo-projects-keywords">
            <input
              id="seo-projects-keywords"
              value={seoProjectsKeywords}
              onChange={(event) => setSeoProjectsKeywords(event.target.value)}
              className={inputClass}
            />
          </Field>
        </div>
      </section>

      <section className={cardClass}>
        <h2 className="text-sm font-semibold text-light-text">Contact page</h2>
        <div className="mt-5 grid gap-4">
          <Field label="Contact title" htmlFor="seo-contact-title">
            <input
              id="seo-contact-title"
              value={seoContactTitle}
              onChange={(event) => setSeoContactTitle(event.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Contact description" htmlFor="seo-contact-description">
            <textarea
              id="seo-contact-description"
              rows={3}
              value={seoContactDescription}
              onChange={(event) =>
                setSeoContactDescription(event.target.value)
              }
              className={textareaClass}
            />
          </Field>
          <Field label="Contact keywords" htmlFor="seo-contact-keywords">
            <input
              id="seo-contact-keywords"
              value={seoContactKeywords}
              onChange={(event) => setSeoContactKeywords(event.target.value)}
              className={inputClass}
            />
          </Field>
        </div>
      </section>

      <section className={cardClass}>
        <h2 className="text-sm font-semibold text-light-text">Analytics</h2>
        <div className="mt-5">
          <Field
            label="Google Analytics measurement ID"
            htmlFor="seo-analytics-id"
            hint="Leave blank to disable analytics."
          >
            <input
              id="seo-analytics-id"
              value={seoGoogleAnalyticsId}
              onChange={(event) =>
                setSeoGoogleAnalyticsId(event.target.value)
              }
              placeholder="G-XXXXXXX"
              className={inputClass}
            />
          </Field>
        </div>
      </section>

      <SaveBar
        note="Writes settings/seo. Public metadata listeners update immediately."
        saving={savingSection === "seo"}
        onSave={() => void saveSeoSection()}
      />
    </div>
  );

  const renderActiveSection = () => {
    switch (activeSection) {
      case "dashboard":
        return renderDashboard();
      case "analytics":
        return <AdminAnalytics />;
      case "global":
        return renderGlobalSection();
      case "home":
        return renderHomeSection();
      case "about":
        return renderAboutSection();
      case "projects":
        return renderProjectsSection();
      case "contact":
        return renderContactSection();
      case "socials":
        return renderSocialsSection();
      case "seo":
        return renderSeoSection();
    }
  };

  if (checking) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-light-bg px-6">
        <div className="flex items-center gap-3 text-sm text-light-muted/70">
          <Loader2 className="h-4 w-4 animate-spin text-brand-accent" />
          Checking authentication...
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-light-bg text-light-text">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col border-r border-light-text/10 bg-light-bg lg:flex">
        <div className="flex h-16 items-center gap-3 border-b border-light-text/10 px-6">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-brand-accent/40 bg-brand-accent/10 text-sm font-bold text-brand-accent">
            YH
          </span>
          <div>
            <p className="text-sm font-semibold tracking-wide text-light-text">
              YH Control
            </p>
            <p className="text-[10px] tracking-[0.2em] text-light-muted/70 uppercase">
              CMS Suite
            </p>
          </div>
        </div>

        <nav className="mt-6 flex-1 space-y-1 overflow-y-auto px-4 pb-6">
          {renderNavItems(navigate)}
        </nav>

        <div className="border-t border-light-text/10 p-4">
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-light-muted/70 transition-colors duration-200 hover:bg-light-surface hover:text-light-text"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      <AnimatePresence>
        {mobileNavOpen
          ? [
              <motion.div
                key="mobile-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileNavOpen(false)}
                className="fixed inset-0 z-40 bg-light-bg backdrop-blur-sm lg:hidden"
              />,
              <motion.aside
                key="mobile-drawer"
                initial={{ x: -320 }}
                animate={{ x: 0 }}
                exit={{ x: -320 }}
                transition={{ type: "spring", damping: 28, stiffness: 260 }}
                className="fixed inset-y-0 left-0 z-50 flex w-[290px] flex-col border-r border-light-text/10 bg-light-bg lg:hidden"
              >
                <div className="flex h-16 items-center justify-between border-b border-light-text/10 px-5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-brand-accent/40 bg-brand-accent/10 text-sm font-bold text-brand-accent">
                      YH
                    </span>
                    <p className="text-sm font-semibold text-light-text">YH Control</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileNavOpen(false)}
                    aria-label="Close navigation"
                    className={iconButtonClass}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <nav className="mt-6 flex-1 space-y-1 overflow-y-auto px-4">
                  {renderNavItems(navigate)}
                </nav>
                <div className="border-t border-light-text/10 p-4">
                  <button
                    type="button"
                    onClick={() => void handleLogout()}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-light-muted/70 hover:bg-light-surface hover:text-light-text"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              </motion.aside>,
            ]
          : null}
      </AnimatePresence>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-light-text/10 bg-light-bg px-4 backdrop-blur-xl sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation"
              className={iconButtonClass + " lg:hidden"}
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <p className="text-[10px] font-semibold tracking-[0.25em] text-brand-accent uppercase">
                Admin CMS
              </p>
              <p className="text-sm font-medium text-light-muted">
                {activeMeta.label}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="hidden items-center gap-2 rounded-xl border border-light-text/10 bg-light-surface px-4 py-2 text-xs font-semibold text-light-muted transition-colors hover:border-brand-accent/50 hover:text-light-text sm:inline-flex"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          {loadError && (
            <div
              role="alert"
              className="mb-6 flex items-center gap-3 rounded-xl border border-brand-accent/40 bg-brand-accent/30 px-4 py-3 text-sm text-brand-accent"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              {loadError}
            </div>
          )}
          {loading && (
            <div className="mb-6 flex items-center gap-3 text-xs text-light-muted/70">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-brand-accent" />
              Syncing settings...
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              {renderActiveSection()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
