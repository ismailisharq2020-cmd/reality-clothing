import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import AdminHeader from "@/components/AdminHeader";
import ConfirmButton from "@/components/ConfirmButton";
import { toggleActive, deleteProduct } from "./actions";

type Product = {
  id: string;
  name: string;
  slug: string;
  price: number;
  category: string | null;
  image_url: string | null;
  is_active: boolean;
  product_variants: { size: string; stock: number }[];
};

export default async function AdminProducts({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const { error } = await searchParams;

  const { data } = await supabase
    .from("products")
    .select(
      "id, name, slug, price, category, image_url, is_active, product_variants(size, stock)"
    )
    .order("created_at", { ascending: false });

  const products = (data ?? []) as Product[];

  return (
    <div className="min-h-screen bg-zinc-50">
      <AdminHeader />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-black uppercase text-brand-navy">Products</h1>
          <Link
            href="/admin/products/new"
            className="rounded-full bg-brand-red px-6 py-2.5 font-bold text-white"
          >
            + Add product
          </Link>
        </div>

        {error && (
          <p className="mb-4 rounded-lg bg-red-100 px-4 py-3 text-sm font-semibold text-brand-red">
            {error}
          </p>
        )}

        <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-brand-ice text-xs uppercase text-brand-navy">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-b last:border-0">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-14 w-12 shrink-0 overflow-hidden rounded bg-brand-ice">
                        {p.image_url && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={p.image_url} alt="" className="h-full w-full object-contain" />
                        )}
                      </div>
                      <div>
                        <p className="font-bold text-brand-navy">{p.name}</p>
                        <p className="text-xs text-brand-navy/60">{p.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-semibold">{Number(p.price).toFixed(2)}</td>
                  <td className="px-4 py-3 text-xs">
                    {p.product_variants.map((v) => `${v.size}: ${v.stock}`).join(" · ") || "None"}
                  </td>
                  <td className="px-4 py-3">
                    <form action={toggleActive}>
                      <input type="hidden" name="id" value={p.id} />
                      <input type="hidden" name="next" value={String(!p.is_active)} />
                      <button
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          p.is_active
                            ? "bg-green-100 text-green-700"
                            : "bg-zinc-200 text-zinc-600"
                        }`}
                      >
                        {p.is_active ? "Live" : "Hidden"}
                      </button>
                    </form>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-4">
                      <Link
                        href={`/admin/products/${p.id}`}
                        className="font-semibold text-brand-blue hover:underline"
                      >
                        Edit
                      </Link>
                      <form action={deleteProduct}>
                        <input type="hidden" name="id" value={p.id} />
                        <ConfirmButton
                          message={`Delete "${p.name}"? This cannot be undone.`}
                          className="font-semibold text-brand-red hover:underline"
                        >
                          Delete
                        </ConfirmButton>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-brand-navy/60">
                    No products yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}