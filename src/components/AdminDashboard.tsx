"use client";

import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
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
import { Edit, Loader2, LogOut, Trash2 } from "lucide-react";
import { auth, db } from "@/lib/firebase";

const DEFAULT_SITE_TITLE = "Yasin Hosaam | Portfolio";
const DEFAULT_SITE_DESCRIPTION = "Portfolio";
const DEFAULT_HERO_NAME = "Yasin Hosaam";
const DEFAULT_HERO_TAGLINE =
  "Building high-performance, modern web experiences with Next.js & Firebase.";
const DEFAULT_ABOUT_BIO =
  "I'm a full-stack developer who loves turning ambitious ideas into fast, polished products. I work primarily with Next.js, TypeScript and Firebase — from designing responsive interfaces to building secure, scalable backends. I care about the details: clean architecture, smooth interactions, and experiences that feel instant on every device.\n\nWhen I'm not shipping code, I'm exploring new tools, refining my craft, and looking for the next problem worth solving.";

type Project = {
  id: string;
  title: string;
  description: string;
  techStack: string[];
  link: string;
  imageUrl: string;
};

export default function AdminDashboard() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [projects, setProjects] = useState<Project[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [techStack, setTechStack] = useState("");
  const [link, setLink] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageError, setImageError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [fetchError, setFetchError] = useState("");

  // Site settings (settings/main)
  const [siteTitle, setSiteTitle] = useState(DEFAULT_SITE_TITLE);
  const [siteDescription, setSiteDescription] = useState(
    DEFAULT_SITE_DESCRIPTION,
  );
  const [faviconUrl, setFaviconUrl] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [heroName, setHeroName] = useState(DEFAULT_HERO_NAME);
  const [heroTagline, setHeroTagline] = useState(DEFAULT_HERO_TAGLINE);
  const [aboutBio, setAboutBio] = useState(DEFAULT_ABOUT_BIO);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsSuccess, setSettingsSuccess] = useState("");
  const [settingsError, setSettingsError] = useState("");

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (!user) {
        router.replace("/yh-login");
      } else {
        setChecking(false);
      }
    });

    return () => unsubscribeAuth();
  }, [router]);

  useEffect(() => {
    const unsubscribeProjects = onSnapshot(
      collection(db, "projects"),
      (snapshot) => {
        setProjects(
          snapshot.docs.map((doc) => {
            const data = doc.data();
            return {
              id: doc.id,
              title: typeof data.title === "string" ? data.title : "Untitled",
              description:
                typeof data.description === "string" ? data.description : "",
              techStack: Array.isArray(data.techStack) ? data.techStack : [],
              link: typeof data.link === "string" ? data.link : "#",
              imageUrl: typeof data.imageUrl === "string" ? data.imageUrl : "",
            };
          }),
        );
      },
      () => setFetchError("Unable to load projects."),
    );

    return () => unsubscribeProjects();
  }, []);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const snapshot = await getDoc(doc(db, "settings", "main"));
        if (!snapshot.exists()) {
          // Defaults are already in state; the document is created on first save.
          return;
        }

        const data = snapshot.data();
        const savedSiteTitle = data.siteTitle;
        const savedSiteDescription = data.siteDescription;
        const savedFaviconUrl = data.faviconUrl;
        const savedGithubUrl = data.githubUrl;
        const savedLinkedinUrl = data.linkedinUrl;
        const savedHeroName = data.heroName;
        const savedHeroTagline = data.heroTagline;
        const savedAboutBio = data.aboutBio;

        setSiteTitle(
          typeof savedSiteTitle === "string" && savedSiteTitle.trim()
            ? savedSiteTitle
            : DEFAULT_SITE_TITLE,
        );
        setSiteDescription(
          typeof savedSiteDescription === "string" &&
            savedSiteDescription.trim()
            ? savedSiteDescription
            : DEFAULT_SITE_DESCRIPTION,
        );
        setFaviconUrl(typeof savedFaviconUrl === "string" ? savedFaviconUrl : "");
        setGithubUrl(typeof savedGithubUrl === "string" ? savedGithubUrl : "");
        setLinkedinUrl(
          typeof savedLinkedinUrl === "string" ? savedLinkedinUrl : "",
        );
        setHeroName(
          typeof savedHeroName === "string" && savedHeroName.trim()
            ? savedHeroName
            : DEFAULT_HERO_NAME,
        );
        setHeroTagline(
          typeof savedHeroTagline === "string" && savedHeroTagline.trim()
            ? savedHeroTagline
            : DEFAULT_HERO_TAGLINE,
        );
        setAboutBio(
          typeof savedAboutBio === "string" && savedAboutBio.trim()
            ? savedAboutBio
            : DEFAULT_ABOUT_BIO,
        );
      } catch (error) {
        console.error("Error fetching site settings: ", error);
        setSettingsError("Could not load site settings. Defaults are shown.");
      } finally {
        setSettingsLoading(false);
      }
    };

    void loadSettings();
  }, []);

  const clearForm = () => {
    setTitle("");
    setDescription("");
    setTechStack("");
    setLink("");
    setImageUrl("");
    setImageError("");
    setEditingId(null);
  };

  const getProjectData = () => ({
    title: title.trim(),
    description: description.trim(),
    techStack: techStack
      .split(",")
      .map((tech) => tech.trim())
      .filter(Boolean),
    link: link.trim(),
    imageUrl: imageUrl.trim(),
  });

  const handleImageUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

    setUploadingImage(true);
    setImageError("");
    setError("");
    setSuccess("");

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
        {
          method: "POST",
          body: formData,
        },
      );

      if (!response.ok) {
        throw new Error(`Upload failed with status ${response.status}`);
      }

      const data: { secure_url?: string } = await response.json();
      if (!data.secure_url) {
        throw new Error("Cloudinary did not return a secure_url");
      }

      setImageUrl(data.secure_url);
      setSuccess("Image uploaded successfully!");
    } catch (error) {
      console.error("Error uploading image: ", error);
      setImageError("Could not upload the image. Please try again.");
    } finally {
      setUploadingImage(false);
      event.target.value = "";
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setImageError("");
    setSubmitting(true);

    try {
      await addDoc(collection(db, "projects"), getProjectData());
      clearForm();
      setSuccess("Project added successfully!");
    } catch (error) {
      console.error("Error adding project: ", error);
      setError("Could not save the project. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (project: Project) => {
    setEditingId(project.id);
    setTitle(project.title);
    setDescription(project.description);
    setTechStack(project.techStack.join(", "));
    setLink(project.link);
    setImageUrl(project.imageUrl);
    setError("");
    setSuccess("");
    setImageError("");
  };

  const handleUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingId) return;

    setError("");
    setSuccess("");
    setImageError("");
    setSubmitting(true);

    try {
      await updateDoc(doc(db, "projects", editingId), getProjectData());
      clearForm();
      setSuccess("Project updated successfully!");
    } catch (error) {
      console.error("Error updating project: ", error);
      setError("Could not update the project. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelEdit = () => {
    clearForm();
    setError("");
    setSuccess("");
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this project?")) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await deleteDoc(doc(db, "projects", id));
      if (editingId === id) {
        clearForm();
      }
      setSuccess("Project deleted successfully!");
    } catch (error) {
      console.error("Error deleting project: ", error);
      setError("Could not delete the project. Please try again.");
    }
  };

  const handleSaveSettings = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSettingsError("");
    setSettingsSuccess("");
    setSettingsSaving(true);

    try {
      await setDoc(
        doc(db, "settings", "main"),
        {
          siteTitle: siteTitle.trim(),
          siteDescription: siteDescription.trim(),
          faviconUrl: faviconUrl.trim(),
          githubUrl: githubUrl.trim(),
          linkedinUrl: linkedinUrl.trim(),
          heroName: heroName.trim(),
          heroTagline: heroTagline.trim(),
          aboutBio: aboutBio.trim(),
        },
        { merge: true },
      );
      setSettingsSuccess("Site settings saved successfully!");
    } catch (error) {
      console.error("Error saving site settings: ", error);
      setSettingsError("Could not save site settings. Please try again.");
    } finally {
      setSettingsSaving(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    router.replace("/yh-login");
  };

  if (checking) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-light-bg px-6 pt-20">
        <p className="text-sm text-light-muted">Checking authentication...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-light-bg px-6 pt-28 pb-20">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-5 flex items-center gap-4">
              <span className="h-px w-10 bg-brand-accent" />
              <span className="text-xs font-semibold tracking-[0.35em] text-brand-accent uppercase">
                Admin
              </span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-light-text sm:text-4xl">
              Welcome to Admin Dashboard
            </h1>
            <p className="mt-3 text-sm text-light-muted">
              Add, review and manage the projects shown on your portfolio.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-3 self-start rounded-full border border-brand-accent bg-brand-accent px-7 py-3 text-sm font-semibold tracking-wide text-light-text transition-colors duration-300 hover:border-brand-accent hover:bg-brand-accent hover:shadow-[0_0_35px_color-mix(in_srgb,var(--color-brand-accent)_45%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          {/* Add / edit project form */}
          <section className="rounded-2xl border border-light-text/10 bg-light-surface p-6 shadow-2xl sm:p-8">
            <h2 className="text-xl font-semibold tracking-tight text-light-text">
              {editingId ? "Edit Project" : "Add New Project"}
            </h2>

            <form
              onSubmit={editingId ? handleUpdate : handleSubmit}
              className="mt-6 space-y-5"
            >
              <div>
                <label
                  htmlFor="project-title"
                  className="mb-2 block text-sm font-medium text-light-muted"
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
                  className="w-full rounded-xl border border-light-text/10 bg-light-surface px-4 py-3 text-light-text placeholder:text-light-muted/70 focus:border-brand-accent focus:ring-1 focus:ring-brand-accent/40 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="project-description"
                  className="mb-2 block text-sm font-medium text-light-muted"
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
                  className="w-full resize-y rounded-xl border border-light-text/10 bg-light-surface px-4 py-3 text-light-text placeholder:text-light-muted/70 focus:border-brand-accent focus:ring-1 focus:ring-brand-accent/40 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="project-tech"
                  className="mb-2 block text-sm font-medium text-light-muted"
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
                  className="w-full rounded-xl border border-light-text/10 bg-light-surface px-4 py-3 text-light-text placeholder:text-light-muted/70 focus:border-brand-accent focus:ring-1 focus:ring-brand-accent/40 focus:outline-none"
                />
                <p className="mt-2 text-xs text-light-muted/70">
                  Separate each technology with a comma.
                </p>
              </div>

              <div>
                <label
                  htmlFor="project-link"
                  className="mb-2 block text-sm font-medium text-light-muted"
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
                  className="w-full rounded-xl border border-light-text/10 bg-light-surface px-4 py-3 text-light-text placeholder:text-light-muted/70 focus:border-brand-accent focus:ring-1 focus:ring-brand-accent/40 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="project-image"
                  className="mb-2 block text-sm font-medium text-light-muted"
                >
                  Cover Image
                </label>
                <input
                  id="project-image"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploadingImage}
                  className="w-full rounded-xl border border-light-text/10 bg-light-surface px-4 py-3 text-sm text-light-muted file:mr-4 file:rounded-full file:border-0 file:bg-brand-accent file:px-4 file:py-2 file:text-sm file:font-semibold file:text-light-text hover:file:bg-brand-accent focus:border-brand-accent focus:ring-1 focus:ring-brand-accent/40 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                />
                <p className="mt-2 text-xs text-light-muted/70">
                  Uploads go directly to Cloudinary using an unsigned preset.
                </p>

                {uploadingImage && (
                  <p className="mt-3 flex items-center gap-2 text-xs text-light-muted">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Uploading image...
                  </p>
                )}

                {imageError && (
                  <p
                    role="alert"
                    className="mt-3 rounded-lg border border-brand-accent/40 bg-brand-accent/20 px-4 py-3 text-xs text-light-text"
                  >
                    {imageError}
                  </p>
                )}

                {imageUrl && (
                  <div className="relative mt-4 aspect-video overflow-hidden rounded-xl border border-brand-accent">
                    <Image
                      src={imageUrl}
                      alt="Project cover preview"
                      fill
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setImageUrl("");
                        setImageError("");
                      }}
                      className="absolute top-2 right-2 rounded-full border border-light-text/10 bg-light-bg px-3 py-1.5 text-xs font-semibold text-light-text transition-colors duration-300 hover:border-brand-accent hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              {success && (
                <p
                  role="status"
                  className="rounded-lg border border-brand-accent/40 bg-brand-accent/20 px-4 py-3 text-sm text-light-text"
                >
                  {success}
                </p>
              )}
              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-brand-accent/40 bg-brand-accent/20 px-4 py-3 text-sm text-light-text"
                >
                  {error}
                </p>
              )}

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="submit"
                  disabled={submitting || uploadingImage}
                  className="inline-flex flex-1 items-center justify-center gap-3 rounded-full border border-brand-accent bg-brand-accent px-8 py-4 text-sm font-semibold tracking-wide text-light-text transition-colors duration-300 hover:border-brand-accent hover:bg-brand-accent hover:shadow-[0_0_35px_color-mix(in_srgb,var(--color-brand-accent)_45%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent disabled:cursor-not-allowed disabled:opacity-60"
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
                    className="inline-flex items-center justify-center rounded-full border border-light-text/10 px-7 py-4 text-sm font-semibold tracking-wide text-light-muted transition-colors duration-300 hover:border-brand-accent hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </section>

          {/* Existing projects */}
          <section className="rounded-2xl border border-light-text/10 bg-light-surface p-6 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold tracking-tight text-light-text">
                Projects
              </h2>
              <span className="rounded-full border border-brand-accent/70 bg-brand-accent/15 px-3 py-1 text-xs font-semibold text-light-muted">
                {projects.length}
              </span>
            </div>

            {fetchError && (
              <p
                role="alert"
                className="mt-6 rounded-lg border border-brand-accent/40 bg-brand-accent/20 px-4 py-3 text-sm text-light-text"
              >
                {fetchError}
              </p>
            )}

            {!fetchError && projects.length === 0 && (
              <p className="mt-8 rounded-xl border border-dashed border-light-text/10 px-4 py-10 text-center text-sm text-light-muted/70">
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
                        ? "border-brand-accent bg-brand-accent/10"
                        : "border-light-text/10 bg-light-bg"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="truncate font-medium text-light-text">
                          {project.title}
                        </p>
                        {project.techStack.length > 0 && (
                          <p className="mt-1 truncate text-xs text-light-muted/70">
                            {project.techStack.join(" · ")}
                          </p>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(project)}
                          title="Edit"
                          aria-label={`Edit ${project.title}`}
                          className="rounded-lg border border-light-text/10 p-2 text-light-muted/70 transition-colors duration-300 hover:border-brand-accent hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(project.id)}
                          title="Delete"
                          aria-label={`Delete ${project.title}`}
                          className="rounded-lg border border-light-text/10 p-2 text-light-muted/70 transition-colors duration-300 hover:border-brand-accent hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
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

        {/* Site settings */}
        <section className="mt-8 rounded-2xl border border-light-text/10 bg-light-surface p-6 shadow-2xl sm:p-8">
          <div className="mb-6 flex items-center gap-4">
            <span className="h-px w-10 bg-brand-accent" />
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-light-text">
                Site Settings
              </h2>
              <p className="mt-1 text-sm text-light-muted">
                Control the site metadata, social links and section text. Changes
                appear on the live site automatically.
              </p>
            </div>
          </div>

          {settingsLoading ? (
            <div
              aria-live="polite"
              className="flex items-center gap-3 rounded-xl border border-light-text/10 bg-light-bg px-4 py-6 text-sm text-light-muted"
            >
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading site settings...
            </div>
          ) : (
            <form
              onSubmit={handleSaveSettings}
              className="grid gap-5 md:grid-cols-2"
            >
              <div className="md:col-span-2">
                <label
                  htmlFor="site-title"
                  className="mb-2 block text-sm font-medium text-light-muted"
                >
                  Site Title
                </label>
                <input
                  id="site-title"
                  type="text"
                  required
                  value={siteTitle}
                  onChange={(event) => setSiteTitle(event.target.value)}
                  placeholder="Yasin Hosaam | Portfolio"
                  className="w-full rounded-xl border border-light-text/10 bg-light-surface px-4 py-3 text-light-text placeholder:text-light-muted/70 focus:border-brand-accent focus:ring-1 focus:ring-brand-accent/40 focus:outline-none"
                />
                <p className="mt-2 text-xs text-light-muted/70">
                  Shown as the browser tab title and used for SEO.
                </p>
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="site-description"
                  className="mb-2 block text-sm font-medium text-light-muted"
                >
                  Site Description
                </label>
                <textarea
                  id="site-description"
                  rows={2}
                  required
                  value={siteDescription}
                  onChange={(event) => setSiteDescription(event.target.value)}
                  placeholder="A short description for search engines"
                  className="w-full resize-y rounded-xl border border-light-text/10 bg-light-surface px-4 py-3 text-light-text placeholder:text-light-muted/70 focus:border-brand-accent focus:ring-1 focus:ring-brand-accent/40 focus:outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="favicon-url"
                  className="mb-2 block text-sm font-medium text-light-muted"
                >
                  Favicon URL
                </label>
                <input
                  id="favicon-url"
                  type="url"
                  value={faviconUrl}
                  onChange={(event) => setFaviconUrl(event.target.value)}
                  placeholder="https://example.com/favicon.png"
                  className="w-full rounded-xl border border-light-text/10 bg-light-surface px-4 py-3 text-light-text placeholder:text-light-muted/70 focus:border-brand-accent focus:ring-1 focus:ring-brand-accent/40 focus:outline-none"
                />
                <p className="mt-2 text-xs text-light-muted/70">
                  Leave blank to use the default /favicon.ico.
                </p>
              </div>

              <div>
                <label
                  htmlFor="github-url"
                  className="mb-2 block text-sm font-medium text-light-muted"
                >
                  GitHub URL
                </label>
                <input
                  id="github-url"
                  type="url"
                  value={githubUrl}
                  onChange={(event) => setGithubUrl(event.target.value)}
                  placeholder="https://github.com/username"
                  className="w-full rounded-xl border border-light-text/10 bg-light-surface px-4 py-3 text-light-text placeholder:text-light-muted/70 focus:border-brand-accent focus:ring-1 focus:ring-brand-accent/40 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="linkedin-url"
                  className="mb-2 block text-sm font-medium text-light-muted"
                >
                  LinkedIn URL
                </label>
                <input
                  id="linkedin-url"
                  type="url"
                  value={linkedinUrl}
                  onChange={(event) => setLinkedinUrl(event.target.value)}
                  placeholder="https://linkedin.com/in/username"
                  className="w-full rounded-xl border border-light-text/10 bg-light-surface px-4 py-3 text-light-text placeholder:text-light-muted/70 focus:border-brand-accent focus:ring-1 focus:ring-brand-accent/40 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="hero-name"
                  className="mb-2 block text-sm font-medium text-light-muted"
                >
                  Hero Name
                </label>
                <input
                  id="hero-name"
                  type="text"
                  required
                  value={heroName}
                  onChange={(event) => setHeroName(event.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-xl border border-light-text/10 bg-light-surface px-4 py-3 text-light-text placeholder:text-light-muted/70 focus:border-brand-accent focus:ring-1 focus:ring-brand-accent/40 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="hero-tagline"
                  className="mb-2 block text-sm font-medium text-light-muted"
                >
                  Hero Tagline
                </label>
                <input
                  id="hero-tagline"
                  type="text"
                  required
                  value={heroTagline}
                  onChange={(event) => setHeroTagline(event.target.value)}
                  placeholder="A short line about what you build"
                  className="w-full rounded-xl border border-light-text/10 bg-light-surface px-4 py-3 text-light-text placeholder:text-light-muted/70 focus:border-brand-accent focus:ring-1 focus:ring-brand-accent/40 focus:outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="about-bio"
                  className="mb-2 block text-sm font-medium text-light-muted"
                >
                  About Bio
                </label>
                <textarea
                  id="about-bio"
                  rows={6}
                  required
                  value={aboutBio}
                  onChange={(event) => setAboutBio(event.target.value)}
                  placeholder="Tell visitors about yourself"
                  className="w-full resize-y rounded-xl border border-light-text/10 bg-light-surface px-4 py-3 text-light-text placeholder:text-light-muted/70 focus:border-brand-accent focus:ring-1 focus:ring-brand-accent/40 focus:outline-none"
                />
                <p className="mt-2 text-xs text-light-muted/70">
                  Blank lines create paragraph breaks on the About section.
                </p>
              </div>

              {settingsSuccess && (
                <p
                  role="status"
                  className="rounded-lg border border-brand-accent/40 bg-brand-accent/20 px-4 py-3 text-sm text-light-text md:col-span-2"
                >
                  {settingsSuccess}
                </p>
              )}
              {settingsError && (
                <p
                  role="alert"
                  className="rounded-lg border border-brand-accent/40 bg-brand-accent/20 px-4 py-3 text-sm text-light-text md:col-span-2"
                >
                  {settingsError}
                </p>
              )}

              <div className="md:col-span-2">
                <button
                  type="submit"
                  disabled={settingsSaving}
                  className="inline-flex items-center justify-center gap-3 rounded-full border border-brand-accent bg-brand-accent px-8 py-4 text-sm font-semibold tracking-wide text-light-text transition-colors duration-300 hover:border-brand-accent hover:bg-brand-accent hover:shadow-[0_0_35px_color-mix(in_srgb,var(--color-brand-accent)_45%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {settingsSaving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save Settings"
                  )}
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}
