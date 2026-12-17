"use client";

import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, MapPin, Phone, Store, UserRound } from "lucide-react";
import { apiGet } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Store as StoreType } from "@/lib/types";
import { EmptyState, PageHeader, Skeleton } from "@/components/ui";

export default function AdminStoresPage() {
  const storesQuery = useQuery({
    queryKey: ["admin-stores"],
    queryFn: () => apiGet<StoreType[]>("/api/admin/stores"),
  });

  const stores = storesQuery.data ?? [];

  return (
    <div>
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
        <EmptyState
          title="Could not load stores"
          message={storesQuery.error instanceof Error ? storesQuery.error.message : "Please try again in a moment."}
        />
      ) : stores.length === 0 ? (
        <EmptyState
          title="No stores yet"
          message="When a store manager creates their store, it will appear here."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {stores.map((store) => (
            <article
              key={store._id}
              className="flex flex-col overflow-hidden rounded-3xl border border-leaf-100 bg-white shadow-sm"
            >
              {store.image ? (
                <Image src={store.image} alt={store.name} width={640} height={360} unoptimized
                  className="h-40 w-full object-cover" />
              ) : (
                <div className="flex h-40 w-full items-center justify-center bg-leaf-50 text-leaf-500">
                  <Store className="h-12 w-12" />
                </div>
              )}
              <div className="flex flex-1 flex-col p-5">
                <h2 className="font-display text-xl font-semibold text-leaf-900">{store.name}</h2>
                {store.description && (
                  <p className="mt-1 line-clamp-2 text-sm text-stone-500">{store.description}</p>
                )}
                <ul className="mt-4 space-y-1.5 text-sm text-stone-600">
                  {store.managerName && (
                    <li className="flex items-center gap-2">
                      <UserRound className="h-4 w-4 shrink-0 text-leaf-600" />
                      Managed by {store.managerName}
                    </li>
                  )}
                  {store.address && (
                    <li className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 shrink-0 text-leaf-600" />{store.address}
                    </li>
                  )}
                  {store.phone && (
                    <li className="flex items-center gap-2">
                      <Phone className="h-4 w-4 shrink-0 text-leaf-600" />{store.phone}
                    </li>
                  )}
                  <li className="flex items-center gap-2 text-stone-400">
                    <CalendarDays className="h-4 w-4 shrink-0" />
                    Opened {formatDate(store.createdAt)}
                  </li>
                </ul>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
