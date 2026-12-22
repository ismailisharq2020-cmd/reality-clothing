"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AdminHeader() {
  const router = useRouter();

  async function signOut() {
    await createClient().auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <header className="bg-brand-blue text-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/admin" className="text-xl font-black uppercase tracking-tight">
          Reality <span className="text-sm font-semibold opacity-80">Admin</span>
        </Link>
        <nav className="flex items-center gap-6 text-sm font-semibold">
          <Link href="/admin" className="hover:underline">Products</Link>
          <Link href="/admin/orders" className="hover:underline">Orders</Link>
          <Link href="/" className="hover:underline">View site</Link>
          <button onClick={signOut} className="rounded-full bg-white px-4 py-1.5 text-brand-blue">
            Sign out
          </button>
        </nav>
      </div>
    </header>
  );
}