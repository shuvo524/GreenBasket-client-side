"use client";

import { motion } from "motion/react";

import Link from "next/link";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AlertTriangle, ImagePlus, Store, Upload } from "lucide-react";
import { apiGet, apiPost } from "@/lib/api";
import type { Category, Product, Store as StoreType } from "@/lib/types";
import { Button, Card, ErrorState, Field, inputClass, LoadingBlock, PageHeader } from "@/components/ui";
import SafeImage from "@/components/safe-image";

const UNIT_OPTIONS = [
  "1 kg", "500 g", "250 g", "100 g", "1 litre", "500 ml", "1 piece",
  "1 dozen", "12 pieces", "1 pack", "1 bundle", "1 box",
];

const schema = z
  .object({
    name: z.string().min(2, "Product name is required"),
    description: z.string().optional(),
    category: z.string().min(1, "Choose a category"),
    image: z.string().url("Enter a valid image URL (starting with https://)"),
    unit: z.string().min(1, "Choose a unit"),
    customUnit: z.string().optional(),
    price: z.string().refine((v) => Number(v) > 0, "Price must be greater than 0"),
    discountedPrice: z.string().optional(),
    stock: z.string().refine((v) => v !== "" && Number(v) >= 0, "Stock cannot be negative"),
    isFeatured: z.boolean(),
  })
  .refine((v) => v.unit !== "custom" || !!v.customUnit?.trim(), {
    message: "Type your custom unit (e.g. 2 kg)",
    path: ["customUnit"],
  })
  .refine(
    (v) => !v.discountedPrice || Number(v.discountedPrice) === 0 || Number(v.discountedPrice) < Number(v.price),
    { message: "Discounted price must be lower than the regular price", path: ["discountedPrice"] },
  );
type FormValues = z.infer<typeof schema>;

