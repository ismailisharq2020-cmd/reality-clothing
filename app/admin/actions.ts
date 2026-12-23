"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Turns "S=10, M=5, One Size=20" into a list of sizes with stock
function parseSizes(input: string) {
  return input
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const [rawSize, rawStock] = part.split("=").map((x) => x.trim());
      const size =
        rawSize.toLowerCase() === "one size" ? "One Size" : rawSize.toUpperCase();
            const stock = Math.min(100000, Math.max(0, parseInt(rawStock ?? "0", 10) || 0));
      return { size: size.slice(0, 20), stock };
    })
    .filter((v) => v.size);
}

export async function toggleActive(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id"));
  const next = formData.get("next") === "true";

  await supabase.from("products").update({ is_active: next }).eq("id", id);

  revalidatePath("/admin");
  revalidatePath("/");
}

export async function deleteProduct(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id"));

  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) {
    redirect(
      `/admin?error=${encodeURIComponent(
        "Could not delete this product. It may already be in an order. Hide it instead."
      )}`
    );
  }

  revalidatePath("/admin");
  revalidatePath("/");
}

export async function saveProduct(formData: FormData) {
  const { supabase } = await requireAdmin();

  const id = String(formData.get("id") || "");
  const back = `/admin/products/${id || "new"}`;
  const fail = (msg: string): never =>
    redirect(`${back}?error=${encodeURIComponent(msg)}`);

  const name = String(formData.get("name") || "").trim();
  const slug = slugify(String(formData.get("slug") || "") || name);
  const price = Number(formData.get("price"));
  const category = String(formData.get("category") || "").trim() || null;
  const description = String(formData.get("description") || "").trim() || null;
  const isActive = formData.get("is_active") === "on";
  const sizes = parseSizes(String(formData.get("sizes") || ""));
  let imageUrl = String(formData.get("current_image") || "") || null;

  if (!name) return fail("Name is required.");
  if (!slug) return fail("Slug is required.");
  if (!Number.isFinite(price) || price < 0) return fail("Enter a valid price.");
  if (name.length > 120) return fail("Name is too long (max 120 characters).");
  if ((description?.length ?? 0) > 2000) return fail("Description is too long (max 2000 characters).");
  if (price > 1000000) return fail("Price is too high.");

    // Upload a new photo if one was chosen
  const file = formData.get("image");
  if (file instanceof File && file.size > 0) {
    const allowed: Record<string, string> = {
      "image/png": "png",
      "image/jpeg": "jpg",
      "image/webp": "webp",
    };
    const ext = allowed[file.type];
    if (!ext) return fail("Photos must be PNG, JPG or WebP.");
    if (file.size > 5 * 1024 * 1024) return fail("Photo must be under 5 MB.");

    const path = `${slug}-${Date.now()}.${ext}`;
    const { error } = await supabase.storage
      .from("product-images")
      .upload(path, file, { contentType: file.type });
    if (error) return fail(`Image upload failed: ${error.message}`);
    imageUrl = supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl;
  }

  const fields = {
    name,
    slug,
    price,
    category,
    description,
    image_url: imageUrl,
    is_active: isActive,
  };

  let productId = id;

  if (id) {
    const { error } = await supabase.from("products").update(fields).eq("id", id);
    if (error) {
      return fail(
        error.code === "23505"
          ? "That slug is already used by another product."
          : error.message
      );
    }
  } else {
    const { data, error } = await supabase
      .from("products")
      .insert(fields)
      .select("id")
      .single();
    if (error || !data) {
      return fail(
        error?.code === "23505"
          ? "That slug is already used by another product."
          : error?.message ?? "Could not save the product."
      );
    }
    productId = data.id;
  }

  // Update stock for existing sizes, add new sizes
  const { data: existing } = await supabase
    .from("product_variants")
    .select("id, size")
    .eq("product_id", productId);

  for (const v of sizes) {
    const match = existing?.find(
      (e) => e.size.toLowerCase() === v.size.toLowerCase()
    );
    if (match) {
      await supabase.from("product_variants").update({ stock: v.stock }).eq("id", match.id);
    } else {
      await supabase
        .from("product_variants")
        .insert({ product_id: productId, size: v.size, stock: v.stock });
    }
  }

  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath(`/product/${slug}`);
  redirect("/admin");
}