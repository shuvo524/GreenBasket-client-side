"use client";

import { motion } from "motion/react";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api";
import { formatDateTime, money } from "@/lib/format";
import type { Transaction } from "@/lib/types";
import { Badge, Card, EmptyState, ErrorState, PageHeader, Skeleton } from "@/components/ui";

const TABS = ["All", "Paid", "Unpaid", "Cancelled"] as const;
type Tab = (typeof TABS)[number];

export default function AdminTransactionsPage() {
  const [tab, setTab] = useState<Tab>("All");

  const transactionsQuery = useQuery({
    queryKey: ["admin-transactions", tab],
    queryFn: () =>
      apiGet<Transaction[]>(
        tab === "All" ? "/api/admin/transactions" : `/api/admin/transactions?status=${tab}`,
      ),
  });

  const transactions = transactionsQuery.data ?? [];
  const totalShown = transactions.filter((t) => t.status === "Paid").reduce((sum, t) => sum + (t.amount || 0), 0);

  return (
    <motion.div
      initial={{ y: 20, scale: 0.995 }}
      animate={{ y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
      className="min-w-0"
    >
      <PageHeader
        title="Transactions"
        subtitle="Every payment recorded on GreenBasket — Stripe card payments and cash on delivery."
      />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        {TABS.map((value) => (
          <button type="button"
            key={value}
            aria-pressed={tab === value}
            onClick={() => setTab(value)}
            className={`min-h-11 rounded-full px-4 py-2.5 text-sm font-semibold transition duration-300 hover:-translate-y-0.5 active:scale-95 ${
              tab === value
                ? "btn-shine relative overflow-hidden bg-gradient-to-r from-[#14503A] via-[#1A6B4A] to-[#2F7D5A] bg-[length:180%_auto] text-[#F7EBC8] shadow-[0_12px_28px_-12px_rgba(20,80,58,0.65),inset_0_1px_0_rgba(255,255,255,0.25)] ring-1 ring-[#C6A15B]/60 hover:bg-right"
                : "border border-[#c9a227]/35 bg-[#0d4a34] text-[#f2f5dc] hover:border-[#C6A15B] hover:bg-[#0d4a34]"
            }`}
          >
            {value}
          </button>
        ))}
        {!transactionsQuery.isLoading && transactions.length > 0 && (
          <span className="ml-auto text-sm text-[#cfe3b8]">
            {transactions.length} shown · paid total {money(totalShown)}
          </span>
        )}
      </div>

      {transactionsQuery.isLoading ? (
        <div className="grid gap-3" role="status" aria-label="Loading transactions">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>
      ) : transactionsQuery.isError ? (
        <ErrorState
          title="Could not load transactions"
          message={transactionsQuery.error instanceof Error ? transactionsQuery.error.message : "Please try again in a moment."}
          onRetry={() => transactionsQuery.refetch()}
        />
      ) : transactions.length === 0 ? (
        <EmptyState
          title={tab === "All" ? "No transactions yet" : `No ${tab.toLowerCase()} transactions`}
          message={
            tab === "All"
              ? "Payments will be recorded here as soon as customers place orders."
              : "Try a different tab to see other transactions."
          }
        />
      ) : (
        <Card className="bg-gradient-to-br! from-[#0d4a34]! via-[#14503a]! to-[#1a6b4a]! border-[#c9a227]/40! p-0!">
          <div tabIndex={0} aria-label="Scrollable table" className="glass-light ring-1 ring-[#c9a227]/40 max-w-full overflow-x-auto overscroll-x-contain rounded-[1.5rem] p-1 pb-2 [scrollbar-width:thin] [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#c9a227]/70 [&_tbody_tr]:transition [&_tbody_tr:hover]:bg-[#365314]/40 [&_thead_th]:bg-gradient-to-r [&_thead_th]:from-[#0d4a34] [&_thead_th]:via-[#14503a] [&_thead_th]:to-[#65a30d]/70">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#c9a227]/35 bg-[#0d4a34] text-[11px] tracking-[0.16em] text-[#f2c230] uppercase">
                  <th scope="col" className="px-5 py-3 font-semibold">Transaction ID</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Order</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Customer</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Amount</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Method</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Date &amp; time</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((transaction) => (
                  <tr key={transaction._id} className="border-b border-[#c9a227]/20 transition-colors last:border-0 hover:bg-[#0d4a34]/80">
                    <td className="max-w-52 truncate px-5 py-3 font-mono text-xs text-[#cfe3b8]" title={transaction.transactionId}>
                      {transaction.transactionId}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#f2f5dc]">{transaction.orderNumber}</td>
                    <td className="px-4 py-3">
                      <p className="text-[#cfe3b8]">{transaction.customerName || "—"}</p>
                      {transaction.customerEmail && (
                        <p className="text-xs text-[#b9d99a]">{transaction.customerEmail}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 font-semibold">{money(transaction.amount)}</td>
                    <td className="px-4 py-3 text-[#cfe3b8]">
                      {transaction.method === "COD" ? "Cash on Delivery" : transaction.method}
                    </td>
                    <td className="px-4 py-3"><Badge tone={transaction.status}>{transaction.status}</Badge></td>
                    <td className="px-5 py-3 whitespace-nowrap text-[#cfe3b8]">
                      {formatDateTime(transaction.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </motion.div>
  );
}
