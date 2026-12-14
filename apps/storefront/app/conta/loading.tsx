export default function ContaLoading() {
  return (
    <div aria-busy="true" aria-label="Carregando minha conta" className="min-h-[65vh] bg-[#F4F7FB] py-8">
      <div className="cn-container max-w-3xl space-y-6">
        <div className="h-32 animate-pulse rounded-2xl bg-white border border-slate-200/80" />
        <div className="h-80 animate-pulse rounded-2xl bg-white border border-slate-200/80" />
      </div>
    </div>
  );
}
