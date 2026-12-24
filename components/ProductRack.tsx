"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import AddToCart from "@/components/AddToCart";

export type RackVariant = {
  id: string;
  size: string;
  color: string | null;
  stock: number;
};

export type RackProduct = {
  id: string;
  name: string;
  slug: string;
  price: number;
  category: string | null;
  description: string | null;
  image_url: string | null;
  product_variants: RackVariant[];
};

// Your flyer shows prices with no currency symbol. Add one here if you want, e.g. "GH₵ "
const CURRENCY = "";

// Your photos show the front and back together. These settings crop each
// photo to the front. zoom = how much to enlarge, x and y = where the crop
// starts (0 to 1). Products not listed here show the whole photo.
const CROPS: Record<string, { zoom: number; x: number; y: number }> = {
  "polo-jersey": { zoom: 1.97, x: 0, y: 0.13 },
  "skate-tee-white": { zoom: 1, x: 0, y: 0.02 },
  "skate-tee-black": { zoom: 1, x: 0, y: 0.01 },
  "layered-tee-white": { zoom: 1.4, x: 0.143, y: 0 },
  "layered-tee-black": { zoom: 1.4, x: 0.143, y: 0 },
  "worldwide-tee": { zoom: 1, x: 0, y: 0.03 },
  "ransom-tee": { zoom: 1, x: 0, y: 0.03 },
  "sack-tee": { zoom: 1, x: 0, y: 0.03 },
};

function Garment({ slug, src, alt }: { slug: string; src: string; alt: string }) {
  const crop = CROPS[slug];
  return (
    <div
      className="relative w-full overflow-hidden bg-white"
      style={{ aspectRatio: "1.15 / 1" }}
    >
      {crop ? (
        <img
          src={src}
          alt={alt}
          draggable={false}
          className="absolute left-0 top-0 max-w-none select-none"
          style={{
            width: `${crop.zoom * 100}%`,
            transform: `translate(-${crop.x * 100}%, -${crop.y * 100}%)`,
          }}
        />
      ) : (
        <img src={src} alt={alt} className="h-full w-full object-contain" />
      )}
    </div>
  );
}

function Hanger({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 60"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M60 32V22a7 7 0 1 1 7-7" />
      <path d="M60 32 6 54h108Z" />
    </svg>
  );
}

