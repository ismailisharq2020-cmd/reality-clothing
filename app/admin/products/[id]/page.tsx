import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import AdminHeader from "@/components/AdminHeader";
import { saveProduct } from "../../actions";

const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "One Size"];
const inputClass =
  "w-full rounded-lg border-2 border-brand-navy/20 px-4 py-2.5 focus:border-brand-blue focus:outline-none";
const labelClass = "mb-1 block text-sm font-semibold text-brand-navy";

export default async function ProductEditor({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  const { error } = await searchParams;
  const isNew = id === "new";

  let product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    category: string | null;
    description: string | null;
    image_url: string | null;
    is_active: boolean;
    product_variants: { size: string; stock: number }[];
  } | null = null;

  if (!isNew) {
    const { data } = await supabase
      .from("products")
      .select("*, product_variants(size, stock)")
      .eq("id", id)
      .single();
    if (!data) notFound();
    product = data;
  }

  const sizesText = product
    ? [...product.product_variants]
        .sort((a, b) => SIZE_ORDER.indexOf(a.size) - SIZE_ORDER.indexOf(b.size))
        .map((v) => `${v.size}=${v.stock}`)
        .join(", ")
    : "S=10, M=10, L=10, XL=10";

  return (
    <div className="min-h-screen bg-zinc-50">
      <AdminHeader />
      <main className="mx-auto max-w-2xl px-6 py-10">
        <Link href="/admin" className="text-sm font-semibold text-brand-blue hover:underline">
          ← Back to products
        </Link>
        <h1 className="mb-6 mt-3 text-3xl font-black uppercase text-brand-navy">
          {isNew ? "Add product" : "Edit product"}
        </h1>

        {error && (
          <p className="mb-4 rounded-lg bg-red-100 px-4 py-3 text-sm font-semibold text-brand-red">
            {error}
          </p>
        )}

        <form action={saveProduct} className="space-y-5 rounded-xl bg-white p-6 shadow-sm">
          <input type="hidden" name="id" value={product?.id ?? ""} />
          <input type="hidden" name="current_image" value={product?.image_url ?? ""} />

          <div>
            <label className={labelClass}>Name</label>
            <input name="name" defaultValue={product?.name} required className={inputClass} />
          </div>

          <div>
            <label className={labelClass}>Slug (the web address, e.g. polo-jersey)</label>
            <input
              name="slug"
              defaultValue={product?.slug}
              placeholder="Leave empty to create it from the name"
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Price</label>
              <input
                name="price"
                type="number"
                step="0.01"
                min="0"
                defaultValue={product?.price}
                required
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Category</label>
              <input
                name="category"
                defaultValue={product?.category ?? ""}
                placeholder="T-Shirts"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Description</label>
            <textarea
              name="description"
              rows={3}
              defaultValue={product?.description ?? ""}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Sizes and stock</label>
            <input name="sizes" defaultValue={sizesText} className={inputClass} />
            <p className="mt-1 text-xs text-brand-navy/60">
              Format: S=10, M=5, L=0. Set a size to 0 to mark it sold out. For
              one-size items use: One Size=20
            </p>
          </div>

          <div>
            <label className={labelClass}>Photo</label>
            {product?.image_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={product.image_url}
                alt=""
                className="mb-3 h-40 rounded-lg bg-brand-ice object-contain"
              />
            )}
            <input
              name="image"
              type="file"
              accept="image/*"
              className="block w-full text-sm"
            />
            <p className="mt-1 text-xs text-brand-navy/60">
              {product ? "Choose a file only if you want to replace the photo." : "Optional."}
            </p>
          </div>

          <label className="flex items-center gap-3 text-sm font-semibold text-brand-navy">
            <input
              type="checkbox"
              name="is_active"
              defaultChecked={product ? product.is_active : true}
              className="h-5 w-5"
            />
            Show on the store
          </label>

          <button className="w-full rounded-full bg-brand-red px-6 py-3 font-bold uppercase text-white">
            Save product
          </button>
        </form>
      </main>
    </div>
  );
}