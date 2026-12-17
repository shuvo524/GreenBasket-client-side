import { Sprout } from "lucide-react";

export default function Loading() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-32">
      <span className="flex h-16 w-16 animate-bounce items-center justify-center rounded-full bg-leaf-600 text-white shadow-lg shadow-leaf-600/30">
        <Sprout className="h-8 w-8" />
      </span>
      <p className="font-display text-xl font-semibold text-leaf-900">GreenBasket</p>
      <p className="text-sm text-stone-500">Gathering fresh groceries for you…</p>
      <div className="h-1.5 w-48 overflow-hidden rounded-full bg-leaf-100">
        <div className="h-full w-1/2 animate-pulse rounded-full bg-leaf-500" />
      </div>
    </main>
  );
}