export default function ProductRack({ products }: { products: RackProduct[] }) {
  const railRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<RackProduct | null>(null);
  const [showFull, setShowFull] = useState(false);

  // Close with Escape and stop the page scrolling behind the quick view
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
    };
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  function openProduct(p: RackProduct) {
    setShowFull(false);
    setOpen(p);
  }

  function scrollRail(direction: 1 | -1) {
    railRef.current?.scrollBy({ left: direction * 520, behavior: "smooth" });
  }

  if (products.length === 0) {
    return (
      <p className="py-20 text-center text-brand-navy/70">No products yet.</p>
    );
  }

  return (
    <>
      <div className="relative">
        <div
          ref={railRef}
          className="no-scrollbar snap-x snap-mandatory overflow-x-auto pb-10 pt-6"
        >
          <div className="relative flex min-w-max px-6">
            {/* the rail */}
            <div className="absolute left-0 right-0 top-[5px] h-[3px] rounded-full bg-brand-navy/70" />

            {products.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => openProduct(p)}
                className="group relative w-60 shrink-0 snap-center px-3 text-left focus:outline-none"
              >
                <div className="hang flex flex-col items-center">
                  {/* clip and string */}
                  <span className="h-3 w-3 rounded-full border-2 border-brand-navy bg-white" />
                  <span className="h-5 w-px bg-brand-navy/50" />

                  <div className="relative w-full overflow-hidden rounded-md bg-white shadow-[0_10px_30px_-12px_rgba(4,18,46,0.45)] ring-1 ring-brand-navy/10 transition group-hover:shadow-[0_16px_36px_-12px_rgba(4,18,46,0.6)] group-focus-visible:ring-2 group-focus-visible:ring-brand-blue">
                    {p.image_url && (
                      <Garment slug={p.slug} src={p.image_url} alt={p.name} />
                    )}
                    {/* price tag */}
                    <span className="absolute left-0 top-3 flex items-center gap-2 bg-brand-red py-1 pl-2 pr-3 text-sm font-bold text-white">
                      <span className="h-1.5 w-1.5 rounded-full bg-white/80" />
                      {CURRENCY}
                      {p.price.toFixed(2)}
                    </span>
                  </div>
                </div>

                <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-brand-blue">
                  {p.category}
                </p>
                <p className="font-bold text-brand-navy">{p.name}</p>
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => scrollRail(-1)}
          aria-label="Scroll left"
          className="absolute left-4 top-28 hidden h-11 w-11 place-items-center rounded-full border-2 border-brand-blue bg-white text-xl font-bold text-brand-blue shadow md:grid"
        >
          ←
        </button>
        <button
          type="button"
          onClick={() => scrollRail(1)}
          aria-label="Scroll right"
          className="absolute right-4 top-28 hidden h-11 w-11 place-items-center rounded-full border-2 border-brand-blue bg-white text-xl font-bold text-brand-blue shadow md:grid"
        >
          →
        </button>
      </div>

      {/* quick view */}
      {open && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={open.name}
        >
          <div
            className="fade-in fixed inset-0 bg-white/90 backdrop-blur-sm"
            onClick={() => setOpen(null)}
          />

          <button
            type="button"
            onClick={() => setOpen(null)}
            aria-label="Close"
            className="fixed right-5 top-5 z-10 grid h-11 w-11 place-items-center rounded-full bg-brand-navy text-2xl leading-none text-white"
          >
            ×
          </button>

          <div className="relative grid min-h-full place-items-center p-6">
            <div className="lift-in grid w-full max-w-4xl items-center gap-10 md:grid-cols-2">
              <div className="flex flex-col items-center">
                <Hanger className="h-12 w-28 text-brand-navy" />
                <div className="-mt-1 w-full max-w-md overflow-hidden rounded-lg bg-white shadow-xl ring-1 ring-brand-navy/10">
                  {open.image_url &&
                    (showFull || !CROPS[open.slug] ? (
                      <img
                        src={open.image_url}
                        alt={open.name}
                        className="max-h-[65vh] w-full bg-white object-contain"
                      />
                    ) : (
                      <Garment
                        slug={open.slug}
                        src={open.image_url}
                        alt={open.name}
                      />
                    ))}
                </div>
                {CROPS[open.slug] && (
                  <button
                    type="button"
                    onClick={() => setShowFull((v) => !v)}
                    className="mt-4 text-sm font-semibold text-brand-blue underline"
                  >
                    {showFull ? "Show front only" : "See front and back"}
                  </button>
                )}
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-brand-blue">
                  {open.category}
                </p>
                <h2 className="mt-1 text-3xl font-black uppercase text-brand-navy">
                  {open.name}
                </h2>
                <p className="mt-3 inline-block bg-brand-red px-3 py-1 text-xl font-bold text-white">
                  {CURRENCY}
                  {open.price.toFixed(2)}
                </p>
                {open.description && (
                  <p className="mt-4 text-brand-navy/80">{open.description}</p>
                )}
                <p className="mt-2 text-sm font-semibold text-brand-red">
                  Buy 2 or more and get a discount
                </p>

                <div className="mt-6">
                  <AddToCart
                    key={open.id}
                    product={{
                      slug: open.slug,
                      name: open.name,
                      price: open.price,
                      image: open.image_url,
                    }}
                    variants={open.product_variants}
                  />
                </div>

                <Link
                  href={`/product/${open.slug}`}
                  className="mt-5 inline-block text-sm font-semibold text-brand-navy underline"
                >
                  View product page
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}