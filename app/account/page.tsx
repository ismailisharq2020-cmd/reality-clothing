import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import CartLink from "@/components/CartLink";
import SignOutButton from "@/components/SignOutButton";
import { updateProfile } from "./actions";

type Order = {
  id: string;
  status: string;
  total: number;
  created_at: string;
  order_items: {
    quantity: number;
    product_variants: { size: string; products: { name: string } | null } | null;
  }[];
};

const input =
  "w-full rounded-lg border-2 border-brand-navy/20 px-4 py-2.5 focus:border-brand-blue focus:outline-none";

export default async function AccountPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, phone, address")
    .eq("id", user.id)
    .maybeSingle();

  const { data: orderData } = await supabase
    .from("orders")
    .select(
      "id, status, total, created_at, order_items(quantity, product_variants(size, products(name)))"
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const orders = (orderData ?? []) as unknown as Order[];

  return (
    <div className="flex min-h-screen flex-col bg-brand-blue">
      <nav className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5 text-white">
        <Link href="/" className="text-xl font-black uppercase tracking-tight">
          Reality
        </Link>
        <CartLink />
      </nav>

      <main className="mt-6 flex-1 rounded-t-[3rem] bg-white px-6 pb-20 pt-10">
        <div className="mx-auto max-w-2xl">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-black uppercase text-brand-navy">My account</h1>
            <SignOutButton />
          </div>
          <p className="mt-1 text-sm text-brand-navy/70">{user.email}</p>

          <h2 className="mb-3 mt-10 text-xl font-black uppercase text-brand-navy">
            My details
          </h2>
          <form action={updateProfile} className="space-y-4 rounded-xl bg-brand-ice p-5">
            <div>
              <label className="mb-1 block text-sm font-semibold text-brand-navy">Full name</label>
              <input name="full_name" defaultValue={profile?.full_name ?? ""} className={input} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-brand-navy">Phone</label>
              <input name="phone" defaultValue={profile?.phone ?? ""} className={input} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-brand-navy">
                Delivery address
              </label>
              <textarea
                name="address"
                rows={3}
                defaultValue={profile?.address ?? ""}
                className={input}
              />
            </div>
            <button className="rounded-full bg-brand-blue px-6 py-2.5 font-bold text-white">
              Save details
            </button>
          </form>

          <h2 className="mb-3 mt-10 text-xl font-black uppercase text-brand-navy">
            My orders
          </h2>
          {orders.length === 0 ? (
            <p className="text-brand-navy/70">You haven&apos;t placed any orders yet.</p>
          ) : (
            <div className="space-y-4">
              {orders.map((o) => (
                <div key={o.id} className="rounded-xl border-2 border-brand-navy/10 p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-brand-navy/60">
                      {new Date(o.created_at).toLocaleDateString()}
                    </p>
                    <span className="rounded-full bg-brand-ice px-3 py-1 text-xs font-bold uppercase text-brand-blue">
                      {o.status}
                    </span>
                  </div>
                  <ul className="mt-2 text-sm">
                    {o.order_items.map((item, i) => (
                      <li key={i}>
                        {item.quantity} × {item.product_variants?.products?.name} (
                        {item.product_variants?.size})
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 text-right font-black text-brand-red">
                    {Number(o.total).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}