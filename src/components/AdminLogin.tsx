"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import { Loader2 } from "lucide-react";
import { auth } from "@/lib/firebase";

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.push("/admin/dashboard");
    } catch (error) {
      const code = (error as { code?: string })?.code;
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
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-black px-6 pt-20 pb-16">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-zinc-900/70 p-8 shadow-2xl sm:p-10">
        <div className="mb-6 flex items-center gap-4">
          <span className="h-px w-10 bg-[#FF0000]" />
          <span className="text-xs font-semibold tracking-[0.35em] text-[#FF0000] uppercase">
            Admin
          </span>
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-white">Login</h1>
        <p className="mt-3 text-sm text-white/50">
          Sign in to manage your portfolio content.
        </p>

        <form onSubmit={handleSubmit} className="mt-8">
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-white/70"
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
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-white placeholder:text-white/30 focus:border-[#FF0000] focus:ring-1 focus:ring-[#FF0000]/40 focus:outline-none"
            />
          </div>

          <div className="mt-5">
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-white/70"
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
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-white placeholder:text-white/30 focus:border-[#FF0000] focus:ring-1 focus:ring-[#FF0000]/40 focus:outline-none"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-[#FF0000]/40 bg-[#8B0000]/20 px-4 py-3 text-sm text-[#FF6B6B]"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-8 inline-flex w-full items-center justify-center gap-3 rounded-full border border-[#8B0000] bg-[#8B0000]/70 px-8 py-4 text-sm font-semibold tracking-wide text-white transition-colors duration-300 hover:border-[#FF0000] hover:bg-[#FF0000] hover:shadow-[0_0_35px_rgba(255,0,0,0.45)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF0000] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing in...
              </>
            ) : (
              "Login"
            )}
          </button>
        </form>
      </div>
    </main>
  );
}
