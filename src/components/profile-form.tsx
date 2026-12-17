"use client";

import Image from "next/image";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiGet, apiPatch } from "@/lib/api";
import type { SessionUser } from "@/lib/types";
import { Button, Card, Field, inputClass, LoadingBlock, PageHeader } from "./ui";

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  image: z.string().url("Enter a valid photo URL").or(z.literal("")),
  phone: z.string().optional(),
  address: z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

export default function ProfileForm({ subtitle }: { subtitle: string }) {
  const qc = useQueryClient();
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
    onSuccess: () => {
      toast.success("Profile updated");
      qc.invalidateQueries({ queryKey: ["profile"] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Update failed"),
  });

  if (isLoading) return <LoadingBlock label="Loading your profile…" />;

  const image = watch("image");

  return (
    <div>
      <PageHeader title="My Profile" subtitle={subtitle} />
      {isError && (
        <p className="mb-4 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
          We could not load your saved profile from the server. You can still
          fill the form and save.
        </p>
      )}
      <Card className="max-w-2xl">
        <div className="mb-6 flex items-center gap-4">
          {image ? (
            <Image
              src={image}
              alt="Profile photo"
              width={72}
              height={72}
              className="h-18 w-18 rounded-full object-cover"
              unoptimized
            />
          ) : (
            <span className="flex h-18 w-18 items-center justify-center rounded-full bg-leaf-600 text-2xl font-bold text-white">
              {(profile?.name || "G").charAt(0).toUpperCase()}
            </span>
          )}
          <div>
            <p className="font-display text-lg font-semibold text-leaf-900">
              {profile?.name || "GreenBasket user"}
            </p>
            <p className="text-sm text-stone-500">{profile?.email}</p>
            <p className="mt-0.5 text-xs font-semibold tracking-wide text-leaf-600 uppercase">
              {profile?.role === "manager" ? "Store Manager" : profile?.role}
              {profile?.status && profile.status !== "active" ? ` · ${profile.status}` : ""}
            </p>
          </div>
        </div>
        <form
          onSubmit={handleSubmit((v) => mutation.mutate(v))}
          className="grid gap-4 sm:grid-cols-2"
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
