"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiDelete, apiGet, apiPatch, apiPost, ApiError } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { confirmDialog } from "@/components/confirm-dialog";
import type { Cart, Product, WishlistItem } from "@/lib/types";

export function useCurrentUser() {
  const { data, isPending } = useSession();
  return { user: data?.user ?? null, isPending };
}

export function useCart() {
  const { user } = useCurrentUser();
  const enabled = !!user && user.role === "customer";
  const query = useQuery({
    queryKey: ["cart"],
    queryFn: () => apiGet<Cart>("/api/cart"),
    enabled,
  });
  return { ...query, count: query.data?.totalQuantity ?? 0, enabled };
}

export function useWishlist() {
  const { user } = useCurrentUser();
  const enabled = !!user && user.role === "customer";
  const query = useQuery({
    queryKey: ["wishlist"],
    queryFn: () => apiGet<WishlistItem[]>("/api/wishlist"),
    enabled,
  });
  // Server returns full Product[] for wishlist; tolerate WishlistItem too.
  const ids = new Set(
    (query.data || []).map(
      (i) => (i as unknown as Product)._id ?? i.productId,
    ),
  );
  return { ...query, ids, enabled };
}

/** Add to cart with single-store conflict confirmation. Returns true on success. */
export async function addToCartWithConfirm(
  product: Pick<Product, "_id" | "name">,
  qty = 1,
): Promise<boolean> {
  try {
    await apiPost<Cart>("/api/cart", { productId: product._id, qty });
    toast.success(`${product.name} added to your cart`);
    return true;
  } catch (err) {
    if (err instanceof ApiError && err.code === "DIFFERENT_STORE") {
      const ok = await confirmDialog({
        title: "Different store",
        message: `${err.message}\n\nClear the current cart and add this item instead?`,
        confirmText: "Clear cart & add",
        cancelText: "Keep my cart",
      });
      if (!ok) return false;
      try {
        await apiPost<Cart>("/api/cart", {
          productId: product._id,
          qty,
          replaceStore: true,
        });
        toast.success(`${product.name} added to your cart`);
        return true;
      } catch (err2) {
        toast.error(err2 instanceof Error ? err2.message : "Could not add to cart");
        return false;
      }
    }
    toast.error(err instanceof Error ? err.message : "Could not add to cart");
    return false;
  }
}

export function useCartMutations() {
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: ["cart"] });
  const updateQty = useMutation({
    mutationFn: ({ productId, qty }: { productId: string; qty: number }) =>
      apiPatch<Cart>("/api/cart", { productId, qty }),
    onSuccess: invalidate,
    onError: (e) => toast.error(e instanceof Error ? e.message : "Update failed"),
  });
  const removeItem = useMutation({
    mutationFn: (productId: string) => apiDelete<Cart>(`/api/cart/${productId}`),
    onSuccess: () => {
      invalidate();
      toast.success("Item removed from cart");
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Remove failed"),
  });
  const clearCart = useMutation({
    mutationFn: () => apiPost<Cart>("/api/cart/clear"),
    onSuccess: invalidate,
  });
  return { updateQty, removeItem, clearCart, invalidate };
}
