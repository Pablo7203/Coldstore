export default function Loading() {
  return (
    <main
      className="min-h-dvh bg-[#f7f4ec] px-5 py-10 text-[#1f2924] sm:px-8"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="mx-auto w-full max-w-7xl">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-[#e6b94f]">
            <span className="size-5 animate-spin rounded-full border-[3px] border-[#153c33] border-r-transparent motion-reduce:animate-none" />
          </span>
          <div>
            <p className="text-sm font-bold tracking-wide">Grand Pa’s</p>
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-[#5e6b64]">
              Cold Store
            </p>
          </div>
        </div>

        <section className="mt-12 rounded-3xl border border-[#d7e0d9] bg-white p-6 shadow-sm sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5e6b64]">
            Please wait
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            Loading your workspace
          </h1>
          <p className="mt-2 text-sm text-[#5e6b64]">
            Getting the latest store information ready.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-3" aria-hidden="true">
            <div className="h-28 animate-pulse rounded-2xl bg-[#eaf2f3] motion-reduce:animate-none" />
            <div className="h-28 animate-pulse rounded-2xl bg-[#eaf2f3] motion-reduce:animate-none" />
            <div className="h-28 animate-pulse rounded-2xl bg-[#eaf2f3] motion-reduce:animate-none" />
          </div>
          <p className="sr-only" role="status">
            Loading your workspace.
          </p>
        </section>
      </div>
    </main>
  );
}
