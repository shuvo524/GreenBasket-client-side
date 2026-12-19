"use client";

import { motion } from "motion/react";

import SafeImage from "@/components/safe-image";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, MapPin, Phone, Store, UserRound } from "lucide-react";
import { apiGet } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Store as StoreType } from "@/lib/types";
import { EmptyState, ErrorState, PageHeader, Skeleton } from "@/components/ui";

export default function AdminStoresPage() {
  const storesQuery = useQuery({
    queryKey: ["admin-stores"],
    queryFn: () => apiGet<StoreType[]>("/api/admin/stores"),
  });

  const stores = storesQuery.data ?? [];

  return (
    <motion.div
      initial={{ y: 20, scale: 0.995 }}
      animate={{ y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
      className="min-w-0"
    >
      <PageHeader
        title="Stores"
        subtitle={
          stores.length > 0
            ? `${stores.length} store${stores.length === 1 ? "" : "s"} selling on GreenBasket.`
            : "Every store selling on GreenBasket."
        }
      />

      {storesQuery.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-72" />)}
        </div>
      ) : storesQuery.isError ? (
        <ErrorState
          title="Could not load stores"
          message={storesQuery.error instanceof Error ? storesQuery.error.message : "Please try again in a moment."}
          onRetry={() => storesQuery.refetch()}
        />
      ) : stores.length === 0 ? (
        <EmptyState
          title="No stores yet"
          message="When a store manager creates their store, it will appear here."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {stores.map((store, i) => (
            <motion.article
              key={store._id}
              initial={{ y: 26 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4, delay: (i % 3) * 0.07 }}
              className="gradient-border tilt-card group flex flex-col overflow-hidden rounded-[1.75rem] shadow-card transition duration-500 hover:-translate-y-1.5 hover:rotate-[0.4deg] hover:glow-lime [&_img]:transition [&_img]:duration-700 group-hover:[&_img]:scale-105"
            >
              {store.image ? (
                <SafeImage src={store.image} alt={store.name} width={640} height={360} unoptimized
                  className="h-40 w-full object-cover" />
              ) : (
                <div className="flex h-40 w-full items-center justify-center bg-gradient-to-br from-[#0d4a34] to-[#1a6b4a] text-[#f2c230]">
                  <Store className="h-12 w-12" />
                </div>
              )}
              <div className="flex flex-1 flex-col p-5">
                <h2 className="font-display text-2xl font-semibold tracking-tight text-[#f2f5dc]">{store.name}</h2>
                {store.description && (
                  <p className="mt-1 line-clamp-2 text-sm text-[#cfe3b8]">{store.description}</p>
                )}
                <ul className="mt-4 space-y-1.5 text-sm text-[#cfe3b8]">
                  {store.managerName && (
                    <li className="flex items-center gap-2">
                      <UserRound className="h-4 w-4 shrink-0 text-[#f2c230]" />
                      Managed by {store.managerName}
                    </li>
                  )}
                  {store.address && (
                    <li className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 shrink-0 text-[#f2c230]" />{store.address}
                    </li>
                  )}
                  {store.phone && (
                    <li className="flex items-center gap-2">
                      <Phone className="h-4 w-4 shrink-0 text-[#f2c230]" />{store.phone}
                    </li>
                  )}
                  <li className="flex items-center gap-2 text-[#b9d99a]">
                    <CalendarDays className="h-4 w-4 shrink-0" />
                    Opened {formatDate(store.createdAt)}
                  </li>
                </ul>
              </div>
            </motion.article>
          ))}
        </div>
      )}
    </motion.div>
  );
}
