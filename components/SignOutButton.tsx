"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SignOutButton() {
  const router = useRouter();

  async function signOut() {
    await createClient().auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <button
      onClick={signOut}
      className="rounded-full border-2 border-brand-navy/20 px-5 py-2 text-sm font-bold text-brand-navy hover:border-brand-red hover:text-brand-red"
    >
      Sign out
    </button>
  );
}