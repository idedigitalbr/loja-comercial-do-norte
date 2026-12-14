export default function ProdutoLoading() {
  return (
    <div aria-busy="true" aria-label="Carregando produto" className="min-h-[70vh] bg-[#F4F7FB] py-8">
      <div className="cn-container">
        <div className="mb-6 h-5 w-64 animate-pulse rounded bg-slate-200" />
        <div className="grid gap-8 rounded-2xl bg-white p-6 shadow-xs lg:grid-cols-2">
          <div className="h-80 sm:h-96 animate-pulse rounded-2xl bg-slate-200" />
          <div className="space-y-4">
            <div className="h-6 w-32 animate-pulse rounded bg-slate-200" />
            <div className="h-9 w-3/4 animate-pulse rounded bg-slate-200" />
            <div className="h-12 w-48 animate-pulse rounded-xl bg-slate-200" />
            <div className="h-28 w-full animate-pulse rounded-xl bg-slate-200" />
            <div className="h-12 w-full animate-pulse rounded-xl bg-slate-200" />
          </div>
        </div>
      </div>
    </div>
  );
}
