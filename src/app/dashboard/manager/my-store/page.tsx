"use client";

import { motion } from "motion/react";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { MapPin, Pencil, Phone, Plus, Store, Trash2 } from "lucide-react";
import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api";
import { formatDate, money } from "@/lib/format";
import type { Category, Product, Store as StoreType } from "@/lib/types";
import {
  Badge, Button, Card, EmptyState, ErrorState, Field, inputClass, LinkButton,
  LoadingBlock, Modal, PageHeader, Skeleton,
} from "@/components/ui";
import SafeImage from "@/components/safe-image";

/* ---------- store form ---------- */

const storeSchema = z.object({
  name: z.string().min(2, "Store name is required"),
  description: z.string().optional(),
  address: z.string().optional(),
  phone: z.string().optional(),
  image: z.string().url("Enter a valid image URL").or(z.literal("")).optional(),
});
type StoreForm = z.infer<typeof storeSchema>;

function StoreFormFields({
  store, submitting, submitLabel, onSubmit,
}: {
  store?: StoreType | null;
  submitting: boolean;
  submitLabel: string;
  onSubmit: (values: StoreForm) => void;
}) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<StoreForm>({
    resolver: zodResolver(storeSchema),
    defaultValues: { name: "", description: "", address: "", phone: "", image: "" },
  });

  useEffect(() => {
    if (store) {
      reset({
        name: store.name || "",
        description: store.description || "",
        address: store.address || "",
        phone: store.phone || "",
        image: store.image || "",
      });
    }
  }, [store, reset]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
      <Field label="Store name" error={errors.name?.message}>
        <input {...register("name")} className={inputClass} placeholder="e.g. Fresh Mart Tangail" />
      </Field>
      <Field label="Phone number" error={errors.phone?.message}>
        <input {...register("phone")} className={inputClass} placeholder="01XXXXXXXXX" />
      </Field>
      <div className="sm:col-span-2">
        <Field label="Description" error={errors.description?.message}>
          <textarea {...register("description")} rows={3} className={inputClass}
            placeholder="Tell customers what your store sells…" />
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Field label="Address" error={errors.address?.message}>
          <input {...register("address")} className={inputClass} placeholder="Shop address, area, city" />
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Field label="Store image URL" error={errors.image?.message}>
          <input {...register("image")} className={inputClass} placeholder="https://…" />
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}

/* ---------- product edit modal ---------- */

const productSchema = z
  .object({
    name: z.string().min(2, "Product name is required"),
    description: z.string().optional(),
    category: z.string().min(1, "Choose a category"),
    image: z.string().url("Enter a valid image URL (starting with https://)"),
    unit: z.string().min(1, "Unit is required (e.g. 1 kg)"),
    price: z.string().refine((v) => Number(v) > 0, "Price must be greater than 0"),
    discountedPrice: z.string().optional(),
    stock: z.string().refine((v) => v !== "" && Number(v) >= 0, "Stock cannot be negative"),
    isFeatured: z.boolean(),
  })
  .refine(
    (v) => !v.discountedPrice || Number(v.discountedPrice) === 0 || Number(v.discountedPrice) < Number(v.price),
    { message: "Discounted price must be lower than the regular price", path: ["discountedPrice"] },
  );
type ProductForm = z.infer<typeof productSchema>;

