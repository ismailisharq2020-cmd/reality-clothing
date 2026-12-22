import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AddToCart from "@/components/AddToCart";
import CartLink from "@/components/CartLink";
import AccountLink from "@/components/AccountLink";

const CURRENCY = "";

type Variant = { id: string; size: string; color: string | null; stock: number };

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: product } = await supabase
    .from("products")
    .select(
      "id, name, slug, description, price, category, image_url, product_variants(id, size, color, stock)"
    )
    .eq("slug", slug)
    .eq("is_active", true)
    .single();

  if (!product) notFound();

  const variants: Variant[] = product.product_variants ?? [];

  return (
    <div className="flex min-h-screen flex-col bg-brand-blue">
      <nav className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5 text-sm font-semibold text-white">
        <Link href="/" className="text-xl font-black uppercase tracking-tight">
          Reality
        </Link>
        <div className="flex items-center gap-4">
          <AccountLink />
          <CartLink />
        </div>
      </nav>

      <main className="mt-6 flex-1 rounded-t-[3rem] bg-white px-6 pb-20 pt-10">
        <div className="mx-auto max-w-6xl">
          <Link href="/" className="text-sm font-semibold text-brand-blue hover:underline">
            ← Back to shop
          </Link>

          <div className="mt-6 grid gap-10 md:grid-cols-2">
            <div className="flex min-h-[420px] items-center justify-center overflow-hidden rounded-xl bg-brand-ice">
              {product.image_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="h-full w-full object-contain"
                />
              )}
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-brand-blue">
                {product.category}
              </p>
              <h1 className="mt-2 text-4xl font-black uppercase text-brand-navy">
                {product.name}
              </h1>
              <p className="mt-4 inline-block bg-brand-red px-4 py-1 text-2xl font-bold text-white">
                {CURRENCY}
                {Number(product.price).toFixed(2)}
              </p>
              <p className="mt-6 text-brand-navy/80">{product.description}</p>
              <p className="mt-2 text-sm font-semibold text-brand-red">
                Buy 2 or more and get a discount
              </p>

              <div className="mt-8">
                <AddToCart
                  product={{
                    slug: product.slug,
                    name: product.name,
                    price: Number(product.price),
                    image: product.image_url,
                  }}
                  variants={variants}
                />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}