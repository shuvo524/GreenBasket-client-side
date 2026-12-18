import { Leaf, Sparkles, Sprout } from "lucide-react";

export default function Loading() {
  return (
    <main className="aurora-mesh relative flex w-full flex-1 flex-col items-center justify-center gap-6 overflow-hidden px-4 py-16 text-center sm:py-28">
      <div aria-hidden className="animate-blob pointer-events-none absolute -top-24 -left-24 h-80 w-80 bg-[#a3e635]/25 blur-3xl" />
      <div aria-hidden className="animate-blob pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 bg-[#e3b341]/25 blur-3xl [animation-delay:-6s]" />
      <div aria-hidden className="grain-overlay pointer-events-none absolute inset-0 opacity-40" />
      <Sprout aria-hidden className="animate-float-y pointer-events-none absolute top-16 left-[12%] h-7 w-7 text-[#a3e635]/70" />
      <Leaf aria-hidden className="animate-float-y pointer-events-none absolute right-[12%] bottom-20 h-8 w-8 text-[#e3b341]/70 [animation-delay:-2s]" />
      <Sparkles aria-hidden className="animate-float-y pointer-events-none absolute top-24 right-[20%] h-5 w-5 text-[#f6d365]/80 [animation-delay:-3.5s]" />
      <span className="animate-float-y glow-lime relative flex h-24 w-24 items-center justify-center rounded-[1.75rem] rounded-tr-[2.75rem] rounded-bl-[2.75rem] bg-gradient-to-b from-[#2f7d5a] via-[#14503a] to-[#0e4231] text-[#a3e635] ring-1 ring-[#e3b341]/70">
        <span aria-hidden className="absolute -inset-2.5 animate-spin rounded-[2rem] rounded-tr-[3rem] rounded-bl-[3rem] border-2 border-transparent border-t-[#e3b341] border-r-[#a3e635] [animation-duration:1.6s]" />
        <Sprout className="h-10 w-10" />
      </span>
      <div className="relative">
        <p className="font-display text-3xl font-semibold tracking-tight break-words text-[#faf6ee] sm:text-4xl">
          Green<em className="text-gradient-gold">Basket</em>
        </p>
        <p className="mt-2 text-[11px] font-bold tracking-[0.28em] text-[#f6d365] uppercase">
          Gathering fresh groceries
        </p>
      </div>
      <div className="glass-dark relative h-2.5 w-60 max-w-full overflow-hidden rounded-full" role="status" aria-label="Loading">
        <div className="animate-shimmer h-full w-full bg-[linear-gradient(90deg,#14503a,#65a30d,#e3b341,#a3e635,#14503a)] bg-[length:200%_100%]" />
      </div>
      <div aria-hidden className="relative grid w-full max-w-sm gap-2.5 px-2">
        <span className="animate-shimmer mx-auto h-3 w-3/4 rounded-full bg-[linear-gradient(110deg,rgba(220,235,180,0.28)_35%,rgba(242,240,201,0.7)_48%,rgba(217,249,157,0.55)_55%,rgba(220,235,180,0.28)_68%)] bg-[length:200%_100%]" />
        <span className="animate-shimmer mx-auto h-3 w-full rounded-full bg-[linear-gradient(110deg,rgba(220,235,180,0.28)_35%,rgba(242,240,201,0.7)_48%,rgba(217,249,157,0.55)_55%,rgba(220,235,180,0.28)_68%)] bg-[length:200%_100%] [animation-delay:-0.7s]" />
        <span className="animate-shimmer mx-auto h-3 w-1/2 rounded-full bg-[linear-gradient(110deg,rgba(220,235,180,0.28)_35%,rgba(242,240,201,0.7)_48%,rgba(217,249,157,0.55)_55%,rgba(220,235,180,0.28)_68%)] bg-[length:200%_100%] [animation-delay:-1.4s]" />
      </div>
      <div aria-hidden className="relative flex gap-2">
        <span className="animate-bounce-soft h-2 w-2 rounded-full bg-[#e3b341]" />
        <span className="animate-bounce-soft h-2 w-2 rounded-full bg-[#a3e635] [animation-delay:-0.6s]" />
        <span className="animate-bounce-soft h-2 w-2 rounded-full bg-[#365314] [animation-delay:-1.2s]" />
      </div>
    </main>
  );
}