export default function AddProductPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState("");

  const storeQuery = useQuery({
    queryKey: ["manager-stores"],
    queryFn: () => apiGet<StoreType[]>("/api/manager/stores"),
  });
  const stores = storeQuery.data ?? [];
  const [selectedStoreId, setSelectedStoreId] = useState("");
  const store = stores.find((item) => item._id === selectedStoreId) ?? stores[0] ?? null;

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: () => apiGet<Category[]>("/api/categories"),
  });

  const {
    register, handleSubmit, setValue, watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "", description: "", category: "", image: "", unit: "1 kg",
      customUnit: "", price: "", discountedPrice: "", stock: "0", isFeatured: false,
    },
  });

  const imageUrl = watch("image");
  const unit = watch("unit");

  async function handleFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error(
        `Image is too large (${(file.size / (1024 * 1024)).toFixed(1)} MB). Please choose a photo under 5 MB.`,
      );
      setPreview("");
      if (fileRef.current) fileRef.current.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result || "");
      setPreview(dataUrl);
      setUploading(true);
      try {
        const base64 = dataUrl.replace(/^data:image\/[a-zA-Z+]+;base64,/, "");
        const result = await apiPost<{ url: string; displayUrl?: string }>("/api/upload", {
          image: base64,
          name: file.name.replace(/\.[^.]+$/, ""),
        });
        setValue("image", result.url, { shouldValidate: true });
        setPreview(result.url);
        toast.success("Photo uploaded");
      } catch (e) {
        setPreview("");
        if (fileRef.current) fileRef.current.value = "";
        toast.error(
          e instanceof Error
            ? `${e.message} — you can paste an image URL instead.`
            : "Upload failed — you can paste an image URL instead.",
        );
      } finally {
        setUploading(false);
      }
    };
    reader.onerror = () => {
      setPreview("");
      toast.error("Could not read that file");
    };
    reader.readAsDataURL(file);
  }

  const createProduct = useMutation({
    mutationFn: (values: FormValues) =>
      apiPost<Product>("/api/manager/products", {
        name: values.name.trim(),
        description: values.description?.trim() || "",
        category: values.category,
        image: values.image.trim(),
        unit: values.unit === "custom" ? values.customUnit?.trim() : values.unit,
        price: Number(values.price),
        discountedPrice: values.discountedPrice ? Number(values.discountedPrice) : 0,
        stock: Number(values.stock),
        isFeatured: values.isFeatured,
        storeId: store?._id,
      }),
    onSuccess: (product) => {
      toast.success(`${product.name} added to your store`);
      qc.invalidateQueries({ queryKey: ["manager-products"] });
      qc.invalidateQueries({ queryKey: ["manager-stats"] });
      router.push("/dashboard/manager/my-store");
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not add product"),
  });

  if (storeQuery.isLoading) return <LoadingBlock label="Loading your store…" />;

  if (storeQuery.isError) {
    return (
      <div>
        <PageHeader title="Add product" subtitle="Add a new grocery item to your store." />
        <ErrorState
          title="We could not load your store"
          message={
            storeQuery.error instanceof Error
              ? storeQuery.error.message
              : "Your store could not be loaded, so products cannot be added right now. This is a loading problem — please try again."
          }
          onRetry={() => storeQuery.refetch()}
        />
      </div>
    );
  }

  const shownImage = preview || imageUrl;

  return (
    <motion.div
      initial={{ y: 20, scale: 0.995 }}
      animate={{ y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
      className="min-w-0"
    >
      <PageHeader
        title="Add product"
        subtitle="Add a new grocery item to your store for customers to order."
      />

      {!store ? (
        <div className="mb-6 flex flex-col items-start gap-4 rounded-3xl border border-[#c9a227]/50 bg-gradient-to-r from-[#0d4a34] to-[#1a6b4a] p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-amber-600" />
            <div>
              <h2 className="font-display text-lg font-semibold text-amber-900">Create your store first</h2>
              <p className="mt-1 max-w-xl text-sm text-[#f2c230]">
                Products belong to a store, and you do not have one yet. Create your store,
                then come back here to add products.
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/manager/my-store"
            className="btn-luxe inline-flex min-h-11 shrink-0 items-center rounded-full px-5 py-3 text-sm font-bold"
          >
            Go to My Store
          </Link>
        </div>
      ) : (
        <div className="glass-light mb-6 flex flex-wrap items-center gap-3 rounded-2xl px-4 py-3 text-sm text-[#f2f5dc]">
          <span className="flex items-center gap-2">
            <Store className="h-4 w-4 shrink-0" />
            This product will be sold from
          </span>
          {stores.length > 1 ? (
            <select
              aria-label="Store for this product"
              value={store._id}
              onChange={(e) => setSelectedStoreId(e.target.value)}
              className="min-h-11 rounded-full border border-[#c9a227]/50 bg-[#0d4a34] px-4 py-2 font-bold text-[#f2f5dc] outline-none focus:border-[#a3e635]"
            >
              {stores.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name}
                </option>
              ))}
            </select>
          ) : (
            <strong>{store.name}</strong>
          )}
        </div>
      )}

      <Card className="bg-gradient-to-br! from-[#0d4a34]! via-[#14503a]! to-[#1a6b4a]! border-[#c9a227]/40! tilt-card max-w-3xl transition duration-500 hover:-translate-y-0.5 hover:glow-lime focus-within:glow-lime">
        <form
          onSubmit={handleSubmit((v) => createProduct.mutate(v))}
          className="grid gap-4 sm:grid-cols-2"
        >
          <div className="sm:col-span-2">
            <Field label="Product photo" error={errors.image?.message}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                {shownImage ? (
                  <SafeImage src={shownImage} alt="Product preview" width={96} height={96} unoptimized
                    className="h-24 w-24 shrink-0 rounded-3xl object-cover" />
                ) : (
                  <span className="flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-[#0d4a34] to-[#1a6b4a] text-[#f2c230]">
                    <ImagePlus className="h-8 w-8" />
                  </span>
                )}
                <div className="flex-1">
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFile(e.target.files?.[0])}
                  />
                  <Button type="button" variant="outline" disabled={uploading}
                    onClick={() => fileRef.current?.click()}>
                    <Upload className="h-4 w-4" />
                    {uploading ? "Uploading…" : "Upload photo"}
                  </Button>
                  <p className="mt-2 text-xs text-[#b9d99a]">
                    JPG or PNG, up to 5 MB. Or paste an image URL below.
                  </p>
                </div>
              </div>
            </Field>
            <input
              {...register("image")}
              className={`${inputClass} mt-3`}
              placeholder="Image URL — filled automatically after upload, or paste your own"
              onChange={(e) => {
                register("image").onChange(e);
                setPreview("");
              }}
            />
          </div>

          <Field label="Product name" error={errors.name?.message}>
            <input {...register("name")} className={inputClass} placeholder="e.g. Fresh Tomato" />
          </Field>
          <Field label="Category" error={errors.category?.message}>
            <select {...register("category")} className={inputClass}>
              <option value="">
                {categoriesQuery.isLoading ? "Loading categories…" : "Choose a category"}
              </option>
              {(categoriesQuery.data ?? []).map((c) => (
                <option key={c._id} value={c.name}>{c.name}</option>
              ))}
            </select>
            {categoriesQuery.isError && (
              <span className="mt-1.5 flex items-center gap-2 text-xs font-medium text-red-300">
                Categories could not be loaded.
                <button type="button" onClick={() => categoriesQuery.refetch()} className="font-bold underline underline-offset-2">
                  Retry
                </button>
              </span>
            )}
          </Field>

          <div className="sm:col-span-2">
            <Field label="Description" error={errors.description?.message}>
              <textarea {...register("description")} rows={3} className={inputClass}
                placeholder="Freshness, source, how customers can use it…" />
            </Field>
          </div>

          <Field label="Price (৳)" error={errors.price?.message}>
            <input {...register("price")} type="number" min="0" step="any" className={inputClass} placeholder="120" />
          </Field>
          <Field label="Discounted price (৳, optional)" error={errors.discountedPrice?.message}>
            <input {...register("discountedPrice")} type="number" min="0" step="any" className={inputClass}
              placeholder="Leave empty for no discount" />
          </Field>

          <Field label="Unit" error={errors.unit?.message}>
            <select {...register("unit")} className={inputClass}>
              {UNIT_OPTIONS.map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
              <option value="custom">Custom unit…</option>
            </select>
          </Field>
          {unit === "custom" ? (
            <Field label="Custom unit" error={errors.customUnit?.message}>
              <input {...register("customUnit")} className={inputClass} placeholder="e.g. 2 kg / 1 basket" />
            </Field>
          ) : (
            <Field label="Stock quantity" error={errors.stock?.message}>
              <input {...register("stock")} type="number" min="0" step="1" className={inputClass} placeholder="50" />
            </Field>
          )}
          {unit === "custom" && (
            <Field label="Stock quantity" error={errors.stock?.message}>
              <input {...register("stock")} type="number" min="0" step="1" className={inputClass} placeholder="50" />
            </Field>
          )}

          <label className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-2xl px-2 text-sm font-medium text-[#cfe3b8] transition hover:bg-[#365314]/40 sm:col-span-2">
            <input {...register("isFeatured")} type="checkbox" className="h-5 w-5 shrink-0 accent-[#0B3D2E]" />
            Feature this product on the GreenBasket home page
          </label>

          <div className="flex flex-wrap gap-3 sm:col-span-2">
            <Button type="submit" disabled={!store || uploading || createProduct.isPending}>
              {createProduct.isPending ? "Adding…" : "Add product"}
            </Button>
            <Link
              href="/dashboard/manager/my-store"
              className="btn-shine glass-light relative inline-flex min-h-11 items-center justify-center overflow-hidden rounded-full px-5 py-3 text-sm font-bold text-[#d9f99d] shadow-card transition duration-300 outline-none hover:-translate-y-0.5 hover:scale-[1.02] hover:border-[#a3e635] hover:glow-lime focus-visible:ring-4 focus-visible:ring-[#e3b341]/60 active:scale-95"
            >
              Back to My Store
            </Link>
          </div>
          {!store && (
            <p className="text-sm text-[#f2c230] sm:col-span-2">
              The Add product button unlocks after you create your store.
            </p>
          )}
        </form>
      </Card>
    </motion.div>
  );
}
