"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api";
import { formatDateTime, money } from "@/lib/format";
import type { Transaction } from "@/lib/types";
import { Badge, Card, EmptyState, LoadingBlock, PageHeader } from "@/components/ui";

const TABS = ["All", "Paid", "Unpaid"] as const;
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
  const totalShown = transactions.reduce((sum, t) => sum + (t.amount || 0), 0);

  return (
    <div>
      <PageHeader
        title="Transactions"
        subtitle="Every payment recorded on GreenBasket — Stripe card payments and cash on delivery."
      />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        {TABS.map((value) => (
          <button
            key={value}
            onClick={() => setTab(value)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              tab === value
                ? "bg-leaf-600 text-white shadow-sm"
                : "border border-leaf-200 bg-white text-leaf-800 hover:bg-leaf-50"
            }`}
          >
            {value}
          </button>
        ))}
        {!transactionsQuery.isLoading && transactions.length > 0 && (
          <span className="ml-auto text-sm text-stone-500">
            {transactions.length} shown · total {money(totalShown)}
          </span>
        )}
      </div>

      {transactionsQuery.isLoading ? (
        <LoadingBlock label="Loading transactions…" />
      ) : transactionsQuery.isError ? (
        <EmptyState
          title="Could not load transactions"
          message={transactionsQuery.error instanceof Error ? transactionsQuery.error.message : "Please try again in a moment."}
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
        <Card className="!p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead>
                <tr className="border-b border-leaf-100 text-xs tracking-wide text-stone-400 uppercase">
                  <th className="px-5 py-3 font-semibold">Transaction ID</th>
                  <th className="px-4 py-3 font-semibold">Order</th>
                  <th className="px-4 py-3 font-semibold">Customer</th>
                  <th className="px-4 py-3 font-semibold">Amount</th>
                  <th className="px-4 py-3 font-semibold">Method</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Date &amp; time</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((transaction) => (
                  <tr key={transaction._id} className="border-b border-stone-100 last:border-0">
                    <td className="max-w-52 truncate px-5 py-3 font-mono text-xs text-stone-600" title={transaction.transactionId}>
                      {transaction.transactionId}
                    </td>
                    <td className="px-4 py-3 font-semibold text-leaf-800">{transaction.orderNumber}</td>
                    <td className="px-4 py-3">
                      <p className="text-stone-700">{transaction.customerName || "—"}</p>
                      {transaction.customerEmail && (
                        <p className="text-xs text-stone-400">{transaction.customerEmail}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 font-semibold">{money(transaction.amount)}</td>
                    <td className="px-4 py-3 text-stone-600">
                      {transaction.method === "COD" ? "Cash on Delivery" : transaction.method}
                    </td>
                    <td className="px-4 py-3"><Badge tone={transaction.status}>{transaction.status}</Badge></td>
                    <td className="px-5 py-3 whitespace-nowrap text-stone-500">
                      {formatDateTime(transaction.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
