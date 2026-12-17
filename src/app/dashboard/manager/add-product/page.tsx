"use client";

import Image from "next/image";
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
import { Button, Card, Field, inputClass, LoadingBlock, PageHeader } from "@/components/ui";

const UNIT_OPTIONS = [
  "1 kg", "500 g", "250 g", "100 g", "1 litre", "500 ml", "1 piece",
  "1 dozen", "12 pieces", "1 pack", "1 bundle", "1 box",
];

const schema = z
  .object({
    name: z.string().min(2, "Product name is required"),
    description: z.string().optional(),
    category: z.string().min(1, "Choose a category"),
    image: z.string().min(1, "Upload a photo or paste an image URL"),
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
    queryKey: ["manager-store"],
    queryFn: () => apiGet<StoreType | null>("/api/manager/store"),
  });
  const store = storeQuery.data ?? null;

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
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Image is too large (max 10 MB)");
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
        toast.error(
          e instanceof Error
            ? `${e.message} — you can paste an image URL instead.`
            : "Upload failed — you can paste an image URL instead.",
        );
      } finally {
        setUploading(false);
      }
    };
    reader.onerror = () => toast.error("Could not read that file");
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

  const shownImage = preview || imageUrl;

  return (
    <div>
      <PageHeader
        title="Add product"
        subtitle="Add a new grocery item to your store for customers to order."
      />

      {!store ? (
        <div className="mb-6 flex flex-col items-start gap-4 rounded-3xl border border-amber-200 bg-amber-50 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-amber-600" />
            <div>
              <h2 className="font-display text-lg font-semibold text-amber-900">Create your store first</h2>
              <p className="mt-1 max-w-xl text-sm text-amber-800">
                Products belong to a store, and you do not have one yet. Create your store,
                then come back here to add products.
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/manager/my-store"
            className="shrink-0 rounded-full bg-leaf-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-leaf-700"
          >
            Go to My Store
          </Link>
        </div>
      ) : (
        <p className="mb-6 flex items-center gap-2 rounded-2xl bg-leaf-50 px-4 py-3 text-sm text-leaf-800">
          <Store className="h-4 w-4 shrink-0" />
          This product will be sold from <strong>{store.name}</strong>.
        </p>
      )}

      <Card className="max-w-3xl">
        <form
          onSubmit={handleSubmit((v) => createProduct.mutate(v))}
          className="grid gap-4 sm:grid-cols-2"
        >
          <div className="sm:col-span-2">
            <Field label="Product photo" error={errors.image?.message}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                {shownImage ? (
                  <Image src={shownImage} alt="Product preview" width={96} height={96} unoptimized
                    className="h-24 w-24 shrink-0 rounded-3xl object-cover" />
                ) : (
                  <span className="flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl bg-leaf-50 text-leaf-500">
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
                  <p className="mt-2 text-xs text-stone-400">
                    JPG or PNG, up to 10 MB. Or paste an image URL below.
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

          <label className="flex items-center gap-2 text-sm font-medium text-stone-700 sm:col-span-2">
            <input {...register("isFeatured")} type="checkbox" className="h-4 w-4 accent-leaf-600" />
            Feature this product on the GreenBasket home page
          </label>

          <div className="flex flex-wrap gap-3 sm:col-span-2">
            <Button type="submit" disabled={!store || uploading || createProduct.isPending}>
              {createProduct.isPending ? "Adding…" : "Add product"}
            </Button>
            <Link
              href="/dashboard/manager/my-store"
              className="inline-flex items-center justify-center rounded-full border border-leaf-600 bg-white px-5 py-2.5 text-sm font-semibold text-leaf-700 transition hover:bg-leaf-50"
            >
              Back to My Store
            </Link>
          </div>
          {!store && (
            <p className="text-sm text-amber-700 sm:col-span-2">
              The Add product button unlocks after you create your store.
            </p>
          )}
        </form>
      </Card>
    </div>
  );
}
