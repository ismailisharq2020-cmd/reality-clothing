"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart";

const CURRENCY = "";

export default function CartPage() {
  const { items, total, changeQuantity, removeItem } = useCart();

  return (
    <div className="min-h-screen bg-brand-blue">
      <nav className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5 text-white">
        <Link href="/" className="text-xl font-black uppercase tracking-tight">
          Reality
        </Link>
        <Link href="/" className="text-sm font-semibold hover:underline">
          Continue shopping
        </Link>
      </nav>

      <main className="mt-6 rounded-t-[3rem] bg-white px-6 pb-20 pt-10">
        <div className="mx-auto max-w-3xl">
          <h1 className="mb-8 text-3xl font-black uppercase text-brand-navy">
            Your cart
          </h1>

          {items.length === 0 ? (
            <p className="text-brand-navy">
              Your cart is empty.{" "}
              <Link href="/" className="font-semibold text-brand-blue underline">
                Go shopping
              </Link>
            </p>
          ) : (
            <>
              <ul className="divide-y divide-brand-navy/10">
                {items.map((item) => (
                  <li key={item.variantId} className="flex gap-4 py-5">
                    <div className="h-28 w-24 shrink-0 overflow-hidden rounded-lg bg-brand-ice">
                      {item.image && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-contain"
                        />
                      )}
                    </div>
                    <div className="flex flex-1 flex-col justify-between">
                      <div>
                        <Link
                          href={`/product/${item.slug}`}
                          className="font-bold text-brand-navy hover:underline"
                        >
                          {item.name}
                        </Link>
                        <p className="text-sm text-brand-navy/70">Size: {item.size}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => changeQuantity(item.variantId, -1)}
                          className="h-8 w-8 rounded-full border-2 border-brand-navy/20 font-bold"
                        >
                          −
                        </button>
                        <span className="w-6 text-center font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => changeQuantity(item.variantId, 1)}
                          className="h-8 w-8 rounded-full border-2 border-brand-navy/20 font-bold"
                        >
                          +
                        </button>
                        <button
                          onClick={() => removeItem(item.variantId)}
                          className="ml-4 text-sm text-brand-red underline"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                    <p className="font-bold text-brand-red">
                      {CURRENCY}
                      {(item.price * item.quantity).toFixed(2)}
                    </p>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex items-center justify-between border-t-2 border-brand-navy pt-6">
                <span className="text-xl font-black uppercase text-brand-navy">
                  Total
                </span>
                <span className="text-2xl font-black text-brand-red">
                  {CURRENCY}
                  {total.toFixed(2)}
                </span>
              </div>

              <button
                disabled
                className="mt-6 w-full cursor-not-allowed rounded-full bg-brand-blue/50 px-8 py-4 text-lg font-bold uppercase text-white"
              >
                Checkout (coming next)
              </button>
            </>
          )}
        </div>
      </main>
    </div>
  );
}