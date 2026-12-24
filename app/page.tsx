import TryTheLook from "@/components/TryTheLook";
import { createClient } from "@/lib/supabase/server";
import CartLink from "@/components/CartLink";
import AccountLink from "@/components/AccountLink";
import ProductRack, { type RackProduct } from "@/components/ProductRack";

export default async function Home() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("products")
    .select(
      "id, name, slug, price, image_url, category, description, product_variants(id, size, color, stock)"
    )
    .eq("is_active", true)
    .order("price", { ascending: false });

  if (error) {
    return <p className="p-8">Could not load products: {error.message}</p>;
  }

  const products: RackProduct[] = (data ?? []).map((p) => ({
    ...p,
    price: Number(p.price),
    product_variants: p.product_variants ?? [],
  }));

  return (
    <div className="min-h-screen bg-white">
      <div className="bg-brand-red py-2 text-center text-xs font-bold uppercase tracking-widest text-white">
        Buy 2 or more and get a discount
      </div>

      <header className="bg-brand-blue text-white">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <span className="text-2xl font-black uppercase tracking-tight">Reality</span>
          <div className="flex items-center gap-6 text-sm font-semibold">
            <a href="#collection" className="hover:underline">Shop</a>
            <a href="#" className="hover:underline">About</a>
            <AccountLink />
            <CartLink />
          </div>
        </nav>
      </header>

      <main>
        <section className="px-6 pb-4 pt-14 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brand-red">
            New collection · Stay real
          </p>
          <h1 className="mt-3 text-5xl font-black uppercase tracking-tight text-brand-navy sm:text-7xl">
            Wear your reality.
          </h1>
        </section>

        <section id="collection" className="pt-6">
          <TryTheLook />
          <ProductRack products={products} />
        </section>
      </main>

      <footer className="bg-brand-navy py-8 text-center text-sm text-white/80">
        © 2026 Reality Clothing. Stay real.
      </footer>
    </div>
  );
}