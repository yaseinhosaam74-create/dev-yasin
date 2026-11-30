"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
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
import { Edit, Loader2, LogOut, Plus, Trash2 } from "lucide-react";
import { auth, db } from "@/lib/firebase";

type TabId = "projects" | "general" | "socials" | "seo";

const TABS: { id: TabId; label: string }[] = [
  { id: "projects", label: "Projects" },
  { id: "general", label: "General" },
  { id: "socials", label: "Socials" },
  { id: "seo", label: "SEO" },
];

type Project = {
  id: string;
  title: string;
  description: string;
  techStack: string[];
  link: string;
  imageUrl: string;
};

type SocialLink = {
  id: string;
  platform: string;
  url: string;
  isVisible: boolean;
};

type ImageSourceMode = "file" | "url";

const asString = (value: unknown): string =>
  typeof value === "string" ? value : "";

const inputClass =
  "w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-white placeholder:text-white/30 focus:border-[#FF0000] focus:ring-1 focus:ring-[#FF0000]/40 focus:outline-none";
const primaryButtonClass =
  "inline-flex items-center justify-center gap-3 rounded-full border border-[#8B0000] bg-[#8B0000]/70 px-8 py-4 text-sm font-semibold tracking-wide text-white transition-colors duration-300 hover:border-[#FF0000] hover:bg-[#FF0000] hover:shadow-[0_0_35px_rgba(255,0,0,0.45)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF0000] disabled:cursor-not-allowed disabled:opacity-60";
const secondaryButtonClass =
  "inline-flex items-center justify-center gap-3 rounded-full border border-zinc-700 px-8 py-4 text-sm font-semibold tracking-wide text-white/70 transition-colors duration-300 hover:border-[#FF0000] hover:text-[#FF0000] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF0000] disabled:cursor-not-allowed disabled:opacity-60";
const errorClass =
  "rounded-lg border border-[#FF0000]/40 bg-[#8B0000]/20 px-4 py-3 text-sm text-[#FF6B6B]";
const successClass =
  "rounded-lg border border-[#FF0000]/40 bg-[#8B0000]/20 px-4 py-3 text-sm text-[#FF8A8A]";
const sectionClass =
  "rounded-2xl border border-white/10 bg-zinc-900/70 p-6 shadow-2xl sm:p-8";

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

