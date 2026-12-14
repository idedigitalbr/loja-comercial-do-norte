export default function CotacaoLoading() {
  return (
    <div aria-busy="true" aria-label="Carregando cotação" className="min-h-[65vh] bg-[#F4F7FB] py-8">
      <div className="cn-container max-w-4xl space-y-5">
        <div className="h-16 animate-pulse rounded-2xl bg-white border border-slate-200/80" />
        <div className="h-72 animate-pulse rounded-2xl bg-white border border-slate-200/80" />
      </div>
    </div>
  );
}
