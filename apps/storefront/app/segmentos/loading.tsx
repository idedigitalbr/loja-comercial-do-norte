export default function SegmentosLoading() {
  return (
    <div aria-busy="true" aria-label="Carregando segmentos" className="min-h-[60vh] bg-[#F4F7FB] py-8">
      <div className="cn-container space-y-6">
        <div className="h-10 w-60 animate-pulse rounded-xl bg-slate-200" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div className="h-48 animate-pulse rounded-2xl bg-white border border-slate-200/70 p-4 space-y-3" key={idx}>
              <div className="h-28 rounded-xl bg-slate-200" />
              <div className="h-4 w-2/3 rounded bg-slate-200" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
