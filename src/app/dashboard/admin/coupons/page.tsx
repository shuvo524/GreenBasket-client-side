"use client";

import { motion } from "motion/react";
import { confirmDialog } from "@/components/confirm-dialog";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Pencil, TicketPercent, Trash2 } from "lucide-react";
import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api";
import { formatDate, money } from "@/lib/format";
import { Badge, Button, Card, EmptyState, ErrorState, Field, inputClass, Modal, Skeleton, PageHeader } from "@/components/ui";

/** Server coupon shape (admin.js): discountType / discountValue. */
interface CouponRow {
  _id: string;
  code: string;
  discountType: "percent" | "flat";
  discountValue: number;
  minOrder?: number;
  maxDiscount?: number;
  expiresAt?: string | null;
  usageLimit?: number;
  usedCount?: number;
  isActive?: boolean;
  createdAt?: string;
}

const schema = z
  .object({
    code: z.string().min(3, "Code must be at least 3 characters"),
    discountType: z.enum(["percent", "flat"]),
    discountValue: z.string().refine((v) => Number(v) > 0, "Discount value must be greater than 0"),
    minOrder: z.string().optional(),
    maxDiscount: z.string().optional(),
    expiresAt: z.string().optional(),
    usageLimit: z.string().optional(),
    isActive: z.boolean(),
  })
  .refine(
    (v) => v.discountType !== "percent" || Number(v.discountValue) <= 90,
    { message: "Percent discount cannot exceed 90%", path: ["discountValue"] },
  );
type FormValues = z.infer<typeof schema>;

const emptyValues: FormValues = {
  code: "", discountType: "percent", discountValue: "", minOrder: "",
  maxDiscount: "", expiresAt: "", usageLimit: "", isActive: true,
};

function toPayload(values: FormValues) {
  return {
    code: values.code.trim().toUpperCase(),
    discountType: values.discountType,
    discountValue: Number(values.discountValue),
    minOrder: values.minOrder ? Number(values.minOrder) : 0,
    maxDiscount: values.maxDiscount ? Number(values.maxDiscount) : 0,
    expiresAt: values.expiresAt || null,
    usageLimit: values.usageLimit ? Number(values.usageLimit) : 0,
    isActive: values.isActive,
  };
}

function CouponFields({
  register, errors, discountType,
}: {
  register: ReturnType<typeof useForm<FormValues>>["register"];
  errors: ReturnType<typeof useForm<FormValues>>["formState"]["errors"];
  discountType: string;
}) {
  return (
    <>
      <Field label="Coupon code" error={errors.code?.message}>
        <input {...register("code")} className={`${inputClass} uppercase`} placeholder="WELCOME10" />
      </Field>
      <Field label="Discount type" error={errors.discountType?.message}>
        <select {...register("discountType")} className={inputClass}>
          <option value="percent">Percent (%)</option>
          <option value="flat">Flat amount (৳)</option>
        </select>
      </Field>
      <Field
        label={discountType === "percent" ? "Discount percent (%)" : "Discount amount (৳)"}
        error={errors.discountValue?.message}
      >
        <input {...register("discountValue")} type="number" min="0" step="any" className={inputClass}
          placeholder={discountType === "percent" ? "10" : "50"} />
      </Field>
      <Field label="Minimum order (৳)" error={errors.minOrder?.message}>
        <input {...register("minOrder")} type="number" min="0" step="any" className={inputClass} placeholder="0 = no minimum" />
      </Field>
      <Field label="Maximum discount (৳)" error={errors.maxDiscount?.message}>
        <input {...register("maxDiscount")} type="number" min="0" step="any" className={inputClass} placeholder="0 = no cap" />
      </Field>
      <Field label="Usage limit" error={errors.usageLimit?.message}>
        <input {...register("usageLimit")} type="number" min="0" step="1" className={inputClass} placeholder="0 = unlimited" />
      </Field>
      <Field label="Expiry date" error={errors.expiresAt?.message}>
        <input {...register("expiresAt")} type="date" className={inputClass} />
      </Field>
      <label className="flex items-center gap-2 self-end pb-2 text-sm font-medium text-[#cfe3b8]">
        <input {...register("isActive")} type="checkbox" className="h-5 w-5 shrink-0 accent-[#0B3D2E]" />
        Active — customers can use it
      </label>
    </>
  );
}

