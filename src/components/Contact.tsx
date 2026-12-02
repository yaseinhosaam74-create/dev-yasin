"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import TextFlip from "@/components/TextFlip";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import { getSocialIcon } from "@/lib/constants";
import { db } from "@/lib/firebase";

type SocialLink = {
  id: string;
  platform: string;
  url: string;
  isVisible: boolean;
};

const asString = (value: unknown): string =>
  typeof value === "string" ? value : "";

function readSocialLinks(value: unknown): SocialLink[] {
  if (!Array.isArray(value)) return [];

  return value
    .filter(
      (item): item is Record<string, unknown> =>
        typeof item === "object" && item !== null,
    )
    .map((item, index) => {
      const platform = asString(item.platform).trim();
      return {
        id:
          asString(item.id) ||
          `${index}-${platform.toLowerCase().replace(/\s+/g, "-")}`,
        platform,
        url: asString(item.url).trim(),
        isVisible: item.isVisible === true,
      };
    })
    .filter(
      (link) => link.isVisible && link.platform !== "" && link.url !== "",
    );
}

const fieldClass =
  "w-full border-b border-light-text/10 bg-transparent py-4 text-light-text placeholder:text-light-muted/70 outline-none transition-colors duration-300 focus:border-brand-accent";

export default function Contact() {
  const rootRef = useRef<HTMLElement>(null);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const unsubscribe = onSnapshot(
      doc(db, "settings", "socials"),
      (snapshot) => {
        setSocialLinks(readSocialLinks(snapshot.data()?.links));
      },
      (error) => {
        console.error("Error listening to social links: ", error);
      },
    );

    return () => unsubscribe();
  }, []);

  useScrollReveal(rootRef, {
    selector: ".contact-reveal",
    y: 48,
    duration: 0.9,
    start: "top 88%",
  });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setSuccessMessage("");
    setErrorMessage("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });

      const result = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!response.ok) {
        throw new Error(
          result?.error || "Could not send your message. Please try again.",
        );
      }

      setName("");
      setEmail("");
      setMessage("");
      setSuccessMessage("Message sent successfully! I'll be in touch soon.");
    } catch (error) {
      console.error("Error sending contact message: ", error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not send your message. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      ref={rootRef}
      className="scroll-mt-20 border-t border-light-text/10 bg-light-bg px-6 py-32"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-16 md:grid-cols-2 md:gap-24">
        <div className="contact-reveal">
          <div className="mb-8 flex items-center gap-4">
            <span className="h-px w-14 bg-brand-accent" />
            <span className="text-xs font-semibold tracking-[0.4em] text-brand-accent uppercase">
              Let&apos;s talk
            </span>
          </div>

          <h2 className="font-syne text-5xl font-bold leading-none tracking-[-0.03em] text-light-text uppercase sm:text-6xl md:text-7xl">
            <span className="block">
              <TextFlip text="Get In" />
            </span>
            <span className="block">
              <TextFlip text="Touch" />
            </span>
          </h2>

          <p className="mt-8 max-w-md text-base leading-relaxed text-light-muted sm:text-lg">
            I&apos;m currently looking for new opportunities and exciting
            collaborations. Have a project in mind or just want to say hello?
            Drop me a message and I&apos;ll get back to you soon.
          </p>

          {socialLinks.length > 0 && (
            <div className="mt-12 flex flex-wrap gap-3">
              {socialLinks.map(({ id, platform, url }) => {
                const icon = getSocialIcon(platform);
                const isExternal = /^https?:\/\//i.test(url);

                return (
                  <a
                    key={id}
                    href={url}
                    aria-label={platform}
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? "noopener noreferrer" : undefined}
                    className="flex h-12 w-12 items-center justify-center rounded-full border border-light-text/10 bg-light-surface text-light-text shadow-sm transition-colors duration-300 hover:border-brand-accent hover:bg-brand-accent hover:text-light-surface"
                  >
                    <span aria-hidden="true" className="flex items-center text-lg">
                      {icon}
                    </span>
                  </a>
                );
              })}
            </div>
          )}
        </div>

        <form
          suppressHydrationWarning
          onSubmit={handleSubmit}
          className="contact-reveal"
        >
          <div className="flex flex-col gap-8">
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-xs font-semibold tracking-[0.3em] text-light-muted uppercase"
              >
                Name
              </label>
              <input
                suppressHydrationWarning
                id="name"
                name="name"
                type="text"
                required
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setSuccessMessage("");
                  setErrorMessage("");
                }}
                placeholder="Your name"
                disabled={isSubmitting}
                className={`${fieldClass} disabled:cursor-not-allowed disabled:opacity-60`}
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-xs font-semibold tracking-[0.3em] text-light-muted uppercase"
              >
                Email
              </label>
              <input
                suppressHydrationWarning
                id="email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setSuccessMessage("");
                  setErrorMessage("");
                }}
                placeholder="you@example.com"
                disabled={isSubmitting}
                className={`${fieldClass} disabled:cursor-not-allowed disabled:opacity-60`}
              />
            </div>

            <div>
              <label
                htmlFor="message"
                className="mb-2 block text-xs font-semibold tracking-[0.3em] text-light-muted uppercase"
              >
                Message
              </label>
              <textarea
                suppressHydrationWarning
                id="message"
                name="message"
                rows={4}
                required
                value={message}
                onChange={(event) => {
                  setMessage(event.target.value);
                  setSuccessMessage("");
                  setErrorMessage("");
                }}
                placeholder="Tell me about your project..."
                disabled={isSubmitting}
                className={`${fieldClass} resize-y disabled:cursor-not-allowed disabled:opacity-60`}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="group mt-10 inline-flex items-center gap-3 border border-light-text px-8 py-4 text-sm font-medium tracking-[0.18em] text-light-text uppercase transition-all hover:border-brand-accent hover:bg-brand-accent hover:text-light-surface focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                Send Message
                <Send className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </>
            )}
          </button>

          <div aria-live="polite" className="mt-6 min-h-5">
            {successMessage && (
              <p
                role="status"
                className="flex items-center gap-2 text-sm font-medium text-brand-accent"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {successMessage}
              </p>
            )}
            {errorMessage && (
              <p
                role="alert"
                className="flex items-center gap-2 text-sm font-medium text-[#FF4D4D]"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                {errorMessage}
              </p>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}