function EditProductModal({
  product, categories, onClose,
}: {
  product: Product | null;
  categories: Category[];
  onClose: () => void;
}) {
  const qc = useQueryClient();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<ProductForm>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "", description: "", category: "", image: "", unit: "",
      price: "", discountedPrice: "", stock: "0", isFeatured: false,
    },
  });

  useEffect(() => {
    if (product) {
      reset({
        name: product.name,
        description: product.description || "",
        category: product.category,
        image: product.image,
        unit: product.unit,
        price: String(product.price),
        discountedPrice: product.discountedPrice ? String(product.discountedPrice) : "",
        stock: String(product.stock),
        isFeatured: !!product.isFeatured,
      });
    }
  }, [product, reset]);

  const mutation = useMutation({
    mutationFn: (values: ProductForm) =>
      apiPatch<Product>(`/api/manager/products/${product?._id}`, {
        name: values.name.trim(),
        description: values.description?.trim() || "",
        category: values.category,
        image: values.image.trim(),
        unit: values.unit.trim(),
        price: Number(values.price),
        discountedPrice: values.discountedPrice ? Number(values.discountedPrice) : 0,
        stock: Number(values.stock),
        isFeatured: values.isFeatured,
      }),
    onSuccess: () => {
      toast.success("Product updated");
      qc.invalidateQueries({ queryKey: ["manager-products"] });
      qc.invalidateQueries({ queryKey: ["manager-stats"] });
      onClose();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Update failed"),
  });

  return (
    <Modal open={!!product} onClose={onClose} title={product ? `Edit ${product.name}` : "Edit product"}>
      <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Field label="Product name" error={errors.name?.message}>
            <input {...register("name")} className={inputClass} />
          </Field>
        </div>
        <Field label="Category" error={errors.category?.message}>
          <select {...register("category")} className={inputClass}>
            <option value="">Choose a category</option>
            {categories.map((c) => (
              <option key={c._id} value={c.name}>{c.name}</option>
            ))}
            {product && !categories.some((c) => c.name === product.category) && (
              <option value={product.category}>{product.category}</option>
            )}
          </select>
        </Field>
        <Field label="Unit" error={errors.unit?.message}>
          <input {...register("unit")} className={inputClass} placeholder="1 kg / 500 g / 1 dozen" />
        </Field>
        <Field label="Price (৳)" error={errors.price?.message}>
          <input {...register("price")} type="number" min="0" step="any" className={inputClass} />
        </Field>
        <Field label="Discounted price (৳, optional)" error={errors.discountedPrice?.message}>
          <input {...register("discountedPrice")} type="number" min="0" step="any" className={inputClass} placeholder="Leave empty for no discount" />
        </Field>
        <Field label="Stock" error={errors.stock?.message}>
          <input {...register("stock")} type="number" min="0" step="1" className={inputClass} />
        </Field>
        <label className="flex items-center gap-2 self-end pb-2 text-sm font-medium text-[#cfe3b8]">
          <input {...register("isFeatured")} type="checkbox" className="h-5 w-5 shrink-0 accent-[#0B3D2E]" />
          Featured product
        </label>
        <div className="sm:col-span-2">
          <Field label="Image URL" error={errors.image?.message}>
            <input {...register("image")} className={inputClass} placeholder="https://…" />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Description" error={errors.description?.message}>
            <textarea {...register("description")} rows={3} className={inputClass} />
          </Field>
        </div>
        <div className="flex gap-3 sm:col-span-2">
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? "Saving…" : "Save changes"}
          </Button>
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------- page ---------- */

export default function MyStorePage() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<Product | null>(null);

  const storeQuery = useQuery({
    queryKey: ["manager-stores"],
    queryFn: () => apiGet<StoreType[]>("/api/manager/stores"),
  });
  const stores = storeQuery.data ?? [];
  const [selectedStoreId, setSelectedStoreId] = useState("");
  const store = stores.find((item) => item._id === selectedStoreId) ?? stores[0] ?? null;

  const productsQuery = useQuery({
    queryKey: ["manager-products"],
    queryFn: () => apiGet<Product[]>("/api/manager/products"),
    enabled: !!store,
  });
  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: () => apiGet<Category[]>("/api/categories"),
  });

  const createStore = useMutation({
    mutationFn: (values: StoreForm) => apiPost<StoreType>("/api/manager/store", values),
    onSuccess: () => {
      toast.success("Your store is live. Now add your first product!");
      qc.invalidateQueries({ queryKey: ["manager-stores"] });
      qc.invalidateQueries({ queryKey: ["manager-stats"] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not create store"),
  });

  const updateStore = useMutation({
    mutationFn: (values: StoreForm) =>
      apiPatch<StoreType>("/api/manager/store", { ...values, storeId: store?._id }),
    onSuccess: () => {
      toast.success("Store details updated");
      qc.invalidateQueries({ queryKey: ["manager-stores"] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Update failed"),
  });

  const deleteProduct = useMutation({
    mutationFn: (id: string) => apiDelete(`/api/manager/products/${id}`),
    onSuccess: () => {
      toast.success("Product deleted");
      qc.invalidateQueries({ queryKey: ["manager-products"] });
      qc.invalidateQueries({ queryKey: ["manager-stats"] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Delete failed"),
  });

  if (storeQuery.isLoading) return <LoadingBlock label="Loading your store…" />;

  if (storeQuery.isError) {
    return (
      <div>
        <PageHeader title="My Store" />
        <ErrorState
          title="Could not load your store"
          message={storeQuery.error instanceof Error ? storeQuery.error.message : "Please try again in a moment."}
          onRetry={() => storeQuery.refetch()}
        />
      </div>
    );
  }

  if (!store) {
    return (
      <div>
        <PageHeader
          title="Create your store"
          subtitle="Fill this in and your shop goes live on GreenBasket."
        />
        <Card className="bg-gradient-to-br! from-[#0d4a34]! via-[#14503a]! to-[#1a6b4a]! border-[#c9a227]/40! tilt-card max-w-2xl transition duration-500 hover:-translate-y-0.5 hover:glow-lime focus-within:glow-lime">
          <div className="mb-5 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0d4a34] to-[#1a6b4a] text-[#f2c230]">
              <Store className="h-5 w-5" />
            </span>
            <p className="text-sm text-[#cfe3b8]">
              Customers will see this name, address and phone number on your products.
            </p>
          </div>
          <StoreFormFields
            submitting={createStore.isPending}
            submitLabel="Create store"
            onSubmit={(v) => createStore.mutate(v)}
          />
        </Card>
      </div>
    );
  }

  // Products API returns every assigned store; show the selected one.
  const products = (productsQuery.data ?? []).filter(
    (product) => product.storeId === store._id,
  );

  return (
    <motion.div
      initial={{ y: 20, scale: 0.995 }}
      animate={{ y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
      className="min-w-0"
    >
      <PageHeader
        title={stores.length > 1 ? "My Stores" : "My Store"}
        subtitle={
          stores.length > 1
            ? `You manage ${stores.length} stores. Pick one to edit its details and products.`
            : "Your store details and the products you sell."
        }
        action={
          <LinkButton href="/dashboard/manager/add-product">
            <Plus className="h-4 w-4" /> Add product
          </LinkButton>
        }
      />

      {stores.length > 1 && (
        <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Your stores">
          {stores.map((item) => (
            <button
              type="button"
              key={item._id}
              role="tab"
              aria-selected={item._id === store._id}
              onClick={() => setSelectedStoreId(item._id)}
              className={`min-h-11 rounded-full px-4 py-2.5 text-sm font-bold transition active:scale-95 ${
                item._id === store._id
                  ? "bg-gradient-to-r from-[#c9a227] via-[#e3b341] to-[#a3e635] text-[#07271d]"
                  : "border border-[#c9a227]/50 text-[#f2f5dc] hover:border-[#a3e635]"
              }`}
            >
              {item.name}
            </button>
          ))}
        </div>
      )}

      <Card className="bg-gradient-to-br! from-[#0d4a34]! via-[#14503a]! to-[#1a6b4a]! border-[#c9a227]/40! tilt-card group mb-4 overflow-hidden p-0! transition duration-500 hover:-translate-y-1 hover:glow-lime [&_img]:transition [&_img]:duration-700 group-hover:[&_img]:scale-105">
        <div className="flex flex-col sm:flex-row">
          {store.image ? (
            <SafeImage src={store.image} alt={store.name} width={320} height={220} unoptimized
              className="h-44 w-full object-cover sm:h-auto sm:w-72" />
          ) : (
            <div className="flex h-44 w-full items-center justify-center bg-gradient-to-br from-[#0d4a34] to-[#1a6b4a] text-[#f2c230] sm:h-auto sm:w-72">
              <Store className="h-12 w-12" />
            </div>
          )}
          <div className="flex-1 p-5">
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[#f2f5dc]">{store.name}</h2>
            {store.description && <p className="mt-1 text-sm text-[#cfe3b8]">{store.description}</p>}
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-[#cfe3b8]">
              {store.address && (
                <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4 text-[#f2c230]" />{store.address}</span>
              )}
              {store.phone && (
                <span className="flex items-center gap-1.5"><Phone className="h-4 w-4 text-[#f2c230]" />{store.phone}</span>
              )}
              <span className="text-[#b9d99a]">Since {formatDate(store.createdAt)}</span>
            </div>
          </div>
        </div>
      </Card>

      <Card className="bg-gradient-to-br! from-[#0d4a34]! via-[#14503a]! to-[#1a6b4a]! border-[#c9a227]/40! tilt-card mb-6 transition duration-500 hover:-translate-y-0.5 hover:glow-lime focus-within:glow-lime">
        <h2 className="mb-4 font-display text-xl font-semibold tracking-tight text-[#f2f5dc]">Edit store details</h2>
        <StoreFormFields
          key={store._id}
          store={store}
          submitting={updateStore.isPending}
          submitLabel="Save store details"
          onSubmit={(v) => updateStore.mutate(v)}
        />
      </Card>

      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-[#f2f5dc]">
          My products {products.length > 0 && <span className="text-base text-[#b9d99a]">({products.length})</span>}
        </h2>
        <LinkButton href="/dashboard/manager/add-product" variant="outline">
          <Plus className="h-4 w-4" /> Add product
        </LinkButton>
      </div>

      {productsQuery.isLoading ? (
        <div className="grid gap-3" role="status" aria-label="Loading products">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-[4.5rem]" />)}</div>
      ) : productsQuery.isError ? (
        <ErrorState
          title="We could not load your products"
          message={
            productsQuery.error instanceof Error
              ? productsQuery.error.message
              : "Your product list could not be loaded right now. Your products are safe — please try again."
          }
          onRetry={() => productsQuery.refetch()}
        />
      ) : products.length === 0 ? (
        <EmptyState
          title="No products yet"
          message="Your store is live but empty. Add your first product so customers can start ordering."
          action={<LinkButton href="/dashboard/manager/add-product">Add your first product</LinkButton>}
        />
      ) : (
        <Card className="bg-gradient-to-br! from-[#0d4a34]! via-[#14503a]! to-[#1a6b4a]! border-[#c9a227]/40! p-0!">
          <div tabIndex={0} aria-label="Scrollable table" className="glass-light ring-1 ring-[#c9a227]/40 max-w-full overflow-x-auto overscroll-x-contain rounded-[1.5rem] p-1 pb-2 [scrollbar-width:thin] [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#c9a227]/70 [&_tbody_tr]:transition [&_tbody_tr:hover]:bg-[#365314]/40 [&_thead_th]:bg-gradient-to-r [&_thead_th]:from-[#0d4a34] [&_thead_th]:via-[#14503a] [&_thead_th]:to-[#65a30d]/70">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#c9a227]/35 bg-[#0d4a34] text-[11px] tracking-[0.16em] text-[#f2c230] uppercase">
                  <th scope="col" className="px-5 py-3 font-semibold">Product</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Category</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Price</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Stock</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                  <th scope="col" className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product._id} className="border-b border-[#c9a227]/20 transition-colors last:border-0 hover:bg-[#0d4a34]/80">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <SafeImage src={product.image} alt={product.name} width={52} height={52} unoptimized
                          className="h-13 w-13 shrink-0 rounded-2xl object-cover" />
                        <div>
                          <p className="font-semibold text-[#f2f5dc]">{product.name}</p>
                          <p className="text-xs text-[#b9d99a]">{product.unit}{product.isFeatured ? " · Featured" : ""}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[#cfe3b8]">{product.category}</td>
                    <td className="px-4 py-3">
                      {product.discountedPrice && product.discountedPrice < product.price ? (
                        <span>
                          <span className="font-semibold text-[#f2f5dc]">{money(product.discountedPrice)}</span>{" "}
                          <span className="text-[#b9d99a] line-through">{money(product.price)}</span>
                        </span>
                      ) : (
                        <span className="font-semibold text-[#f2f5dc]">{money(product.price)}</span>
                      )}
                    </td>
                    <td className="px-4 py-3">{product.stock}</td>
                    <td className="px-4 py-3">
                      {product.stock === 0 ? (
                        <Badge tone="Cancelled">Out of stock</Badge>
                      ) : product.stock <= 5 ? (
                        <Badge tone="Pending">Low stock</Badge>
                      ) : (
                        <Badge tone="active">In stock</Badge>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" className="!px-3.5 !min-h-11 !py-2" onClick={() => setEditing(product)}>
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </Button>
                        <Button
                          variant="danger" className="!px-3.5 !min-h-11 !py-2"
                          disabled={deleteProduct.isPending}
                          onClick={() => deleteProduct.mutate(product._id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <EditProductModal
        product={editing}
        categories={categoriesQuery.data ?? []}
        onClose={() => setEditing(null)}
      />
    </motion.div>
  );
}