export default function AdminCouponsPage() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<CouponRow | null>(null);

  const couponsQuery = useQuery({
    queryKey: ["admin-coupons"],
    queryFn: () => apiGet<CouponRow[]>("/api/admin/coupons"),
  });

  const createForm = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: emptyValues,
  });
  const editForm = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: emptyValues,
  });

  useEffect(() => {
    if (editing) {
      editForm.reset({
        code: editing.code,
        discountType: editing.discountType,
        discountValue: String(editing.discountValue),
        minOrder: editing.minOrder ? String(editing.minOrder) : "",
        maxDiscount: editing.maxDiscount ? String(editing.maxDiscount) : "",
        expiresAt: editing.expiresAt ? editing.expiresAt.slice(0, 10) : "",
        usageLimit: editing.usageLimit ? String(editing.usageLimit) : "",
        isActive: editing.isActive !== false,
      });
    }
  }, [editing, editForm]);

  const invalidate = () => qc.invalidateQueries({ queryKey: ["admin-coupons"] });

  const createCoupon = useMutation({
    mutationFn: (values: FormValues) => apiPost<CouponRow>("/api/admin/coupons", toPayload(values)),
    onSuccess: (coupon) => {
      toast.success(`Coupon ${coupon.code} created`);
      createForm.reset(emptyValues);
      invalidate();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not create coupon"),
  });

  const updateCoupon = useMutation({
    mutationFn: (values: FormValues) =>
      apiPatch<CouponRow>(`/api/admin/coupons/${editing?._id}`, toPayload(values)),
    onSuccess: () => {
      toast.success("Coupon updated");
      setEditing(null);
      invalidate();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Update failed"),
  });

  const deleteCoupon = useMutation({
    mutationFn: (id: string) => apiDelete(`/api/admin/coupons/${id}`),
    onSuccess: () => {
      toast.success("Coupon deleted");
      invalidate();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Delete failed"),
  });

  const coupons = couponsQuery.data ?? [];
  const now = Date.now();

  return (
    <motion.div
      initial={{ y: 20, scale: 0.995 }}
      animate={{ y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
      className="min-w-0"
    >
      <PageHeader
        title="Coupons"
        subtitle="Discount codes customers can apply at checkout."
      />

      <Card className="bg-gradient-to-br! from-[#0d4a34]! via-[#14503a]! to-[#1a6b4a]! border-[#c9a227]/40! tilt-card mb-6 transition duration-500 hover:-translate-y-0.5 hover:glow-lime focus-within:glow-lime">
        <h2 className="mb-4 flex items-center gap-2 font-display text-xl font-semibold tracking-tight text-[#f2f5dc]">
          <TicketPercent className="h-5 w-5 text-[#f2c230]" /> Create a coupon
        </h2>
        <form
          onSubmit={createForm.handleSubmit((v) => createCoupon.mutate(v))}
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <CouponFields
            register={createForm.register}
            errors={createForm.formState.errors}
            discountType={createForm.watch("discountType")}
          />
          <div className="sm:col-span-2 xl:col-span-4">
            <Button type="submit" disabled={createCoupon.isPending}>
              {createCoupon.isPending ? "Creating…" : "Create coupon"}
            </Button>
          </div>
        </form>
      </Card>

      {couponsQuery.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" role="status" aria-label="Loading coupons">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-44" />)}</div>
      ) : couponsQuery.isError ? (
        <ErrorState
          title="Could not load coupons"
          message={couponsQuery.error instanceof Error ? couponsQuery.error.message : "Please try again in a moment."}
          onRetry={() => couponsQuery.refetch()}
        />
      ) : coupons.length === 0 ? (
        <EmptyState
          title="No coupons yet"
          message="Create your first coupon above — for example WELCOME10 for 10% off a customer's first order."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {coupons.map((coupon, i) => {
            const expired = !!coupon.expiresAt && new Date(coupon.expiresAt).getTime() < now;
            const usedUp =
              !!coupon.usageLimit && (coupon.usedCount || 0) >= coupon.usageLimit;
            const live = coupon.isActive !== false && !expired && !usedUp;
            return (
              <motion.div key={coupon._id} initial={{ y: 24 }} whileInView={{ y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.4, delay: (i % 3) * 0.07 }} className="flex min-w-0">
              <Card className="bg-gradient-to-br! from-[#0d4a34]! via-[#14503a]! to-[#1a6b4a]! border-[#c9a227]/40! tilt-card flex w-full flex-col transition duration-300 hover:-translate-y-1.5 hover:rotate-[0.4deg] hover:glow-lime">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-lg font-bold tracking-wide text-[#f2f5dc]">
                      {coupon.code}
                    </p>
                    <p className="text-sm font-semibold text-[#f2f5dc]">
                      {coupon.discountType === "percent"
                        ? `${coupon.discountValue}% off`
                        : `${money(coupon.discountValue)} off`}
                      {coupon.maxDiscount ? ` (up to ${money(coupon.maxDiscount)})` : ""}
                    </p>
                  </div>
                  <Badge tone={live ? "active" : "Cancelled"}>
                    {live ? "Active" : expired ? "Expired" : usedUp ? "Used up" : "Inactive"}
                  </Badge>
                </div>
                <ul className="mt-3 flex-1 space-y-1 text-sm text-[#cfe3b8]">
                  <li>
                    Minimum order: {coupon.minOrder ? money(coupon.minOrder) : "None"}
                  </li>
                  <li>
                    Used {coupon.usedCount || 0}
                    {coupon.usageLimit ? ` of ${coupon.usageLimit} times` : " times (unlimited)"}
                  </li>
                  <li>
                    {coupon.expiresAt
                      ? `${expired ? "Expired" : "Expires"} ${formatDate(coupon.expiresAt)}`
                      : "No expiry date"}
                  </li>
                </ul>
                <div className="mt-4 flex gap-2">
                  <Button variant="outline" className="!px-3.5 !min-h-11 !py-2" onClick={() => setEditing(coupon)}>
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </Button>
                  <Button
                    variant="danger" className="!px-3.5 !min-h-11 !py-2"
                    disabled={deleteCoupon.isPending}
                    onClick={async () => {
                      if (await confirmDialog({ title: "Delete coupon", message: `Delete coupon ${coupon.code}? Customers will no longer be able to use it.`, confirmText: "Yes, delete", danger: true })) {
                        deleteCoupon.mutate(coupon._id);
                      }
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </Button>
                </div>
              </Card>
              </motion.div>
            );
          })}
        </div>
      )}

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing ? `Edit coupon ${editing.code}` : "Edit coupon"}
      >
        <form
          onSubmit={editForm.handleSubmit((v) => updateCoupon.mutate(v))}
          className="grid gap-4 sm:grid-cols-2"
        >
          <CouponFields
            register={editForm.register}
            errors={editForm.formState.errors}
            discountType={editForm.watch("discountType")}
          />
          <div className="flex gap-3 sm:col-span-2">
            <Button type="submit" disabled={updateCoupon.isPending}>
              {updateCoupon.isPending ? "Saving…" : "Save changes"}
            </Button>
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
}
