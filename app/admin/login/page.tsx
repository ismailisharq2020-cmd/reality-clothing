"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const MAX_ATTEMPTS = 3;

const inputClass =
  "w-full rounded-lg border-2 border-brand-navy/20 px-4 py-3 focus:border-brand-blue focus:outline-none";

export default function AdminLogin() {
  const router = useRouter();
  const [step, setStep] = useState<"password" | "code">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendCode(addr: string) {
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email: addr,
      options: { shouldCreateUser: false },
    });
    return error;
  }

  async function requireCode(addr: string) {
    const err = await sendCode(addr);
    if (err) {
      setError("Too many attempts, and the code could not be sent: " + err.message);
      setLoading(false);
      return;
    }
    setPassword("");
    setCode("");
    setStep("code");
    setInfo(`Too many attempts. We sent a code to ${addr}. Enter it below.`);
    setLoading(false);
  }

  async function finishLogin() {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setError("Could not sign in. Try again.");
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("is_admin")
      .eq("id", user.id)
      .single();

    if (!profile?.is_admin) {
      await supabase.auth.signOut();
      setError("This account is not an admin.");
      return;
    }

    // Logged in successfully: clear the failed-attempt counter
    await supabase.rpc("login_attempts_reset", { p_email: user.email ?? email });

    router.push("/admin");
    router.refresh();
  }

  async function handlePassword(e: React.SyntheticEvent) {
    e.preventDefault();
    setError("");
    setInfo("");

    const addr = email.trim().toLowerCase();
    if (!addr || !password) {
      setError("Enter your email and password.");
      return;
    }

    setLoading(true);
    const supabase = createClient();

    // How many wrong attempts so far?
    const { data: attempts, error: countError } = await supabase.rpc(
      "login_attempts",
      { p_email: addr }
    );
    if (countError) {
      setError("Login is unavailable right now. Try again shortly.");
      setLoading(false);
      return;
    }

    // Already locked: skip the password and send a code
    if (Number(attempts) >= MAX_ATTEMPTS) {
      await requireCode(addr);
      return;
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: addr,
      password,
    });

    if (signInError) {
      const { data: total } = await supabase.rpc("login_attempt_failed", {
        p_email: addr,
      });
      if (Number(total) >= MAX_ATTEMPTS) {
        await requireCode(addr);
        return;
      }
      const left = MAX_ATTEMPTS - Number(total);
      setError(
        `Wrong email or password. ${left} attempt${left === 1 ? "" : "s"} left before a code is required.`
      );
      setLoading(false);
      return;
    }

    await finishLogin();
    setLoading(false);
  }

  async function handleCode(e: React.SyntheticEvent) {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);

    const supabase = createClient();
    const { error: verifyError } = await supabase.auth.verifyOtp({
      email: email.trim().toLowerCase(),
      token: code.trim(),
      type: "email",
    });

    if (verifyError) {
      setError("That code is wrong or has expired.");
      setLoading(false);
      return;
    }

    await finishLogin();
    setLoading(false);
  }

  async function resend() {
    setError("");
    setInfo("");
    setLoading(true);
    const err = await sendCode(email.trim().toLowerCase());
    if (err) setError(err.message);
    else setInfo("A new code was sent.");
    setLoading(false);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-blue px-6">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8">
        <h1 className="text-2xl font-black uppercase text-brand-navy">Admin login</h1>

        {step === "password" ? (
          <form onSubmit={handlePassword} className="mt-6 space-y-4">
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
            />
            {info && <p className="text-sm font-semibold text-brand-blue">{info}</p>}
            {error && <p className="text-sm font-semibold text-brand-red">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-brand-red px-6 py-3 font-bold uppercase text-white disabled:opacity-50"
            >
              {loading ? "Please wait..." : "Sign in"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleCode} className="mt-6 space-y-4">
            {info && <p className="text-sm font-semibold text-brand-blue">{info}</p>}
            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="Code from your email"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\s/g, ""))}
              maxLength={10}
              className={`${inputClass} text-center text-xl tracking-widest`}
            />
            {error && <p className="text-sm font-semibold text-brand-red">{error}</p>}
            <button
              type="submit"
              disabled={loading || code.length < 6}
              className="w-full rounded-full bg-brand-red px-6 py-3 font-bold uppercase text-white disabled:opacity-50"
            >
              {loading ? "Checking..." : "Verify code"}
            </button>
            <div className="flex justify-between text-sm">
              <button
                type="button"
                onClick={resend}
                disabled={loading}
                className="font-semibold text-brand-blue underline disabled:opacity-50"
              >
                Send a new code
              </button>
              <button
                type="button"
                onClick={() => {
                  setStep("password");
                  setError("");
                  setInfo("");
                }}
                className="font-semibold text-brand-navy/70 underline"
              >
                Back
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}