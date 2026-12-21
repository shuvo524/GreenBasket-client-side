"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { motion } from "motion/react";
import {
  BadgePercent,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Leaf,
  RotateCcw,
  Search,
  Sparkles,
  Truck,
  SlidersHorizontal,
  Store as StoreIcon,
  X,
} from "lucide-react";
import Image from "next/image";
import ProductCard from "@/components/product-card";
import {
  Button,
  EmptyState,
  ErrorState,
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
  const router = useRouter();
  const searchParams = useSearchParams();
  const paramsKey = searchParams.toString();

  const [searchInput, setSearchInput] = useState(searchParams.get("search") || "");
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "All");
  const [offers, setOffers] = useState(searchParams.get("offers") === "true");
  const [store, setStore] = useState(searchParams.get("store") || "");
  const [minInput, setMinInput] = useState(searchParams.get("minPrice") || "");
  const [maxInput, setMaxInput] = useState(searchParams.get("maxPrice") || "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");
  const [page, setPage] = useState(Math.max(1, Number(searchParams.get("page")) || 1));
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Escape closes the mobile filter panel.
  useEffect(() => {
    if (!filtersOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFiltersOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [filtersOpen]);

  // URL -> filters: footer/navbar/home links (and back/forward) update the
  // shop even when it is already mounted. Render-adjust pattern, keyed on
  // the raw query string so it runs exactly once per URL change.
  const [lastParamsKey, setLastParamsKey] = useState(paramsKey);
  if (paramsKey !== lastParamsKey) {
    setLastParamsKey(paramsKey);
    const params = new URLSearchParams(paramsKey);
    const nextSearch = params.get("search") || "";
    setSearchInput(nextSearch);
    setSearch(nextSearch);
    setCategory(params.get("category") || "All");
    setOffers(params.get("offers") === "true");
    setStore(params.get("store") || "");
    setMinInput(params.get("minPrice") || "");
    setMaxInput(params.get("maxPrice") || "");
    setMinPrice(params.get("minPrice") || "");
    setMaxPrice(params.get("maxPrice") || "");
    setSort(params.get("sort") || "newest");
    setPage(Math.max(1, Number(params.get("page")) || 1));
  }

  // Filters -> URL (shareable / refresh-safe), without scroll jumps or loops:
  // we only replace when the derived URL actually differs from the current one.
  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (category && category !== "All") params.set("category", category);
    if (store) params.set("store", store);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (offers) params.set("offers", "true");
    if (sort !== "newest") params.set("sort", sort);
    if (page > 1) params.set("page", String(page));
    const next = params.toString();
    if (next !== paramsKey) {
      router.replace(next ? `/shop?${next}` : "/shop", { scroll: false });
    }
  }, [search, category, store, minPrice, maxPrice, offers, sort, page, paramsKey, router]);

  // Debounce the search box so we do not fire a request per keystroke.
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch((prev) => {
        const next = searchInput.trim();
        if (prev !== next) setPage(1);
        return next;
      });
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

  const CHIP_TONES = [
    "border-[#A3E635]/70 bg-[#0d4a34] text-[#d9f99d] hover:bg-[#0d4a34]",
    "border-[#E3B341]/80 bg-[#0d4a34] text-[#f2c230] hover:bg-[#0d4a34]",
    "border-[#65A30D]/60 bg-[#0d4a34] text-[#d9f99d] hover:bg-[#0d4a34]",
    "border-[#C9A227]/70 bg-[#0d4a34] text-[#f2c230] hover:bg-[#0d4a34]",
    "border-[#84CC16]/70 bg-leaf-50 text-[#d9f99d] hover:bg-leaf-100",
    "border-[#C9A227]/70 bg-[#0d4a34] text-[#f2c230] hover:bg-[#0d4a34]",
  ];
  const pillClass = (active: boolean, tone = 0) =>
    `inline-flex min-h-11 shrink-0 snap-start items-center rounded-full px-5 py-2.5 text-[13px] font-black tracking-[0.04em] whitespace-nowrap shadow-card transition duration-300 outline-none hover:-translate-y-0.5 hover:scale-[1.03] hover:glow-lime focus-visible:ring-4 focus-visible:ring-[#E3B341]/60 active:scale-95 ${
      active
        ? "btn-shine relative overflow-hidden glow-lime bg-[linear-gradient(100deg,#14503A,#1A6B4A_45%,#65A30D)] bg-[length:180%_auto] text-[#FAF6EE] shadow-[0_14px_30px_-12px_rgba(20,80,58,0.6),inset_0_1px_0_rgba(255,255,255,0.3)] ring-2 ring-[#E3B341]/80 hover:bg-right"
        : `border ${CHIP_TONES[tone % CHIP_TONES.length]}`
    }`;

  return (
    <div className="relative mx-auto max-w-7xl overflow-x-clip px-4 pt-8 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:px-6 sm:pb-14 lg:py-14">
      <motion.div
        initial={{ y: 28, scale: 0.99 }}
        animate={{ y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
        className="relative mb-8 overflow-hidden rounded-[2rem] px-5 py-10 sm:mb-10 sm:rounded-[2.5rem] sm:px-10 shadow-[0_44px_90px_-40px_rgba(10,53,39,0.65),0_24px_60px_-30px_rgba(201,162,39,0.55)] ring-1 ring-[#E3B341]/60 sm:px-10 lg:px-14 lg:py-16"
      >
        <Image
          src="https://images.unsplash.com/photo-1542838132-92c53300491e?q=70&w=1200&auto=format&fit=crop"
          alt=""
          fill
          priority
          sizes="100vw"
          className="animate-ken-burns object-cover"
          aria-hidden
        />
        <span className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0e4231]/92 via-[#14503a]/72 to-[#65a30d]/35" aria-hidden />
        <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0e4231]/55 via-transparent to-transparent" aria-hidden />
        <span className="grain-overlay pointer-events-none absolute inset-0" />
        <span className="animate-blob pointer-events-none absolute -top-24 -right-16 h-80 w-80 bg-[#A3E635]/25 blur-3xl" />
        <span className="animate-blob pointer-events-none absolute -bottom-32 left-1/4 h-72 w-72 bg-[#E3B341]/25 blur-3xl [animation-delay:-6s]" />
        <span aria-hidden className="text-outline-cream font-display pointer-events-none absolute -right-4 -bottom-8 hidden text-[9rem] leading-none font-bold italic select-none lg:block">
          fresh
        </span>
        <span className="glass-dark animate-float-y absolute top-8 right-8 hidden items-center gap-2 rounded-full px-4 py-2 text-[11px] font-black tracking-[0.16em] text-[#D9F99D] uppercase md:inline-flex">
          <Truck className="h-4 w-4 text-[#E3B341]" /> Free delivery over ৳1,000
        </span>
        <span className="glass-dark animate-float-y absolute right-40 bottom-10 hidden items-center gap-2 rounded-full px-4 py-2 text-[11px] font-black tracking-[0.16em] text-[#FAF6EE] uppercase [animation-delay:-2.5s] lg:inline-flex">
          <Leaf className="h-4 w-4 text-[#A3E635]" /> Local stores · Daily fresh
        </span>
        <div className="relative">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full bg-[#14503a]/55 px-4 py-1.5 text-[11px] font-black tracking-[0.3em] text-[#E3B341] uppercase ring-1 ring-[#E3B341]/50">
            <Sparkles className="h-3.5 w-3.5" /> The GreenBasket shop
          </p>
          <h1 className="font-display max-w-3xl text-[2.55rem] break-words sm:text-6xl leading-[1.0] font-medium tracking-tight text-[#FAF6EE] sm:text-6xl lg:text-7xl">
            <span className="text-gradient-gold">{offers ? "Special Offers" : category !== "All" ? category : "All Groceries"}</span>
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#FAF6EE]/85 sm:text-lg">
            Fresh produce and daily essentials from our partner stores. Search, filter by
            category and price, and add what you need to your basket.
          </p>
          <div className="mt-7 flex flex-wrap gap-2.5">
            <span className="glass-dark rounded-full px-4 py-2 text-xs font-black tracking-[0.08em] text-[#D9F99D] uppercase">
              {productsQuery.isPending ? "Loading the shelves…" : `${total} product${total === 1 ? "" : "s"} in the basket`}
            </span>
            <span className="glass-dark rounded-full px-4 py-2 text-xs font-black tracking-[0.08em] text-[#E3B341] uppercase">
              Cash on Delivery available
            </span>
          </div>
        </div>
      </motion.div>

      {/* Filter panel */}
      <motion.div initial={{ y: 22 }} animate={{ y: 0 }} transition={{ duration: 0.45, delay: 0.08 }} style={{ backgroundColor: "#0a3d2c" }} className="glass-light relative z-10 mb-8 rounded-[1.75rem] p-3.5 shadow-luxe sm:mb-10 sm:rounded-[2rem] sm:p-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="flex items-center gap-2 lg:flex-1">
          <label className="group relative min-w-0 flex-1">
            <Search className="absolute top-1/2 left-4 h-4.5 w-4.5 -translate-y-1/2 text-[#f2c230] transition duration-300 group-focus-within:scale-125 group-focus-within:text-[#65A30D]" />
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search products…"
              aria-label="Search products"
              className={`${inputClass} min-h-[52px] rounded-full bg-[#0d4a34]/85 py-3 pr-14 pl-11 transition hover:-translate-y-px focus:-translate-y-px focus:ring-[#A3E635]/40`}
            />
            {searchInput && (
              <button type="button"
                onClick={() => setSearchInput("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-1.5 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-[#b9d99a] transition hover:rotate-90 hover:bg-leaf-100 hover:text-[#f2f5dc] active:scale-90"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </label>
          <button
            type="button"
            onClick={() => setFiltersOpen((v) => !v)}
            aria-label="Filters"
            aria-expanded={filtersOpen}
            className="btn-shine glass-light relative inline-flex min-h-[52px] shrink-0 items-center gap-2 overflow-hidden rounded-full px-4 text-sm font-black text-[#d9f99d] shadow-card transition duration-300 outline-none hover:-translate-y-0.5 hover:scale-[1.02] hover:glow-lime focus-visible:ring-4 focus-visible:ring-[#E3B341]/60 active:scale-95 lg:hidden"
          >
            <SlidersHorizontal className="h-4.5 w-4.5 text-[#f2c230]" />
            <span className="hidden min-[420px]:inline">Filters</span>
            {hasFilters && <span aria-hidden className="absolute -top-1 -right-1 h-3 w-3 animate-pulse rounded-full bg-gradient-to-br from-[#E3B341] to-[#A3E635] ring-2 ring-leaf-50" />}
            <ChevronDown className={`h-4 w-4 transition duration-300 ${filtersOpen ? "rotate-180" : ""}`} />
          </button>
          </div>

          <div className={`${filtersOpen ? "flex" : "hidden"} flex-wrap items-center gap-3 lg:flex`}>
            <label className="flex min-w-[190px] flex-1 items-center gap-2 text-sm font-medium text-[#cfe3b8] sm:flex-none">
              <SlidersHorizontal className="h-4 w-4 text-[#f2c230]" />
              <span className="sr-only">Sort products</span>
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                aria-label="Sort products"
                className="min-h-11 w-full rounded-full border border-[#C9A227]/40 bg-[#0d4a34] px-4 py-2.5 text-sm font-semibold transition hover:-translate-y-px sm:w-auto text-[#f2f5dc] outline-none transition hover:border-[#C9A227] focus:border-[#C9A227] focus:ring-4 focus:ring-[#C9A227]/25"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>

            <button type="button"
              onClick={() => {
                setOffers((v) => !v);
                setPage(1);
              }}
              aria-pressed={offers}
              className={`inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold active:scale-95 tracking-[0.04em] transition duration-300 ${
                offers
                  ? "glow-lime bg-[linear-gradient(100deg,#C9A227,#E3B341_55%,#A3E635)] text-[#06231B] ring-1 ring-[#B8911F]/50"
                  : "border border-[#C9A227]/60 bg-leaf-50 text-[#f2c230] hover:-translate-y-0.5 hover:bg-leaf-100"
              }`}
            >
              <BadgePercent className="h-4 w-4" /> Offers only
            </button>
          </div>
        </div>

        {/* Category pills */}
        <div className={`${filtersOpen ? "flex" : "hidden"} mt-5 flex-wrap gap-2.5 px-0.5 pt-1 pb-1 lg:flex`} role="group" aria-label="Filter by category">
          <button type="button"
            aria-pressed={category === "All"}
            className={pillClass(category === "All")}
            onClick={() => {
              setCategory("All");
              setPage(1);
            }}
          >
            All Categories
          </button>
          {categoriesQuery.isError ? (
            <span className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-[#1e7a52] bg-[#0d4a34] px-4 py-2 text-sm font-medium text-[#fca5a5]">
              Categories could not be loaded.
              <button type="button" onClick={() => categoriesQuery.refetch()} className="inline-flex min-h-11 items-center px-1 font-bold underline underline-offset-2">
                Retry
              </button>
            </span>
          ) : categoriesQuery.isPending ? (
            <>
              <span className="animate-shimmer h-11 w-28 shrink-0 rounded-full bg-[linear-gradient(110deg,#DCEBB4_35%,#F2F0C9_48%,#D9F99D_55%,#DCEBB4_68%)] bg-[length:200%_100%]" />
              <span className="animate-shimmer h-11 w-24 shrink-0 rounded-full bg-[linear-gradient(110deg,#DCEBB4_35%,#F2F0C9_48%,#D9F99D_55%,#DCEBB4_68%)] bg-[length:200%_100%]" />
              <span className="animate-shimmer h-11 w-32 shrink-0 rounded-full bg-[linear-gradient(110deg,#DCEBB4_35%,#F2F0C9_48%,#D9F99D_55%,#DCEBB4_68%)] bg-[length:200%_100%]" />
            </>
          ) : (
            (categoriesQuery.data ?? []).map((cat, i) => (
              <button type="button"
                key={cat._id}
                aria-pressed={category === cat.name}
                className={pillClass(category === cat.name, i + 1)}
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
        <div className={`${filtersOpen ? "flex" : "hidden"} mt-5 flex-wrap items-center gap-x-5 gap-y-3 border-t border-[#C9A227]/30 pt-5 lg:flex`}>
          <form onSubmit={applyPrice} className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <span className="text-[11px] font-black tracking-[0.18em] text-[#f2c230] uppercase">Price (৳)</span>
            <input
              type="number"
              min={0}
              inputMode="numeric"
              value={minInput}
              onChange={(e) => setMinInput(e.target.value)}
              placeholder="Min"
              aria-label="Minimum price"
              className="min-h-11 w-[calc(50%-3.75rem)] min-w-20 rounded-full border border-[#C9A227]/40 bg-[#0d4a34] px-3.5 py-2.5 text-sm outline-none transition hover:-translate-y-px hover:border-[#C9A227] focus:-translate-y-px focus:border-[#C9A227] focus:ring-4 focus:ring-[#C9A227]/25 min-[420px]:w-28"
            />
            <span className="text-[#C9A227]">—</span>
            <input
              type="number"
              min={0}
              inputMode="numeric"
              value={maxInput}
              onChange={(e) => setMaxInput(e.target.value)}
              placeholder="Max"
              aria-label="Maximum price"
              className="min-h-11 w-[calc(50%-3.75rem)] min-w-20 rounded-full border border-[#C9A227]/40 bg-[#0d4a34] px-3.5 py-2.5 text-sm outline-none transition hover:-translate-y-px hover:border-[#C9A227] focus:-translate-y-px focus:border-[#C9A227] focus:ring-4 focus:ring-[#C9A227]/25 min-[420px]:w-28"
            />
            <Button type="submit" variant="outline" className="min-h-11 px-5 py-2.5">
              Apply
            </Button>
          </form>

          {store && (
            <span className="inline-flex min-h-11 items-center gap-1 rounded-full bg-gradient-to-r from-[#14503A] to-[#1A6B4A] py-1 pr-1 pl-3.5 text-xs font-bold text-[#FDFAF2] shadow-card ring-1 ring-[#C9A227]/50">
              <StoreIcon className="h-3.5 w-3.5" /> One store only
              <button type="button"
                onClick={() => {
                  setStore("");
                  setPage(1);
                }}
                aria-label="Remove store filter"
                className="grid h-11 w-11 place-items-center rounded-full transition hover:rotate-90 hover:text-[#E8C96A] active:scale-90"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          )}

          {hasFilters && (
            <button type="button"
              onClick={clearFilters}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-sm font-bold text-[#f2f5dc] underline decoration-[#C9A227] decoration-2 underline-offset-4 transition hover:text-[#f2c230]"
            >
              <RotateCcw className="h-4 w-4" /> Clear all filters
            </button>
          )}
        </div>
      </motion.div>

      {/* Result count */}
      <p className="glass-light mb-6 inline-flex max-w-full flex-wrap items-center rounded-full px-4 py-2.5 text-[10px] leading-relaxed font-black tracking-[0.14em] break-words sm:px-5 sm:text-[11px] sm:tracking-[0.18em] text-[#f2f5dc] uppercase" aria-live="polite">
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
          <span className="ml-2 text-[#f2c230]">Updating…</span>
        )}
      </p>

      {/* Results */}
      {productsQuery.isPending ? (
        <ProductGridSkeleton count={8} />
      ) : productsQuery.isError ? (
        <ErrorState
          title="We could not load the shop"
          message="The GreenBasket server may be waking up or temporarily unavailable. Your filters are safe — please try again in a moment."
          onRetry={() => productsQuery.refetch()}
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
          className={`grid grid-cols-2 gap-3.5 transition-transform duration-300 min-[420px]:gap-5 sm:gap-7 md:grid-cols-3 xl:grid-cols-4 ${
            productsQuery.isFetching ? "translate-y-1" : ""
          }`}
        >
          {products.map((p, i) => (
            <div key={p._id} className="min-w-0">
              <ProductCard product={p} index={i} headingLevel={2} lite />
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {!productsQuery.isPending && !productsQuery.isError && totalPages > 1 && (
        <nav
          className="mt-14 flex flex-wrap items-center justify-center gap-2.5"
          aria-label="Product pages"
        >
          <button type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="btn-shine relative inline-flex min-h-11 items-center gap-1 overflow-hidden rounded-full border border-[#C9A227]/50 bg-gradient-to-r from-leaf-50 via-[#14503a] to-[#1a6b4a] px-4 py-2.5 text-sm font-bold shadow-card outline-none active:scale-95 sm:px-5 text-[#d9f99d] transition duration-300 hover:-translate-y-0.5 hover:scale-[1.02] hover:border-[#C9A227] hover:glow-lime focus-visible:ring-4 focus-visible:ring-[#E3B341]/60 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:scale-100"
          >
            <ChevronLeft className="h-4 w-4" /> Previous
          </button>
          {pageNumbers.map((p) => (
            <button type="button"
              key={p}
              onClick={() => setPage(p)}
              aria-current={p === page ? "page" : undefined}
              className={`btn-shine relative h-11 w-11 overflow-hidden rounded-full font-display text-base font-semibold shadow-card transition duration-300 outline-none hover:-translate-y-0.5 hover:scale-105 hover:glow-lime focus-visible:ring-4 focus-visible:ring-[#E3B341]/60 active:scale-95 ${
                p === page
                  ? "glow-lime scale-110 bg-[linear-gradient(135deg,#C9A227,#E3B341_55%,#A3E635)] text-[#06231B] ring-1 ring-[#B8911F]/50"
                  : "border border-[#C9A227]/40 bg-[#0d4a34] text-[#cfe3b8] hover:-translate-y-0.5 hover:border-[#C9A227] hover:text-[#f2f5dc]"
              }`}
            >
              {p}
            </button>
          ))}
          <button type="button"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
            className="btn-shine relative inline-flex min-h-11 items-center gap-1 overflow-hidden rounded-full border border-[#C9A227]/50 bg-gradient-to-r from-leaf-50 via-[#14503a] to-[#1a6b4a] px-4 py-2.5 text-sm font-bold shadow-card outline-none active:scale-95 sm:px-5 text-[#d9f99d] transition duration-300 hover:-translate-y-0.5 hover:scale-[1.02] hover:border-[#C9A227] hover:glow-lime focus-visible:ring-4 focus-visible:ring-[#E3B341]/60 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:scale-100"
          >
            Next <ChevronRight className="h-4 w-4" />
          </button>
          <span className="w-full text-center text-[11px] font-bold tracking-[0.18em] text-[#b9d99a] uppercase sm:w-auto">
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
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-20" role="status" aria-label="Loading shop">
          <ProductGridSkeleton count={8} />
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
