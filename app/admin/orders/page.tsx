import { requireAdmin } from "@/lib/admin";
import AdminHeader from "@/components/AdminHeader";

type Order = {
  id: string;
  email: string;
  status: string;
  total: number;
  shipping_address: string | null;
  created_at: string;
  order_items: {
    quantity: number;
    unit_price: number;
    product_variants: { size: string; products: { name: string } | null } | null;
  }[];
};

export default async function AdminOrders() {
  const { supabase } = await requireAdmin();

  const { data } = await supabase
    .from("orders")
    .select(
      "id, email, status, total, shipping_address, created_at, order_items(quantity, unit_price, product_variants(size, products(name)))"
    )
    .order("created_at", { ascending: false });

  const orders = (data ?? []) as unknown as Order[];

  return (
    <div className="min-h-screen bg-zinc-50">
      <AdminHeader />
      <main className="mx-auto max-w-4xl px-6 py-10">
        <h1 className="mb-6 text-3xl font-black uppercase text-brand-navy">Orders</h1>

        {orders.length === 0 ? (
          <p className="rounded-xl bg-white p-6 text-brand-navy/70 shadow-sm">
            No orders yet. They will show up here once checkout is live.
          </p>
        ) : (
          <div className="space-y-4">
            {orders.map((o) => (
              <div key={o.id} className="rounded-xl bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold text-brand-navy">{o.email}</p>
                  <span className="rounded-full bg-brand-ice px-3 py-1 text-xs font-bold uppercase text-brand-blue">
                    {o.status}
                  </span>
                </div>
                <p className="text-xs text-brand-navy/60">
                  {new Date(o.created_at).toLocaleString()}
                </p>
                <ul className="mt-3 text-sm">
                  {o.order_items.map((item, i) => (
                    <li key={i}>
                      {item.quantity} × {item.product_variants?.products?.name} (
                      {item.product_variants?.size})
                    </li>
                  ))}
                </ul>
                {o.shipping_address && (
                  <p className="mt-2 text-sm text-brand-navy/70">Ship to: {o.shipping_address}</p>
                )}
                <p className="mt-3 text-right text-lg font-black text-brand-red">
                  {Number(o.total).toFixed(2)}
                </p>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}