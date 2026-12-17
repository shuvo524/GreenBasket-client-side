"use client";

import Link from "next/link";
import { TriangleAlert } from "lucide-react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 py-24 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-700">
        <TriangleAlert className="h-8 w-8" />
      </span>
      <h1 className="font-display mt-6 text-4xl font-semibold text-leaf-900">
        Something went wrong
      </h1>
      <p className="mt-3 text-stone-500">
        {error.message || "An unexpected error occurred. Please try again."}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          onClick={reset}
          className="rounded-full bg-leaf-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-leaf-700"
        >
          Try again
        </button>
        <Link href="/" className="rounded-full border border-leaf-600 bg-white px-6 py-3 text-sm font-semibold text-leaf-700 transition hover:bg-leaf-50">
          Go to Home
        </Link>
      </div>
    </main>
  );
}
