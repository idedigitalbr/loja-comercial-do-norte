export default function LojaLoading() {
  return (
    <div aria-busy="true" aria-label="Carregando catálogo" className="min-h-[70vh] bg-[#F4F7FB] py-8">
      <div className="cn-container space-y-6">
        <div className="h-10 w-64 animate-pulse rounded-xl bg-slate-200" />
        <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
          <div className="hidden lg:block space-y-3">
            <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
            <div className="h-40 animate-pulse rounded-2xl bg-slate-200" />
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div className="h-72 animate-pulse rounded-2xl bg-white border border-slate-200/70 p-4 space-y-3" key={idx}>
                <div className="h-36 rounded-xl bg-slate-200" />
                <div className="h-4 w-3/4 rounded bg-slate-200" />
                <div className="h-4 w-1/2 rounded bg-slate-200" />
                <div className="h-9 rounded-xl bg-slate-200" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
