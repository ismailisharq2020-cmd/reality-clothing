import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import CartLink from "@/components/CartLink";
import AccountLink from "@/components/AccountLink";

// Your flyer shows prices with no currency symbol. Add one here if you want, e.g. "GH₵ "
const CURRENCY = "";

export default async function Home() {
  const supabase = await createClient();

  const { data: products, error } = await supabase
    .from("products")
    .select("id, name, slug, price, image_url, category")
    .eq("is_active", true)
    .order("price", { ascending: false });

  if (error) {
    return <p className="p-8 text-white">Could not load products: {error.message}</p>;
  }

  return (
    <div className="min-h-screen bg-brand-blue">
      <nav className="mx-auto flex max-w-6xl items-center justify-end gap-6 px-6 pt-5 text-sm font-semibold text-white">
        <a href="#shop" className="hover:underline">Shop</a>
        <a href="#" className="hover:underline">About</a>
        <AccountLink />
        <CartLink />
      </nav>

      <header className="px-6 pb-16 pt-6 text-center text-white">
        <h1 className="text-6xl font-black uppercase tracking-tight sm:text-8xl">
          Reality
        </h1>
        <p className="mt-3 text-lg font-semibold tracking-widest">STAY REAL.</p>
        <p className="mx-auto mt-6 inline-block bg-brand-red px-5 py-2 text-sm font-bold uppercase tracking-wide">
          Buy 2 or more and get a discount
        </p>
      </header>

      <main id="shop" className="rounded-t-[3rem] bg-white px-6 pb-20 pt-14">
        <div className="mx-auto max-w-6xl">
          <h2 className="mb-10 text-3xl font-black uppercase text-brand-navy">
            Shop the collection
          </h2>

          {products.length === 0 ? (
            <p>No products yet.</p>
          ) : (
            <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
              {products.map((product) => (
                <Link
                  key={product.id}
                  href={`/product/${product.slug}`}
                  className="group block"
                >
                  <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-brand-ice">
                    {product.image_url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                      />
                    )}
                    <span className="absolute left-0 top-4 bg-brand-red px-3 py-1 text-lg font-bold text-white">
                      {CURRENCY}
                      {Number(product.price).toFixed(2)}
                    </span>
                  </div>
                  <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-brand-blue">
                    {product.category}
                  </p>
                  <h3 className="font-bold text-brand-navy">{product.name}</h3>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>

      <footer className="bg-brand-navy py-8 text-center text-sm text-white/80">
        © 2026 Reality Clothing. Stay real.
      </footer>
    </div>
  );
}