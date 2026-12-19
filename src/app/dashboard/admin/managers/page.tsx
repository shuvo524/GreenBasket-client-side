"use client";

import { motion } from "motion/react";
import { confirmDialog } from "@/components/confirm-dialog";

import SafeImage from "@/components/safe-image";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Search } from "lucide-react";
import { apiGet, apiPatch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { ManagerUser } from "@/lib/types";
import { Badge, Button, Card, EmptyState, ErrorState, PageHeader, Skeleton } from "@/components/ui";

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
    <motion.div
      initial={{ y: 20, scale: 0.995 }}
      animate={{ y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
      className="min-w-0"
    >
      <PageHeader
        title="Store managers"
        subtitle="Everyone who registered to sell on GreenBasket. Deactivated managers cannot use manager tools."
      />

      <div className="group relative mb-5 max-w-md">
        <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#b9d99a] transition duration-300 group-focus-within:scale-125 group-focus-within:text-[#65a30d]" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, email or store…"
          className="min-h-12 w-full rounded-full border border-[#c9a227]/40 bg-[#0d4a34]/85 backdrop-blur py-3 pr-4 pl-11 transition duration-300 hover:border-[#a3e635] focus:-translate-y-px text-sm outline-none transition focus:border-[#a3e635] focus:ring-4 focus:ring-[#a3e635]/30"
        />
      </div>

      {managersQuery.isLoading ? (
        <div className="grid gap-3" role="status" aria-label="Loading store managers">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-[4.5rem]" />)}</div>
      ) : managersQuery.isError ? (
        <ErrorState
          title="Could not load store managers"
          message={managersQuery.error instanceof Error ? managersQuery.error.message : "Please try again in a moment."}
          onRetry={() => managersQuery.refetch()}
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
        <Card className="bg-gradient-to-br! from-[#0d4a34]! via-[#14503a]! to-[#1a6b4a]! border-[#c9a227]/40! p-0!">
          <div tabIndex={0} aria-label="Scrollable table" className="glass-light ring-1 ring-[#c9a227]/40 max-w-full overflow-x-auto overscroll-x-contain rounded-[1.5rem] p-1 pb-2 [scrollbar-width:thin] [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#c9a227]/70 [&_tbody_tr]:transition [&_tbody_tr:hover]:bg-[#365314]/40 [&_thead_th]:bg-gradient-to-r [&_thead_th]:from-[#0d4a34] [&_thead_th]:via-[#14503a] [&_thead_th]:to-[#65a30d]/70">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#c9a227]/35 bg-[#0d4a34] text-[11px] tracking-[0.16em] text-[#f2c230] uppercase">
                  <th scope="col" className="px-5 py-3 font-semibold">Manager</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Store</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Joined</th>
                  <th scope="col" className="px-5 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((manager) => {
                  const id = String(manager.id || manager._id || "");
                  const isActive = manager.status !== "deactivated";
                  return (
                    <tr key={id} className="border-b border-[#c9a227]/20 transition-colors last:border-0 hover:bg-[#0d4a34]/80">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          {manager.image ? (
                            <SafeImage src={manager.image} alt="" width={44} height={44} unoptimized
                              className="h-11 w-11 shrink-0 rounded-full object-cover" />
                          ) : (
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#14503A] to-[#65A30D] font-bold text-white shadow-card ring-1 ring-[#E3B341]/60">
                              {manager.name.charAt(0).toUpperCase()}
                            </span>
                          )}
                          <div>
                            <p className="font-semibold text-[#f2f5dc]">{manager.name}</p>
                            <p className="text-xs text-[#b9d99a]">{manager.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[#cfe3b8]">
                        {manager.storeName || <span className="text-[#b9d99a]">No store yet</span>}
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone={isActive ? "active" : "deactivated"}>
                          {isActive ? "Active" : "Deactivated"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-[#cfe3b8]">{formatDate(manager.createdAt)}</td>
                      <td className="px-5 py-3 text-right">
                        {isActive ? (
                          <Button
                            variant="danger" className="!px-4 !min-h-11 !py-2"
                            disabled={toggleStatus.isPending}
                            onClick={async () => {
                              if (await confirmDialog({ title: "Deactivate manager", message: `Deactivate ${manager.name}? They will immediately lose access to manager tools.`, confirmText: "Yes, deactivate", danger: true })) {
                                toggleStatus.mutate({ id, status: "deactivated" });
                              }
                            }}
                          >
                            Deactivate
                          </Button>
                        ) : (
                          <Button
                            variant="primary" className="!px-4 !min-h-11 !py-2"
                            disabled={toggleStatus.isPending}
                            onClick={async () => {
                              if (await confirmDialog({ title: "Activate manager", message: `Activate ${manager.name} again?`, confirmText: "Yes, activate" })) {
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
    </motion.div>
  );
}
