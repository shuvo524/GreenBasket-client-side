"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiGet, apiPatch } from "@/lib/api";
import type { SessionUser } from "@/lib/types";
import { Button, Card, Field, inputClass, LoadingBlock, PageHeader } from "./ui";
import SafeImage from "./safe-image";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  image: z.string().url("Enter a valid photo URL").or(z.literal("")),
  phone: z.string().optional(),
  address: z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

export default function ProfileForm({ subtitle }: { subtitle: string }) {
  const qc = useQueryClient();
  const router = useRouter();
  const { data: profile, isLoading, isError } = useQuery({
    queryKey: ["profile"],
    queryFn: () => apiGet<SessionUser>("/api/profile"),
  });

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", image: "", phone: "", address: "" },
  });

  useEffect(() => {
    if (profile) {
      reset({
        name: profile.name || "",
        image: profile.image || "",
        phone: profile.phone || "",
        address: profile.address || "",
      });
    }
  }, [profile, reset]);

  const mutation = useMutation({
    mutationFn: (values: FormValues) => apiPatch<SessionUser>("/api/profile", values),
    onSuccess: async () => {
      toast.success("Profile updated");
      qc.invalidateQueries({ queryKey: ["profile"] });
      // Refresh the Better Auth session so navbar/sidebar show the new
      // name and photo immediately, without a manual reload.
      await authClient.getSession().catch(() => undefined);
      router.refresh();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Update failed"),
  });

  if (isLoading) return <LoadingBlock label="Loading your profile…" />;

  const image = watch("image");

  return (
    <div>
      <PageHeader title="My Profile" subtitle={subtitle} />
      {isError && (
        <p className="glass-light mb-4 rounded-[1.25rem] border-[#e3b341]/70 px-4 py-3 text-sm text-[#f2c230]">
          We could not load your saved profile from the server. You can still
          fill the form and save.
        </p>
      )}
      <Card className="bg-gradient-to-br! from-[#0d4a34]! via-[#14503a]! to-[#1a6b4a]! border-[#c9a227]/40! relative max-w-2xl overflow-hidden before:absolute before:inset-x-0 before:top-0 before:h-1.5 before:bg-gradient-to-r before:from-[#0b3d2e] before:via-[#e3b341] before:to-[#a3e635]">
        <div aria-hidden className="animate-blob pointer-events-none absolute -top-16 -right-16 h-44 w-44 bg-[#a3e635]/25 blur-3xl" />
        <div className="relative mb-6 flex flex-wrap items-center gap-4">
          {image ? (
            <SafeImage
              src={image}
              alt="Profile photo"
              width={72}
              height={72}
              className="animate-float-y glow-lime relative h-18 w-18 rounded-full object-cover ring-2 ring-[#a3e635]"
              unoptimized
            />
          ) : (
            <span className="animate-float-y glow-lime relative flex h-18 w-18 items-center justify-center rounded-full bg-gradient-to-br from-[#14503a] via-[#1a6b4a] to-[#65a30d] font-display text-3xl font-semibold text-[#f6d365] ring-2 ring-[#e3b341]">
              {(profile?.name || "G").charAt(0).toUpperCase()}
            </span>
          )}
          <div>
            <p className="font-display text-2xl font-semibold tracking-tight text-[#f2f5dc]">
              {profile?.name || "GreenBasket user"}
            </p>
            <p className="text-sm text-[#cfe3b8]">{profile?.email}</p>
            <p className="glass-light mt-2 inline-flex rounded-full px-3 py-1 text-[11px] font-bold tracking-[0.22em] text-[#f2c230] uppercase">
              {profile?.role === "manager" ? "Store Manager" : profile?.role}
              {profile?.status && profile.status !== "active" ? ` · ${profile.status}` : ""}
            </p>
          </div>
        </div>
        <form
          onSubmit={handleSubmit((v) => mutation.mutate(v))}
          className="relative grid gap-4 sm:grid-cols-2"
        >
          <Field label="Full name" error={errors.name?.message}>
            <input {...register("name")} className={inputClass} placeholder="Your name" />
          </Field>
          <Field label="Phone number" error={errors.phone?.message}>
            <input {...register("phone")} className={inputClass} placeholder="01XXXXXXXXX" />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Photo URL" error={errors.image?.message}>
              <input {...register("image")} className={inputClass} placeholder="https://…" />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Address" error={errors.address?.message}>
              <textarea
                {...register("address")}
                rows={3}
                className={inputClass}
                placeholder="House, road, area, city"
              />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? "Saving…" : "Save changes"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
