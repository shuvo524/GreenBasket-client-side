import Link from "next/link";
import { Sprout } from "lucide-react";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 py-24 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-leaf-100 text-leaf-700">
        <Sprout className="h-8 w-8" />
      </span>
      <p className="mt-6 text-sm font-bold tracking-[0.25em] text-leaf-600 uppercase">404</p>
      <h1 className="font-display mt-2 text-4xl font-semibold text-leaf-900">
        This basket is empty
      </h1>
      <p className="mt-3 text-stone-500">
        The page you are looking for does not exist or may have been moved.
        Let us get you back to fresh groceries.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="rounded-full bg-leaf-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-leaf-700">
          Go to Home
        </Link>
        <Link href="/shop" className="rounded-full border border-leaf-600 bg-white px-6 py-3 text-sm font-semibold text-leaf-700 transition hover:bg-leaf-50">
          Browse Shop
        </Link>
      </div>
    </main>
  );
}
