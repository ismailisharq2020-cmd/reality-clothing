"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart";

export default function CartLink() {
  const { count } = useCart();
  return (
    <Link
      href="/cart"
      className="rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-brand-blue"
    >
      Cart ({count})
    </Link>
  );
}