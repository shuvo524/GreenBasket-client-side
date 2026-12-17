"use client";

import Image from "next/image";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Search } from "lucide-react";
import { apiGet, apiPatch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { ManagerUser } from "@/lib/types";
import { Badge, Button, Card, EmptyState, LoadingBlock, PageHeader } from "@/components/ui";

interface ManagerRow extends ManagerUser {
  storeName?: string;
}

export default function AdminManagersPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");

  const managersQuery = useQuery({
    queryKey: ["admin-managers"],
    queryFn: () => apiGet<ManagerRow[]>("/api/admin/managers"),
  });

  const toggleStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "active" | "deactivated" }) =>
      apiPatch(`/api/admin/managers/${id}/status`, { status }),
    onSuccess: (_data, variables) => {
      toast.success(
        variables.status === "active"
          ? "Store manager activated"
          : "Store manager deactivated — they can no longer use manager tools",
      );
      qc.invalidateQueries({ queryKey: ["admin-managers"] });
      qc.invalidateQueries({ queryKey: ["admin-stats"] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not update manager"),
  });

  const managers = managersQuery.data ?? [];
  const query = search.trim().toLowerCase();
  const visible = query
    ? managers.filter((m) =>
        [m.name, m.email, m.storeName || ""].some((field) =>
          field.toLowerCase().includes(query),
        ),
      )
    : managers;

  return (
    <div>
      <PageHeader
        title="Store managers"
        subtitle="Everyone who registered to sell on GreenBasket. Deactivated managers cannot use manager tools."
      />

      <div className="relative mb-5 max-w-md">
        <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-stone-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, email or store…"
          className="w-full rounded-full border border-stone-300 bg-white py-2.5 pr-4 pl-11 text-sm outline-none transition focus:border-leaf-500 focus:ring-2 focus:ring-leaf-200"
        />
      </div>

      {managersQuery.isLoading ? (
        <LoadingBlock label="Loading store managers…" />
      ) : managersQuery.isError ? (
        <EmptyState
          title="Could not load store managers"
          message={managersQuery.error instanceof Error ? managersQuery.error.message : "Please try again in a moment."}
        />
      ) : visible.length === 0 ? (
        <EmptyState
          title={managers.length === 0 ? "No store managers yet" : "No managers match your search"}
          message={
            managers.length === 0
              ? "When someone registers as a store manager, they will appear here."
              : "Try a different name, email or store name."
          }
        />
      ) : (
        <Card className="!p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="border-b border-leaf-100 text-xs tracking-wide text-stone-400 uppercase">
                  <th className="px-5 py-3 font-semibold">Manager</th>
                  <th className="px-4 py-3 font-semibold">Store</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Joined</th>
                  <th className="px-5 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((manager) => {
                  const id = String(manager.id || manager._id || "");
                  const isActive = manager.status !== "deactivated";
                  return (
                    <tr key={id} className="border-b border-stone-100 last:border-0">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          {manager.image ? (
                            <Image src={manager.image} alt={manager.name} width={44} height={44} unoptimized
                              className="h-11 w-11 shrink-0 rounded-full object-cover" />
                          ) : (
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-leaf-600 font-bold text-white">
                              {manager.name.charAt(0).toUpperCase()}
                            </span>
                          )}
                          <div>
                            <p className="font-semibold text-leaf-900">{manager.name}</p>
                            <p className="text-xs text-stone-400">{manager.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-stone-600">
                        {manager.storeName || <span className="text-stone-400">No store yet</span>}
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone={isActive ? "active" : "deactivated"}>
                          {isActive ? "Active" : "Deactivated"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-stone-500">{formatDate(manager.createdAt)}</td>
                      <td className="px-5 py-3 text-right">
                        {isActive ? (
                          <Button
                            variant="danger" className="!px-4 !py-1.5"
                            disabled={toggleStatus.isPending}
                            onClick={() => {
                              if (window.confirm(
                                `Deactivate ${manager.name}? They will immediately lose access to manager tools.`,
                              )) {
                                toggleStatus.mutate({ id, status: "deactivated" });
                              }
                            }}
                          >
                            Deactivate
                          </Button>
                        ) : (
                          <Button
                            variant="primary" className="!px-4 !py-1.5"
                            disabled={toggleStatus.isPending}
                            onClick={() => {
                              if (window.confirm(`Activate ${manager.name} again?`)) {
                                toggleStatus.mutate({ id, status: "active" });
                              }
                            }}
                          >
                            Activate
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
