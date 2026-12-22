"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.SyntheticEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    const supabase = createClient();

    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setError("Wrong email or password.");
        setLoading(false);
        return;
      }
      router.push("/account");
      router.refresh();
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      setLoading(false);
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    if (data.session) {
      router.push("/account");
      router.refresh();
    } else {
      setMessage("Account created. Check your email to confirm it, then sign in.");
      setLoading(false);
    }
  }

  const input =
    "w-full rounded-lg border-2 border-brand-navy/20 px-4 py-3 focus:border-brand-blue focus:outline-none";

  return (
    <div className="flex min-h-screen flex-col bg-brand-blue">
      <nav className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5 text-white">
        <Link href="/" className="text-xl font-black uppercase tracking-tight">
          Reality
        </Link>
        <Link href="/" className="text-sm font-semibold hover:underline">
          Back to shop
        </Link>
      </nav>

      <main className="mt-6 flex-1 rounded-t-[3rem] bg-white px-6 pb-20 pt-14">
        <form onSubmit={handleSubmit} className="mx-auto max-w-sm">
          <h1 className="text-3xl font-black uppercase text-brand-navy">
            {mode === "signin" ? "Welcome back" : "Create account"}
          </h1>

          <div className="mt-6 space-y-4">
            {mode === "signup" && (
              <input
                type="text"
                placeholder="Full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className={input}
              />
            )}
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className={input}
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className={input}
            />

            {error && <p className="text-sm font-semibold text-brand-red">{error}</p>}
            {message && <p className="text-sm font-semibold text-brand-blue">{message}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-brand-red px-6 py-3 font-bold uppercase text-white disabled:opacity-50"
            >
              {loading ? "Please wait..." : mode === "signin" ? "Sign in" : "Sign up"}
            </button>
          </div>

          <p className="mt-6 text-center text-sm text-brand-navy">
            {mode === "signin" ? "New here? " : "Already have an account? "}
            <button
              type="button"
              onClick={() => {
                setMode(mode === "signin" ? "signup" : "signin");
                setError("");
                setMessage("");
              }}
              className="font-bold text-brand-blue underline"
            >
              {mode === "signin" ? "Create an account" : "Sign in"}
            </button>
          </p>
        </form>
      </main>
    </div>
  );
}