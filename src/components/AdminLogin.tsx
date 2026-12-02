"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import { Loader2 } from "lucide-react";
import { auth } from "@/lib/firebase";

const SAFE_INPUT_PATTERN = /^[a-zA-Z0-9@._-]+$/;
const RETRY_DELAY_MS = 3000;

// Allow-list check: anything outside these characters is rejected before it
// ever reaches Firebase Auth. React escapes rendered values as well.
function sanitizeInput(str: string) {
  const trimmed = str.trim();
  return SAFE_INPUT_PATTERN.test(trimmed) ? trimmed : "";
}

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [retryAt, setRetryAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (retryAt === null) return;

    const timer = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, [retryAt]);

  const secondsLeft =
    retryAt === null ? 0 : Math.max(0, Math.ceil((retryAt - now) / 1000));
  const isDisabled = loading || secondsLeft > 0;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (secondsLeft > 0) return;

    const safeEmail = sanitizeInput(email);
    if (!safeEmail) {
      setError("Enter a valid email address.");
      return;
    }
    if (!password) {
      setError("Enter your password.");
      return;
    }

    setLoading(true);

    try {
      await signInWithEmailAndPassword(auth, safeEmail, password);
      router.push("/yh-control");
    } catch (signInError) {
      const code = (signInError as { code?: string })?.code;
      let message = "Unable to sign in. Please try again.";

      if (
        code === "auth/invalid-email" ||
        code === "auth/user-not-found" ||
        code === "auth/wrong-password" ||
        code === "auth/invalid-credential"
      ) {
        message = "Invalid email or password.";
      } else if (code === "auth/too-many-requests") {
        message = "Too many attempts. Please try again later.";
      }

      setError(message);
      setNow(Date.now());
      setRetryAt(Date.now() + RETRY_DELAY_MS);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-light-bg px-6 pt-20 pb-16">
      <div className="w-full max-w-md rounded-2xl border border-light-text/10 bg-light-surface p-8 shadow-2xl transition-all duration-300 hover:border-[#FF4D4D] hover:shadow-md sm:p-10">
        <div className="mb-6 flex items-center gap-4">
          <span className="h-px w-10 bg-brand-accent" />
          <span className="text-xs font-semibold tracking-[0.35em] text-brand-accent uppercase">
            Admin
          </span>
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-light-text">Login</h1>
        <p className="mt-3 text-sm text-light-muted">
          Sign in to manage your portfolio content.
        </p>

        <form onSubmit={handleSubmit} className="mt-8">
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-light-muted"
            >
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="admin@example.com"
              className="w-full rounded-xl border border-light-text/10 bg-light-surface px-4 py-3 text-light-text placeholder:text-light-muted/70 focus:border-brand-accent focus:ring-1 focus:ring-brand-accent/40 focus:outline-none"
            />
          </div>

          <div className="mt-5">
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-light-muted"
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-light-text/10 bg-light-surface px-4 py-3 text-light-text placeholder:text-light-muted/70 focus:border-brand-accent focus:ring-1 focus:ring-brand-accent/40 focus:outline-none"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-brand-accent/40 bg-brand-accent/20 px-4 py-3 text-sm text-light-text"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isDisabled}
            className="mt-8 inline-flex w-full items-center justify-center gap-3 rounded-full border border-brand-accent bg-brand-accent px-8 py-4 text-sm font-semibold tracking-wide text-light-text transition-all duration-300 hover:scale-105 hover:border-brand-accent hover:bg-brand-accent hover:shadow-[0_0_35px_color-mix(in_srgb,var(--color-brand-accent)_45%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-accent disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing in...
              </>
            ) : secondsLeft > 0 ? (
              `Try again in ${secondsLeft}s`
            ) : (
              "Login"
            )}
          </button>
        </form>
      </div>
    </main>
  );
}