export default function ControlPage() {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<TabId>("general");
  const [checking, setChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  // Projects tab state (existing CRUD).
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectsFetchError, setProjectsFetchError] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [techStack, setTechStack] = useState("");
  const [link, setLink] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageInputMode, setImageInputMode] = useState<ImageSourceMode>("file");
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageError, setImageError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [projectsSuccess, setProjectsSuccess] = useState("");
  const [projectsError, setProjectsError] = useState("");

  // General tab state (settings/general + settings/main).
  const [siteTitle, setSiteTitle] = useState("");
  const [siteDescription, setSiteDescription] = useState("");
  const [faviconUrl, setFaviconUrl] = useState("");
  const [heroName, setHeroName] = useState("");
  const [heroTagline, setHeroTagline] = useState("");
  const [aboutBio, setAboutBio] = useState("");
  const [faviconInputMode, setFaviconInputMode] =
    useState<ImageSourceMode>("url");
  const [uploadingFavicon, setUploadingFavicon] = useState(false);
  const [faviconUploadError, setFaviconUploadError] = useState("");
  const [generalLoading, setGeneralLoading] = useState(true);
  const [generalSaving, setGeneralSaving] = useState(false);
  const [generalSuccess, setGeneralSuccess] = useState("");
  const [generalError, setGeneralError] = useState("");

  // Socials tab state (settings/socials).
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [platform, setPlatform] = useState("");
  const [socialUrl, setSocialUrl] = useState("");
  const [socialsLoading, setSocialsLoading] = useState(true);
  const [socialsSaving, setSocialsSaving] = useState(false);
  const [socialsSuccess, setSocialsSuccess] = useState("");
  const [socialsError, setSocialsError] = useState("");

  // SEO tab state (settings/seo).
  const [homeTitle, setHomeTitle] = useState("");
  const [homeDescription, setHomeDescription] = useState("");
  const [homeKeywords, setHomeKeywords] = useState("");
  const [aboutTitle, setAboutTitle] = useState("");
  const [aboutDescription, setAboutDescription] = useState("");
  const [aboutKeywords, setAboutKeywords] = useState("");
  const [projectsTitle, setProjectsTitle] = useState("");
  const [projectsDescription, setProjectsDescription] = useState("");
  const [projectsKeywords, setProjectsKeywords] = useState("");
  const [contactTitle, setContactTitle] = useState("");
  const [contactDescription, setContactDescription] = useState("");
  const [contactKeywords, setContactKeywords] = useState("");
  const [googleAnalyticsId, setGoogleAnalyticsId] = useState("");
  const [seoLoading, setSeoLoading] = useState(true);
  const [seoSaving, setSeoSaving] = useState(false);
  const [seoSuccess, setSeoSuccess] = useState("");
  const [seoError, setSeoError] = useState("");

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
            return {
              id: projectDoc.id,
              title: asString(data.title) || "Untitled",
              description: asString(data.description),
              techStack: Array.isArray(data.techStack) ? data.techStack : [],
              link: asString(data.link) || "#",
              imageUrl: asString(data.imageUrl),
            };
          }),
        );
      },
      () => setProjectsFetchError("Unable to load projects."),
    );

    return () => unsubscribe();
  }, [authenticated]);

  useEffect(() => {
    if (!authenticated) return;

    let cancelled = false;

    const loadSettings = async () => {
      try {
        const [generalSnapshot, mainSnapshot, socialsSnapshot, seoSnapshot] =
          await Promise.all([
            getDoc(doc(db, "settings", "general")),
            getDoc(doc(db, "settings", "main")),
            getDoc(doc(db, "settings", "socials")),
            getDoc(doc(db, "settings", "seo")),
          ]);

        if (cancelled) return;

        const generalData = generalSnapshot.data();
        const mainData = mainSnapshot.data();
        setSiteTitle(
          asString(generalData?.siteTitle || mainData?.siteTitle),
        );
        setSiteDescription(
          asString(generalData?.siteDescription || mainData?.siteDescription),
        );
        setFaviconUrl(asString(generalData?.faviconUrl || mainData?.faviconUrl));
        setHeroName(asString(mainData?.heroName));
        setHeroTagline(asString(mainData?.heroTagline));
        setAboutBio(asString(mainData?.aboutBio));

        setSocialLinks(toSocialLinks(socialsSnapshot.data()?.links));

        const seoData = seoSnapshot.data();
        setHomeTitle(asString(seoData?.homeTitle));
        setHomeDescription(asString(seoData?.homeDescription));
        setHomeKeywords(asString(seoData?.homeKeywords));
        setAboutTitle(asString(seoData?.aboutTitle));
        setAboutDescription(asString(seoData?.aboutDescription));
        setAboutKeywords(asString(seoData?.aboutKeywords));
        setProjectsTitle(asString(seoData?.projectsTitle));
        setProjectsDescription(asString(seoData?.projectsDescription));
        setProjectsKeywords(asString(seoData?.projectsKeywords));
        setContactTitle(asString(seoData?.contactTitle));
        setContactDescription(asString(seoData?.contactDescription));
        setContactKeywords(asString(seoData?.contactKeywords));
        setGoogleAnalyticsId(asString(seoData?.googleAnalyticsId));
      } catch (error) {
        console.error("Error fetching dashboard settings: ", error);
        if (!cancelled) {
          setGeneralError(
            "Could not load general settings. Fields are empty.",
          );
          setSocialsError("Could not load social links.");
          setSeoError("Could not load SEO settings. Fields are empty.");
        }
      } finally {
        if (!cancelled) {
          setGeneralLoading(false);
          setSocialsLoading(false);
          setSeoLoading(false);
        }
      }
    };

    void loadSettings();

    return () => {
      cancelled = true;
    };
  }, [authenticated]);

  const clearProjectForm = () => {
    setTitle("");
    setDescription("");
    setTechStack("");
    setLink("");
    setImageUrl("");
    setImageUrlInput("");
    setImageInputMode("file");
    setImageError("");
    setEditingId(null);
  };

  const getProjectData = () => ({
    title: asString(title).trim(),
    description: asString(description).trim(),
    techStack: asString(techStack)
      .split(",")
      .map((tech) => tech.trim())
      .filter(Boolean),
    link: asString(link).trim(),
    imageUrl: asString(imageUrl).trim(),
  });

  const handleImageModeChange = (mode: ImageSourceMode) => {
    setImageInputMode(mode);
    setImageError("");
    if (mode === "url") setImageUrlInput(asString(imageUrl));
  };

  const handleApplyImageUrl = () => {
    setImageUrl(asString(imageUrlInput).trim());
    setImageError("");
    setProjectsError("");
  };

  const handleImageUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

    setUploadingImage(true);
    setImageError("");
    setProjectsError("");
    setProjectsSuccess("");

    if (!cloudName || !uploadPreset) {
      setImageError("Cloudinary is not configured. Check your .env.local values.");
      setUploadingImage(false);
      event.target.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", uploadPreset);

    try {
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: "POST", body: formData },
      );

      if (!response.ok) {
        throw new Error(`Upload failed with status ${response.status}`);
      }

      const data: { secure_url?: string } = await response.json();
      const secureUrl = asString(data.secure_url);
      if (!secureUrl) {
        throw new Error("Cloudinary did not return a secure_url");
      }

      setImageUrl(secureUrl);
      setImageUrlInput(secureUrl);
      setProjectsSuccess("Image uploaded successfully!");
    } catch (error) {
      console.error("Error uploading image: ", error);
      setImageError("Could not upload the image. Please try again.");
    } finally {
      setUploadingImage(false);
      event.target.value = "";
    }
  };

  const handleProjectSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setProjectsError("");
    setProjectsSuccess("");
    setImageError("");
    setSubmitting(true);

    try {
      await addDoc(collection(db, "projects"), getProjectData());
      clearProjectForm();
      setProjectsSuccess("Project added successfully!");
    } catch (error) {
      console.error("Error adding project: ", error);
      setProjectsError("Could not save the project. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (project: Project) => {
    setEditingId(project.id);
    setTitle(asString(project.title));
    setDescription(asString(project.description));
    setTechStack(
      Array.isArray(project.techStack) ? project.techStack.join(", ") : "",
    );
    setLink(asString(project.link));
    setImageUrl(asString(project.imageUrl));
    setImageUrlInput(asString(project.imageUrl));
    setProjectsError("");
    setProjectsSuccess("");
    setImageError("");
  };

  const handleProjectUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingId) return;

    setProjectsError("");
    setProjectsSuccess("");
    setImageError("");
    setSubmitting(true);

    try {
      await updateDoc(doc(db, "projects", editingId), getProjectData());
      clearProjectForm();
      setProjectsSuccess("Project updated successfully!");
    } catch (error) {
      console.error("Error updating project: ", error);
      setProjectsError("Could not update the project. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelEdit = () => {
    clearProjectForm();
    setProjectsError("");
    setProjectsSuccess("");
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this project?")) return;

    setProjectsError("");
    setProjectsSuccess("");

    try {
      await deleteDoc(doc(db, "projects", id));
      if (editingId === id) clearProjectForm();
      setProjectsSuccess("Project deleted successfully!");
    } catch (error) {
      console.error("Error deleting project: ", error);
      setProjectsError("Could not delete the project. Please try again.");
    }
  };

  const handleGeneralSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setGeneralError("");
    setGeneralSuccess("");
    setGeneralSaving(true);

    try {
      const generalValues = {
        siteTitle: asString(siteTitle).trim(),
        siteDescription: asString(siteDescription).trim(),
        faviconUrl: asString(faviconUrl).trim(),
      };

      await Promise.all([
        setDoc(
          doc(db, "settings", "general"),
          generalValues,
          { merge: true },
        ),
        setDoc(
          doc(db, "settings", "main"),
          {
            ...generalValues,
            heroName: asString(heroName).trim(),
            heroTagline: asString(heroTagline).trim(),
            aboutBio: asString(aboutBio).trim(),
          },
          { merge: true },
        ),
      ]);
      setGeneralSuccess("General settings saved successfully!");
    } catch (error) {
      console.error("Error saving general settings: ", error);
      setGeneralError("Could not save general settings. Please try again.");
    } finally {
      setGeneralSaving(false);
    }
  };

  const handleFaviconUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

    setUploadingFavicon(true);
    setFaviconUploadError("");
    setGeneralError("");
    setGeneralSuccess("");

    if (!cloudName || !uploadPreset) {
      setFaviconUploadError(
        "Cloudinary is not configured. Check your .env.local values.",
      );
      setUploadingFavicon(false);
      event.target.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", uploadPreset);

    try {
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: "POST", body: formData },
      );

      if (!response.ok) {
        throw new Error(`Upload failed with status ${response.status}`);
      }

      const data: { secure_url?: string } = await response.json();
      const secureUrl = asString(data.secure_url);
      if (!secureUrl) {
        throw new Error("Cloudinary did not return a secure_url");
      }

      setFaviconUrl(secureUrl);
    } catch (error) {
      console.error("Error uploading favicon: ", error);
      setFaviconUploadError("Could not upload the favicon. Please try again.");
    } finally {
      setUploadingFavicon(false);
      event.target.value = "";
    }
  };

  const handleAddSocialLink = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSocialsError("");
    setSocialsSuccess("");

    const trimmedPlatform = asString(platform).trim();
    const trimmedUrl = asString(socialUrl).trim();

    if (!trimmedPlatform || !trimmedUrl) {
      setSocialsError("Enter both a platform and a URL.");
      return;
    }

    setSocialLinks((links) => [
      ...links,
      {
        id: crypto.randomUUID(),
        platform: trimmedPlatform,
        url: trimmedUrl,
        isVisible: true,
      },
    ]);
    setPlatform("");
    setSocialUrl("");
  };

  const handleToggleSocialLink = (id: string) => {
    setSocialLinks((links) =>
      links.map((item) =>
        item.id === id ? { ...item, isVisible: !item.isVisible } : item,
      ),
    );
    setSocialsError("");
    setSocialsSuccess("");
  };

  const handleDeleteSocialLink = (id: string) => {
    setSocialLinks((links) => links.filter((item) => item.id !== id));
    setSocialsError("");
    setSocialsSuccess("");
  };

  const saveSocialLinks = async () => {
    setSocialsError("");
    setSocialsSuccess("");
    setSocialsSaving(true);

    try {
      await setDoc(
        doc(db, "settings", "socials"),
        {
          links: socialLinks.map(({ platform, url, isVisible }) => ({
            platform: asString(platform),
            url: asString(url),
            isVisible,
          })),
        },
        { merge: true },
      );
      setSocialsSuccess("Social links saved successfully!");
    } catch (error) {
      console.error("Error saving social links: ", error);
      setSocialsError("Could not save social links. Please try again.");
    } finally {
      setSocialsSaving(false);
    }
  };

  const handleSeoSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSeoError("");
    setSeoSuccess("");
    setSeoSaving(true);

    try {
      await setDoc(
        doc(db, "settings", "seo"),
        {
          homeTitle: asString(homeTitle).trim(),
          homeDescription: asString(homeDescription).trim(),
          homeKeywords: asString(homeKeywords)
            .split(",")
            .map((keyword) => keyword.trim())
            .filter(Boolean)
            .join(", "),
          aboutTitle: asString(aboutTitle).trim(),
          aboutDescription: asString(aboutDescription).trim(),
          aboutKeywords: asString(aboutKeywords)
            .split(",")
            .map((keyword) => keyword.trim())
            .filter(Boolean)
            .join(", "),
          projectsTitle: asString(projectsTitle).trim(),
          projectsDescription: asString(projectsDescription).trim(),
          projectsKeywords: asString(projectsKeywords)
            .split(",")
            .map((keyword) => keyword.trim())
            .filter(Boolean)
            .join(", "),
          contactTitle: asString(contactTitle).trim(),
          contactDescription: asString(contactDescription).trim(),
          contactKeywords: asString(contactKeywords)
            .split(",")
            .map((keyword) => keyword.trim())
            .filter(Boolean)
            .join(", "),
          googleAnalyticsId: asString(googleAnalyticsId).trim(),
        },
        { merge: true },
      );
      setSeoSuccess("SEO settings saved successfully!");
    } catch (error) {
      console.error("Error saving SEO settings: ", error);
      setSeoError("Could not save SEO settings. Please try again.");
    } finally {
      setSeoSaving(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    router.replace("/yh-login");
  };

  if (checking) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-black px-6 pt-20">
        <p className="text-sm text-white/50">Checking authentication...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-black px-6 pt-28 pb-20">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-5 flex items-center gap-4">
              <span className="h-px w-10 bg-[#FF0000]" />
              <span className="text-xs font-semibold tracking-[0.35em] text-[#FF0000] uppercase">
                Admin
              </span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Admin Dashboard
            </h1>
            <p className="mt-3 text-sm text-white/50">
              Manage projects, site settings and social links from one place.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-3 self-start rounded-full border border-[#8B0000] bg-[#8B0000]/70 px-7 py-3 text-sm font-semibold tracking-wide text-white transition-colors duration-300 hover:border-[#FF0000] hover:bg-[#FF0000] hover:shadow-[0_0_35px_rgba(255,0,0,0.45)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF0000]"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>

        <div
          role="tablist"
          aria-label="Admin dashboard sections"
          className="mt-12 flex gap-2 overflow-x-auto border-b border-white/10"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={`panel-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`-mb-px border-b-2 px-5 py-3 text-sm font-semibold tracking-wide transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF0000] ${
                  isActive
                    ? "border-[#FF0000] text-[#FF0000]"
                    : "border-transparent text-white/50 hover:border-[#FF0000]/60 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div
          id={`panel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={`tab-${activeTab}`}
          className="mt-8"
        >
          {activeTab === "projects" && (
            <div className="grid gap-8 lg:grid-cols-2">
              <section className={sectionClass}>
                <h2 className="text-xl font-semibold tracking-tight text-white">
                  {editingId ? "Edit Project" : "Add New Project"}
                </h2>

                <form
                  onSubmit={editingId ? handleProjectUpdate : handleProjectSubmit}
                  className="mt-6 space-y-5"
                >
                  <div>
                    <label
                      htmlFor="project-title"
                      className="mb-2 block text-sm font-medium text-white/70"
                    >
                      Project Title
                    </label>
                    <input
                      id="project-title"
                      type="text"
                      required
                      value={title}
                      onChange={(event) => setTitle(event.target.value)}
                      placeholder="My awesome project"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="project-description"
                      className="mb-2 block text-sm font-medium text-white/70"
                    >
                      Description
                    </label>
                    <textarea
                      id="project-description"
                      rows={4}
                      required
                      value={description}
                      onChange={(event) => setDescription(event.target.value)}
                      placeholder="What does this project do?"
                      className={`${inputClass} resize-y`}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="project-tech"
                      className="mb-2 block text-sm font-medium text-white/70"
                    >
                      Tech Stack
                    </label>
                    <input
                      id="project-tech"
                      type="text"
                      required
                      value={techStack}
                      onChange={(event) => setTechStack(event.target.value)}
                      placeholder="Next.js, Firebase, Tailwind"
                      className={inputClass}
                    />
                    <p className="mt-2 text-xs text-white/35">
                      Separate each technology with a comma.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="project-link"
                      className="mb-2 block text-sm font-medium text-white/70"
                    >
                      Project Link
                    </label>
                    <input
                      id="project-link"
                      type="url"
                      required
                      value={link}
                      onChange={(event) => setLink(event.target.value)}
                      placeholder="https://example.com"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <div className="mb-3 flex items-center justify-between gap-4">
                      <label
                        htmlFor={
                          imageInputMode === "file"
                            ? "project-image"
                            : "project-image-url"
                        }
                        className="block text-sm font-medium text-white/70"
                      >
                        Cover Image
                      </label>
                      <div
                        role="group"
                        aria-label="Cover image source"
                        className="inline-flex rounded-full border border-zinc-800 bg-black/40 p-1"
                      >
                        <button
                          type="button"
                          onClick={() => handleImageModeChange("file")}
                          aria-pressed={imageInputMode === "file"}
                          className={`rounded-full px-4 py-1.5 text-xs font-semibold tracking-wide transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF0000] ${
                            imageInputMode === "file"
                              ? "bg-[#8B0000] text-white"
                              : "text-white/50 hover:text-white"
                          }`}
                        >
                          Upload File
                        </button>
                        <button
                          type="button"
                          onClick={() => handleImageModeChange("url")}
                          aria-pressed={imageInputMode === "url"}
                          className={`rounded-full px-4 py-1.5 text-xs font-semibold tracking-wide transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF0000] ${
                            imageInputMode === "url"
                              ? "bg-[#8B0000] text-white"
                              : "text-white/50 hover:text-white"
                          }`}
                        >
                          Image URL
                        </button>
                      </div>
                    </div>

                    {imageInputMode === "file" ? (
                      <>
                        <input
                          id="project-image"
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          disabled={uploadingImage}
                          className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white/60 file:mr-4 file:rounded-full file:border-0 file:bg-[#8B0000]/70 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-[#FF0000] focus:border-[#FF0000] focus:ring-1 focus:ring-[#FF0000]/40 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                        />

                        {uploadingImage && (
                          <p className="mt-3 flex items-center gap-2 text-xs text-white/60">
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            Uploading image...
                          </p>
                        )}
                      </>
                    ) : (
                      <>
                        <div className="flex flex-col gap-3 sm:flex-row">
                          <input
                            id="project-image-url"
                            type="url"
                            value={imageUrlInput}
                            onChange={(event) =>
                              setImageUrlInput(event.target.value)
                            }
                            onKeyDown={(event) => {
                              if (event.key === "Enter") {
                                event.preventDefault();
                                handleApplyImageUrl();
                              }
                            }}
                            placeholder="https://example.com/image.png"
                            className={inputClass}
                          />
                          <button
                            type="button"
                            onClick={handleApplyImageUrl}
                            className={`shrink-0 ${secondaryButtonClass}`}
                          >
                            Apply
                          </button>
                        </div>
                        <p className="mt-2 text-xs text-white/35">
                          Paste any public image URL. It is saved exactly as
                          entered.
                        </p>
                      </>
                    )}

                    {imageError && (
                      <p role="alert" className={`mt-3 ${errorClass} text-xs`}>
                        {imageError}
                      </p>
                    )}

                    {imageUrl && (
                      <div className="relative mt-4 aspect-video overflow-hidden rounded-xl border border-[#8B0000]/60">
                        <Image
                          src={imageUrl}
                          alt="Project cover preview"
                          fill
                          unoptimized
                          sizes="(max-width: 1024px) 100vw, 50vw"
                          className="object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setImageUrl("");
                            setImageUrlInput("");
                            setImageError("");
                          }}
                          className="absolute top-2 right-2 rounded-full border border-white/20 bg-black/80 px-3 py-1.5 text-xs font-semibold text-white transition-colors duration-300 hover:border-[#FF0000] hover:text-[#FF0000] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF0000]"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>

                  {projectsSuccess && (
                    <p role="status" className={successClass}>
                      {projectsSuccess}
                    </p>
                  )}
                  {projectsError && (
                    <p role="alert" className={errorClass}>
                      {projectsError}
                    </p>
                  )}

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <button
                      type="submit"
                      disabled={submitting || uploadingImage}
                      className={`${primaryButtonClass} flex-1`}
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Saving...
                        </>
                      ) : editingId ? (
                        "Update Project"
                      ) : (
                        "Add Project"
                      )}
                    </button>

                    {editingId && (
                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        disabled={submitting || uploadingImage}
                        className={secondaryButtonClass}
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>
                </form>
              </section>

              <section className={sectionClass}>
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold tracking-tight text-white">
                    Projects
                  </h2>
                  <span className="rounded-full border border-[#8B0000]/70 bg-[#8B0000]/15 px-3 py-1 text-xs font-semibold text-white/80">
                    {projects.length}
                  </span>
                </div>

                {projectsFetchError && (
                  <p role="alert" className={`mt-6 ${errorClass}`}>
                    {projectsFetchError}
                  </p>
                )}

                {!projectsFetchError && projects.length === 0 && (
                  <p className="mt-8 rounded-xl border border-dashed border-zinc-700 px-4 py-10 text-center text-sm text-white/40">
                    No projects yet. Add your first one with the form.
                  </p>
                )}

                {projects.length > 0 && (
                  <ul className="mt-6 space-y-3">
                    {projects.map((project) => (
                      <li
                        key={project.id}
                        className={`rounded-xl border p-4 transition-colors duration-300 ${
                          editingId === project.id
                            ? "border-[#FF0000]/60 bg-[#8B0000]/10"
                            : "border-zinc-800 bg-black/40"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <p className="truncate font-medium text-white">
                              {project.title}
                            </p>
                            {project.techStack.length > 0 && (
                              <p className="mt-1 truncate text-xs text-white/40">
                                {project.techStack.join(" · ")}
                              </p>
                            )}
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleEdit(project)}
                              aria-label={`Edit ${project.title}`}
                              className="rounded-lg border border-zinc-700 p-2 text-white/40 transition-colors duration-300 hover:border-[#FF0000] hover:text-[#FF0000] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF0000]"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(project.id)}
                              aria-label={`Delete ${project.title}`}
                              className="rounded-lg border border-zinc-700 p-2 text-white/40 transition-colors duration-300 hover:border-[#FF0000] hover:text-[#FF0000] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF0000]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          )}

          {activeTab === "general" && (
            <section className={sectionClass}>
              <div className="mb-6 flex items-center gap-4">
                <span className="h-px w-10 bg-[#FF0000]" />
                <div>
                  <h2 className="text-xl font-semibold tracking-tight text-white">
                    General Settings
                  </h2>
                  <p className="mt-1 text-sm text-white/50">
                    Hero &amp; About copy is stored in{" "}
                    <code className="text-white/70">settings/main</code>; site
                    metadata is also mirrored to{" "}
                    <code className="text-white/70">settings/general</code>.
                  </p>
                </div>
              </div>

              {generalLoading ? (
                <div
                  aria-live="polite"
                  className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-black/40 px-4 py-6 text-sm text-white/50"
                >
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading general settings...
                </div>
              ) : (
                <form onSubmit={handleGeneralSubmit} className="space-y-6">
                  <div>
                    <label
                      htmlFor="general-site-title"
                      className="mb-2 block text-sm font-medium text-white/70"
                    >
                      Site Title
                    </label>
                    <input
                      id="general-site-title"
                      type="text"
                      required
                      value={siteTitle}
                      onChange={(event) => setSiteTitle(event.target.value)}
                      placeholder="Yasin Hosaam | Portfolio"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="general-site-description"
                      className="mb-2 block text-sm font-medium text-white/70"
                    >
                      Site Description
                    </label>
                    <textarea
                      id="general-site-description"
                      rows={3}
                      required
                      value={siteDescription}
                      onChange={(event) =>
                        setSiteDescription(event.target.value)
                      }
                      placeholder="A short description for search engines"
                      className={`${inputClass} resize-y`}
                    />
                  </div>

                  <div className="space-y-6 border-t border-white/10 pt-6">
                    <h3 className="text-sm font-semibold tracking-[0.2em] text-[#FF0000] uppercase">
                      Hero
                    </h3>

                    <div>
                      <label
                        htmlFor="general-hero-name"
                        className="mb-2 block text-sm font-medium text-white/70"
                      >
                        Hero Name
                      </label>
                      <input
                        id="general-hero-name"
                        type="text"
                        value={heroName}
                        onChange={(event) => setHeroName(event.target.value)}
                        placeholder="Yasin Hosaam"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="general-hero-tagline"
                        className="mb-2 block text-sm font-medium text-white/70"
                      >
                        Hero Tagline
                      </label>
                      <textarea
                        id="general-hero-tagline"
                        rows={3}
                        value={heroTagline}
                        onChange={(event) =>
                          setHeroTagline(event.target.value)
                        }
                        placeholder="Building high-performance, modern web experiences"
                        className={`${inputClass} resize-y`}
                      />
                    </div>
                  </div>

                  <div className="space-y-6 border-t border-white/10 pt-6">
                    <h3 className="text-sm font-semibold tracking-[0.2em] text-[#FF0000] uppercase">
                      About
                    </h3>

                    <div>
                      <label
                        htmlFor="general-about-bio"
                        className="mb-2 block text-sm font-medium text-white/70"
                      >
                        About Bio
                      </label>
                      <textarea
                        id="general-about-bio"
                        rows={7}
                        value={aboutBio}
                        onChange={(event) => setAboutBio(event.target.value)}
                        placeholder="Tell visitors about yourself and your work"
                        className={`${inputClass} resize-y`}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-3 flex items-center justify-between gap-4">
                      <label
                        htmlFor={
                          faviconInputMode === "url"
                            ? "general-favicon-url"
                            : "general-favicon-file"
                        }
                        className="block text-sm font-medium text-white/70"
                      >
                        Favicon
                      </label>
                      <div
                        role="group"
                        aria-label="Favicon source"
                        className="inline-flex rounded-full border border-zinc-800 bg-black/40 p-1"
                      >
                        <button
                          type="button"
                          onClick={() => setFaviconInputMode("url")}
                          aria-pressed={faviconInputMode === "url"}
                          className={`rounded-full px-4 py-1.5 text-xs font-semibold tracking-wide transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF0000] ${
                            faviconInputMode === "url"
                              ? "bg-[#8B0000] text-white"
                              : "text-white/50 hover:text-white"
                          }`}
                        >
                          Image URL
                        </button>
                        <button
                          type="button"
                          onClick={() => setFaviconInputMode("file")}
                          aria-pressed={faviconInputMode === "file"}
                          className={`rounded-full px-4 py-1.5 text-xs font-semibold tracking-wide transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF0000] ${
                            faviconInputMode === "file"
                              ? "bg-[#8B0000] text-white"
                              : "text-white/50 hover:text-white"
                          }`}
                        >
                          Upload File
                        </button>
                      </div>
                    </div>

                    {faviconInputMode === "url" ? (
                      <input
                        id="general-favicon-url"
                        type="url"
                        value={faviconUrl}
                        onChange={(event) => setFaviconUrl(event.target.value)}
                        placeholder="https://example.com/favicon.png"
                        className={inputClass}
                      />
                    ) : (
                      <input
                        id="general-favicon-file"
                        type="file"
                        accept="image/*"
                        onChange={handleFaviconUpload}
                        disabled={uploadingFavicon}
                        className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white/60 file:mr-4 file:rounded-full file:border-0 file:bg-[#8B0000]/70 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-[#FF0000] focus:border-[#FF0000] focus:ring-1 focus:ring-[#FF0000]/40 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                      />
                    )}

                    {uploadingFavicon && (
                      <p className="mt-3 flex items-center gap-2 text-xs text-white/60">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Uploading favicon...
                      </p>
                    )}

                    {faviconUploadError && (
                      <p role="alert" className={`mt-3 ${errorClass} text-xs`}>
                        {faviconUploadError}
                      </p>
                    )}

                    {faviconUrl && (
                      <div className="mt-4 flex items-center gap-3">
                        <div className="relative h-12 w-12 overflow-hidden rounded-lg border border-[#8B0000]/60 bg-black/40">
                          <Image
                            src={faviconUrl}
                            alt="Favicon preview"
                            fill
                            unoptimized
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setFaviconUrl("");
                            setFaviconUploadError("");
                          }}
                          className="rounded-full border border-zinc-700 px-4 py-2 text-xs font-semibold text-white/60 transition-colors duration-300 hover:border-[#FF0000] hover:text-[#FF0000] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF0000]"
                        >
                          Remove
                        </button>
                      </div>
                    )}

                    <p className="mt-2 text-xs text-white/35">
                      Leave blank to use the default /favicon.ico.
                    </p>
                  </div>

                  {generalSuccess && (
                    <p role="status" className={successClass}>
                      {generalSuccess}
                    </p>
                  )}
                  {generalError && (
                    <p role="alert" className={errorClass}>
                      {generalError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={generalSaving || uploadingFavicon}
                    className={primaryButtonClass}
                  >
                    {generalSaving ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      "Save General Settings"
                    )}
                  </button>
                </form>
              )}
            </section>
          )}

          {activeTab === "socials" && (
            <div className="space-y-8">
              <section className={sectionClass}>
                <div className="mb-6 flex items-center gap-4">
                  <span className="h-px w-10 bg-[#FF0000]" />
                  <div>
                    <h2 className="text-xl font-semibold tracking-tight text-white">
                      Add Social Link
                    </h2>
                    <p className="mt-1 text-sm text-white/50">
                      New links start visible and are saved with the Save
                      Socials button below.
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={handleAddSocialLink}
                  className="flex flex-col gap-4 sm:flex-row"
                >
                  <div className="flex-1">
                    <label
                      htmlFor="social-platform"
                      className="mb-2 block text-sm font-medium text-white/70"
                    >
                      Platform
                    </label>
                    <input
                      id="social-platform"
                      list="social-platform-options"
                      type="text"
                      required
                      value={platform}
                      onChange={(event) => setPlatform(event.target.value)}
                      placeholder="GitHub"
                      className={inputClass}
                    />
                    <datalist id="social-platform-options">
                      <option value="GitHub" />
                      <option value="LinkedIn" />
                      <option value="X" />
                      <option value="Instagram" />
                      <option value="YouTube" />
                      <option value="Email" />
                    </datalist>
                  </div>

                  <div className="flex-[2]">
                    <label
                      htmlFor="social-url"
                      className="mb-2 block text-sm font-medium text-white/70"
                    >
                      URL
                    </label>
                    <input
                      id="social-url"
                      type="url"
                      required
                      value={socialUrl}
                      onChange={(event) => setSocialUrl(event.target.value)}
                      placeholder="https://github.com/username"
                      className={inputClass}
                    />
                  </div>

                  <button
                    type="submit"
                    className={`self-end ${secondaryButtonClass}`}
                  >
                    <Plus className="h-4 w-4" />
                    Add Link
                  </button>
                </form>

                {socialsError && (
                  <p role="alert" className={`mt-5 ${errorClass}`}>
                    {socialsError}
                  </p>
                )}
              </section>

              <section className={sectionClass}>
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-semibold tracking-tight text-white">
                      Social Links
                    </h2>
                    <p className="mt-1 text-sm text-white/50">
                      Stored in{" "}
                      <code className="text-white/70">settings/socials</code>.
                    </p>
                  </div>
                  <span className="rounded-full border border-[#8B0000]/70 bg-[#8B0000]/15 px-3 py-1 text-xs font-semibold text-white/80">
                    {socialLinks.length}
                  </span>
                </div>

                {socialsLoading ? (
                  <div
                    aria-live="polite"
                    className="mt-6 flex items-center gap-3 rounded-xl border border-zinc-800 bg-black/40 px-4 py-6 text-sm text-white/50"
                  >
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading social links...
                  </div>
                ) : socialLinks.length === 0 ? (
                  <p className="mt-6 rounded-xl border border-dashed border-zinc-700 px-4 py-10 text-center text-sm text-white/40">
                    No social links yet. Add one with the form above.
                  </p>
                ) : (
                  <ul className="mt-6 space-y-3">
                    {socialLinks.map((item) => (
                      <li
                        key={item.id}
                        className={`rounded-xl border p-4 transition-colors duration-300 ${
                          item.isVisible
                            ? "border-zinc-800 bg-black/40"
                            : "border-zinc-800/60 bg-black/20 opacity-60"
                        }`}
                      >
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                          <div className="min-w-0">
                            <p className="font-medium text-white">
                              {item.platform}
                            </p>
                            <p className="mt-1 truncate text-xs text-white/40">
                              {item.url}
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-5">
                            <label className="flex cursor-pointer items-center gap-2 text-sm text-white/60">
                              <input
                                type="checkbox"
                                checked={item.isVisible}
                                onChange={() => handleToggleSocialLink(item.id)}
                                className="h-4 w-4 rounded border-zinc-700 bg-zinc-900 accent-[#FF0000] focus:ring-[#FF0000]/40"
                              />
                              Visible
                            </label>

                            <button
                              type="button"
                              onClick={() => handleDeleteSocialLink(item.id)}
                              aria-label={`Delete ${item.platform} link`}
                              className="rounded-lg border border-zinc-700 p-2 text-white/40 transition-colors duration-300 hover:border-[#FF0000] hover:text-[#FF0000] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF0000]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                {socialsSuccess && (
                  <p role="status" className={`mt-6 ${successClass}`}>
                    {socialsSuccess}
                  </p>
                )}

                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => void saveSocialLinks()}
                    disabled={socialsSaving || socialsLoading}
                    className={primaryButtonClass}
                  >
                    {socialsSaving ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      "Save Socials"
                    )}
                  </button>
                </div>
              </section>
            </div>
          )}

          {activeTab === "seo" && (
            <section className={sectionClass}>
              <div className="mb-6 flex items-center gap-4">
                <span className="h-px w-10 bg-[#FF0000]" />
                <div>
                  <h2 className="text-xl font-semibold tracking-tight text-white">
                    SEO &amp; Analytics
                  </h2>
                  <p className="mt-1 text-sm text-white/50">
                    Metadata stored in{" "}
                    <code className="text-white/70">settings/seo</code>.
                  </p>
                </div>
              </div>

              {seoLoading ? (
                <div
                  aria-live="polite"
                  className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-black/40 px-4 py-6 text-sm text-white/50"
                >
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading SEO settings...
                </div>
              ) : (
                <form onSubmit={handleSeoSubmit} className="space-y-10">
                  <div className="space-y-6">
                    <h3 className="border-b border-white/10 pb-3 text-sm font-semibold tracking-[0.2em] text-[#FF0000] uppercase">
                      Homepage
                    </h3>

                    <div>
                      <label
                        htmlFor="seo-home-title"
                        className="mb-2 block text-sm font-medium text-white/70"
                      >
                        Home Title
                      </label>
                      <input
                        id="seo-home-title"
                        type="text"
                        value={homeTitle}
                        onChange={(event) => setHomeTitle(event.target.value)}
                        placeholder="Yasin Hosaam | Portfolio"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="seo-home-description"
                        className="mb-2 block text-sm font-medium text-white/70"
                      >
                        Home Description
                      </label>
                      <textarea
                        id="seo-home-description"
                        rows={3}
                        value={homeDescription}
                        onChange={(event) =>
                          setHomeDescription(event.target.value)
                        }
                        placeholder="A short description of your portfolio"
                        className={`${inputClass} resize-y`}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="seo-home-keywords"
                        className="mb-2 block text-sm font-medium text-white/70"
                      >
                        Home Keywords
                      </label>
                      <input
                        id="seo-home-keywords"
                        type="text"
                        value={homeKeywords}
                        onChange={(event) => setHomeKeywords(event.target.value)}
                        placeholder="portfolio, next.js, firebase"
                        className={inputClass}
                      />
                      <p className="mt-2 text-xs text-white/35">
                        Separate keywords with commas.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h3 className="border-b border-white/10 pb-3 text-sm font-semibold tracking-[0.2em] text-[#FF0000] uppercase">
                      About
                    </h3>

                    <div>
                      <label
                        htmlFor="seo-about-title"
                        className="mb-2 block text-sm font-medium text-white/70"
                      >
                        About Title
                      </label>
                      <input
                        id="seo-about-title"
                        type="text"
                        value={aboutTitle}
                        onChange={(event) => setAboutTitle(event.target.value)}
                        placeholder="About | Yasin Hosaam"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="seo-about-description"
                        className="mb-2 block text-sm font-medium text-white/70"
                      >
                        About Description
                      </label>
                      <textarea
                        id="seo-about-description"
                        rows={3}
                        value={aboutDescription}
                        onChange={(event) =>
                          setAboutDescription(event.target.value)
                        }
                        placeholder="A short description of your background"
                        className={`${inputClass} resize-y`}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="seo-about-keywords"
                        className="mb-2 block text-sm font-medium text-white/70"
                      >
                        About Keywords
                      </label>
                      <input
                        id="seo-about-keywords"
                        type="text"
                        value={aboutKeywords}
                        onChange={(event) =>
                          setAboutKeywords(event.target.value)
                        }
                        placeholder="about, full-stack developer, next.js"
                        className={inputClass}
                      />
                      <p className="mt-2 text-xs text-white/35">
                        Separate keywords with commas.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h3 className="border-b border-white/10 pb-3 text-sm font-semibold tracking-[0.2em] text-[#FF0000] uppercase">
                      Projects
                    </h3>

                    <div>
                      <label
                        htmlFor="seo-projects-title"
                        className="mb-2 block text-sm font-medium text-white/70"
                      >
                        Projects Title
                      </label>
                      <input
                        id="seo-projects-title"
                        type="text"
                        value={projectsTitle}
                        onChange={(event) =>
                          setProjectsTitle(event.target.value)
                        }
                        placeholder="Projects | Yasin Hosaam"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="seo-projects-description"
                        className="mb-2 block text-sm font-medium text-white/70"
                      >
                        Projects Description
                      </label>
                      <textarea
                        id="seo-projects-description"
                        rows={3}
                        value={projectsDescription}
                        onChange={(event) =>
                          setProjectsDescription(event.target.value)
                        }
                        placeholder="A short description of your projects"
                        className={`${inputClass} resize-y`}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="seo-projects-keywords"
                        className="mb-2 block text-sm font-medium text-white/70"
                      >
                        Projects Keywords
                      </label>
                      <input
                        id="seo-projects-keywords"
                        type="text"
                        value={projectsKeywords}
                        onChange={(event) =>
                          setProjectsKeywords(event.target.value)
                        }
                        placeholder="web development, react, typescript"
                        className={inputClass}
                      />
                      <p className="mt-2 text-xs text-white/35">
                        Separate keywords with commas.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h3 className="border-b border-white/10 pb-3 text-sm font-semibold tracking-[0.2em] text-[#FF0000] uppercase">
                      Contact
                    </h3>

                    <div>
                      <label
                        htmlFor="seo-contact-title"
                        className="mb-2 block text-sm font-medium text-white/70"
                      >
                        Contact Title
                      </label>
                      <input
                        id="seo-contact-title"
                        type="text"
                        value={contactTitle}
                        onChange={(event) => setContactTitle(event.target.value)}
                        placeholder="Contact | Yasin Hosaam"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="seo-contact-description"
                        className="mb-2 block text-sm font-medium text-white/70"
                      >
                        Contact Description
                      </label>
                      <textarea
                        id="seo-contact-description"
                        rows={3}
                        value={contactDescription}
                        onChange={(event) =>
                          setContactDescription(event.target.value)
                        }
                        placeholder="A short invitation to get in touch"
                        className={`${inputClass} resize-y`}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="seo-contact-keywords"
                        className="mb-2 block text-sm font-medium text-white/70"
                      >
                        Contact Keywords
                      </label>
                      <input
                        id="seo-contact-keywords"
                        type="text"
                        value={contactKeywords}
                        onChange={(event) =>
                          setContactKeywords(event.target.value)
                        }
                        placeholder="contact, hire, freelancer"
                        className={inputClass}
                      />
                      <p className="mt-2 text-xs text-white/35">
                        Separate keywords with commas.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h3 className="border-b border-white/10 pb-3 text-sm font-semibold tracking-[0.2em] text-[#FF0000] uppercase">
                      Google Analytics
                    </h3>

                    <div>
                      <label
                        htmlFor="seo-google-analytics-id"
                        className="mb-2 block text-sm font-medium text-white/70"
                      >
                        Measurement ID
                      </label>
                      <input
                        id="seo-google-analytics-id"
                        type="text"
                        value={googleAnalyticsId}
                        onChange={(event) =>
                          setGoogleAnalyticsId(event.target.value)
                        }
                        placeholder="G-XXXXXXX"
                        className={inputClass}
                      />
                      <p className="mt-2 text-xs text-white/35">
                        Leave blank to disable analytics. Only GA4 IDs starting
                        with G- are loaded.
                      </p>
                    </div>
                  </div>

                  {seoSuccess && (
                    <p role="status" className={successClass}>
                      {seoSuccess}
                    </p>
                  )}
                  {seoError && (
                    <p role="alert" className={errorClass}>
                      {seoError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={seoSaving}
                    className={primaryButtonClass}
                  >
                    {seoSaving ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      "Save SEO Settings"
                    )}
                  </button>
                </form>
              )}
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
