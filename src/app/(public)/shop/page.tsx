"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { motion } from "motion/react";
import {
  BadgePercent,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Store as StoreIcon,
  X,
} from "lucide-react";
import ProductCard from "@/components/product-card";
import {
  Button,
  EmptyState,
  inputClass,
  ProductGridSkeleton,
} from "@/components/ui";
import { apiGet, apiGetWithMeta } from "@/lib/api";
import type { Category, PaginationMeta, Product } from "@/lib/types";

const PAGE_LIMIT = 12;

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
];

function ShopContent() {
  const searchParams = useSearchParams();

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(searchParams.get("category") || "All");
  const [offers, setOffers] = useState(searchParams.get("offers") === "true");
  const [store, setStore] = useState(searchParams.get("store") || "");
  const [minInput, setMinInput] = useState("");
  const [maxInput, setMaxInput] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  // Debounce the search box so we do not fire a request per keystroke.
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: () => apiGet<Category[]>("/api/categories"),
  });

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (category && category !== "All") params.set("category", category);
    if (store) params.set("store", store);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (offers) params.set("offers", "true");
    params.set("sort", sort);
    params.set("page", String(page));
    params.set("limit", String(PAGE_LIMIT));
    return params.toString();
  }, [search, category, store, minPrice, maxPrice, offers, sort, page]);

  const productsQuery = useQuery({
    queryKey: ["products", "shop", queryString],
    queryFn: async () => {
      const { data, meta } = await apiGetWithMeta<Product[]>(
        `/api/products?${queryString}`,
      );
      return { products: data, meta: meta as PaginationMeta | undefined };
    },
    placeholderData: keepPreviousData,
  });

  const products = productsQuery.data?.products ?? [];
  const meta = productsQuery.data?.meta;
  const total = meta?.total ?? products.length;
  const totalPages = meta?.totalPages ?? 1;

  const hasFilters =
    !!search ||
    category !== "All" ||
    offers ||
    !!store ||
    !!minPrice ||
    !!maxPrice ||
    sort !== "newest";

  function clearFilters() {
    setSearchInput("");
    setSearch("");
    setCategory("All");
    setOffers(false);
    setStore("");
    setMinInput("");
    setMaxInput("");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
    setPage(1);
  }

  function applyPrice(e: React.FormEvent) {
    e.preventDefault();
    const min = minInput.trim();
    const max = maxInput.trim();
    if (min && max && Number(min) > Number(max)) {
      setMinPrice(max);
      setMaxPrice(min);
      setMinInput(max);
      setMaxInput(min);
    } else {
      setMinPrice(min);
      setMaxPrice(max);
    }
    setPage(1);
  }

  const pageNumbers = useMemo(() => {
    const pages: number[] = [];
    const start = Math.max(1, Math.min(page - 2, totalPages - 4));
    for (let p = start; p <= Math.min(totalPages, start + 4); p++) pages.push(p);
    return pages;
  }, [page, totalPages]);

  const pillClass = (active: boolean) =>
    `shrink-0 rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap transition ${
      active
        ? "bg-leaf-600 text-white shadow-sm shadow-leaf-600/25"
        : "border border-leaf-200 bg-white text-stone-600 hover:border-leaf-400 hover:text-leaf-700"
    }`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="mb-8"
      >
        <p className="mb-2 text-xs font-bold tracking-[0.2em] text-leaf-600 uppercase">
          The GreenBasket shop
        </p>
        <h1 className="font-display text-3xl font-semibold text-leaf-900 sm:text-4xl">
          {offers ? "Special Offers" : category !== "All" ? category : "All Groceries"}
        </h1>
        <p className="mt-2 max-w-2xl text-stone-500">
          Fresh produce and daily essentials from our partner stores. Search, filter by
          category and price, and add what you need to your basket.
        </p>
      </motion.div>

      {/* Filter panel */}
      <div className="mb-6 rounded-3xl border border-leaf-100 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <label className="relative flex-1">
            <Search className="absolute top-1/2 left-4 h-4.5 w-4.5 -translate-y-1/2 text-stone-400" />
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search rice, eggs, mangoes, a store name…"
              aria-label="Search products"
              className={`${inputClass} rounded-full py-3 pr-10 pl-11`}
            />
            {searchInput && (
              <button
                onClick={() => setSearchInput("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-3 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-stone-400 hover:bg-stone-100 hover:text-stone-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </label>

          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-sm font-medium text-stone-600">
              <SlidersHorizontal className="h-4 w-4 text-leaf-600" />
              <span className="sr-only">Sort products</span>
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                aria-label="Sort products"
                className="rounded-full border border-stone-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-leaf-500 focus:ring-2 focus:ring-leaf-200"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>

            <button
              onClick={() => {
                setOffers((v) => !v);
                setPage(1);
              }}
              aria-pressed={offers}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition ${
                offers
                  ? "bg-harvest text-white shadow-sm"
                  : "border border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100"
              }`}
            >
              <BadgePercent className="h-4 w-4" /> Offers only
            </button>
          </div>
        </div>

        {/* Category pills */}
        <div className="mt-4 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button
            className={pillClass(category === "All")}
            onClick={() => {
              setCategory("All");
              setPage(1);
            }}
          >
            All Categories
          </button>
          {categoriesQuery.isPending ? (
            <>
              <span className="h-9 w-28 shrink-0 animate-pulse rounded-full bg-leaf-100" />
              <span className="h-9 w-24 shrink-0 animate-pulse rounded-full bg-leaf-100" />
              <span className="h-9 w-32 shrink-0 animate-pulse rounded-full bg-leaf-100" />
            </>
          ) : (
            (categoriesQuery.data ?? []).map((cat) => (
              <button
                key={cat._id}
                className={pillClass(category === cat.name)}
                onClick={() => {
                  setCategory(cat.name);
                  setPage(1);
                }}
              >
                {cat.name}
              </button>
            ))
          )}
        </div>

        {/* Price range + active filter chips */}
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-leaf-50 pt-4">
          <form onSubmit={applyPrice} className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-stone-600">Price (৳)</span>
            <input
              type="number"
              min={0}
              inputMode="numeric"
              value={minInput}
              onChange={(e) => setMinInput(e.target.value)}
              placeholder="Min"
              aria-label="Minimum price"
              className="w-24 rounded-full border border-stone-300 px-3.5 py-2 text-sm outline-none focus:border-leaf-500 focus:ring-2 focus:ring-leaf-200"
            />
            <span className="text-stone-400">–</span>
            <input
              type="number"
              min={0}
              inputMode="numeric"
              value={maxInput}
              onChange={(e) => setMaxInput(e.target.value)}
              placeholder="Max"
              aria-label="Maximum price"
              className="w-24 rounded-full border border-stone-300 px-3.5 py-2 text-sm outline-none focus:border-leaf-500 focus:ring-2 focus:ring-leaf-200"
            />
            <Button type="submit" variant="outline" className="px-4 py-2">
              Apply
            </Button>
          </form>

          {store && (
            <span className="inline-flex items-center gap-2 rounded-full bg-leaf-50 px-3.5 py-1.5 text-xs font-semibold text-leaf-700">
              <StoreIcon className="h-3.5 w-3.5" /> One store only
              <button
                onClick={() => {
                  setStore("");
                  setPage(1);
                }}
                aria-label="Remove store filter"
                className="rounded-full hover:text-leaf-900"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          )}

          {hasFilters && (
            <button
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-leaf-700 hover:text-leaf-900"
            >
              <RotateCcw className="h-4 w-4" /> Clear all filters
            </button>
          )}
        </div>
      </div>

      {/* Result count */}
      <p className="mb-4 text-sm text-stone-500" aria-live="polite">
        {productsQuery.isPending
          ? "Loading products…"
          : productsQuery.isError
            ? "Products could not be loaded."
            : total === 0
              ? "No products match your filters."
              : `Showing ${products.length} of ${total} product${total === 1 ? "" : "s"}${
                  search ? ` for “${search}”` : ""
                }${category !== "All" ? ` in ${category}` : ""}${
                  offers ? " with special offers" : ""
                }`}
        {productsQuery.isFetching && !productsQuery.isPending && (
          <span className="ml-2 text-leaf-600">Updating…</span>
        )}
      </p>

      {/* Results */}
      {productsQuery.isPending ? (
        <ProductGridSkeleton count={8} />
      ) : productsQuery.isError ? (
        <EmptyState
          title="We could not load the shop"
          message="The GreenBasket server may be waking up or temporarily unavailable. Your filters are safe — please try again in a moment."
          action={
            <Button onClick={() => productsQuery.refetch()}>Try Again</Button>
          }
        />
      ) : products.length === 0 ? (
        <EmptyState
          title="Nothing in this basket"
          message="No products match that combination of search and filters. Try a different keyword or clear the filters to see everything."
          action={
            <Button onClick={clearFilters}>
              <RotateCcw className="h-4 w-4" /> Clear Filters
            </Button>
          }
        />
      ) : (
        <div
          className={`grid grid-cols-2 gap-4 transition-opacity md:grid-cols-3 xl:grid-cols-4 ${
            productsQuery.isFetching ? "opacity-60" : ""
          }`}
        >
          {products.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {!productsQuery.isPending && !productsQuery.isError && totalPages > 1 && (
        <nav
          className="mt-10 flex flex-wrap items-center justify-center gap-2"
          aria-label="Product pages"
        >
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="inline-flex items-center gap-1 rounded-full border border-leaf-200 bg-white px-4 py-2 text-sm font-semibold text-leaf-700 transition hover:bg-leaf-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" /> Previous
          </button>
          {pageNumbers.map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              aria-current={p === page ? "page" : undefined}
              className={`h-10 w-10 rounded-full text-sm font-semibold transition ${
                p === page
                  ? "bg-leaf-600 text-white shadow-sm shadow-leaf-600/25"
                  : "border border-leaf-200 bg-white text-stone-600 hover:bg-leaf-50 hover:text-leaf-700"
              }`}
            >
              {p}
            </button>
          ))}
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
            className="inline-flex items-center gap-1 rounded-full border border-leaf-200 bg-white px-4 py-2 text-sm font-semibold text-leaf-700 transition hover:bg-leaf-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next <ChevronRight className="h-4 w-4" />
          </button>
          <span className="w-full text-center text-xs text-stone-400 sm:w-auto">
            Page {page} of {totalPages}
          </span>
        </nav>
      )}
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
          <ProductGridSkeleton count={8} />
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
