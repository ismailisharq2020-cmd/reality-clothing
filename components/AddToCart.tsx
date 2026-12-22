"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/lib/cart";

type Variant = { id: string; size: string; color: string | null; stock: number };

type Props = {
  product: { slug: string; name: string; price: number; image: string | null };
  variants: Variant[];
};

const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "One Size"];

export default function AddToCart({ product, variants }: Props) {
  const { addItem } = useCart();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [added, setAdded] = useState(false);

  const sorted = [...variants].sort(
    (a, b) => SIZE_ORDER.indexOf(a.size) - SIZE_ORDER.indexOf(b.size)
  );
  const chosen = sorted.find((v) => v.id === selectedId);

  function handleAdd() {
    if (!chosen) return;
    addItem({
      variantId: chosen.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: product.image,
      size: chosen.size,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  }

  return (
    <div>
      <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-brand-navy">
        Select size
      </p>
      <div className="flex flex-wrap gap-3">
        {sorted.map((v) => {
          const soldOut = v.stock <= 0;
          const active = v.id === selectedId;
          return (
            <button
              key={v.id}
              type="button"
              disabled={soldOut}
              onClick={() => setSelectedId(v.id)}
              className={`min-w-14 rounded-lg border-2 px-4 py-2 font-bold transition ${
                active
                  ? "border-brand-blue bg-brand-blue text-white"
                  : "border-brand-navy/20 text-brand-navy hover:border-brand-blue"
              } ${soldOut ? "cursor-not-allowed line-through opacity-40" : ""}`}
            >
              {v.size}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={handleAdd}
        disabled={!chosen}
        className="mt-8 w-full rounded-full bg-brand-red px-8 py-4 text-lg font-bold uppercase tracking-wide text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {chosen ? "Add to cart" : "Select a size"}
      </button>

      {added && (
        <p className="mt-4 font-semibold text-brand-blue">
          Added to cart ✓{" "}
          <Link href="/cart" className="underline">
            View cart
          </Link>
        </p>
      )}
    </div>
  );
}