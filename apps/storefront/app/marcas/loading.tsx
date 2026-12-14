export default function MarcasLoading() {
  return (
    <div aria-busy="true" aria-label="Carregando marcas" className="min-h-[60vh] bg-[#F4F7FB] py-8">
      <div className="cn-container space-y-6">
        <div className="h-10 w-56 animate-pulse rounded-xl bg-slate-200" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div className="h-36 animate-pulse rounded-2xl bg-white border border-slate-200/70 p-4" key={idx}>
              <div className="h-full rounded-xl bg-slate-200" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
