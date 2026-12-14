import type { Metadata } from 'next';
import Link from 'next/link';
import { AlertTriangle, FileText } from 'lucide-react';
import { getSiteConfig } from '@/lib/api';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Termos de Uso | Comercial do Norte',
  description: 'Termos e condições de uso da plataforma de catálogo e cotações.',
};

type LegalConfig = {
  companyName?: string | null;
  cnpj?: string | null;
  dpoContact?: string | null;
  privacyPolicyText?: string | null;
  termsText?: string | null;
  approved?: boolean;
};

export default async function TermosPage() {
  const siteConfig = await getSiteConfig();
  const legal = (siteConfig as (typeof siteConfig & { legal?: LegalConfig }) | null)?.legal;

  const isApproved = legal?.approved === true;
  const companyName = legal?.companyName?.trim() || null;
  const cnpj = legal?.cnpj?.trim() || null;
  const customTermsText = legal?.termsText?.trim() || null;
  const missingData = !isApproved || !companyName || !cnpj || !customTermsText;

  return (
    <div className="min-h-[70vh] bg-[#F4F7FB] py-10">
      <div className="cn-container max-w-4xl space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-blue-50 text-[#004CB1]">
              <FileText className="size-6" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900">Termos de Uso</h1>
              <p className="text-xs sm:text-sm text-slate-500">
                Regras gerais de navegação, catálogo e solicitação de cotações.
              </p>
            </div>
          </div>

          {missingData && (
            <div
              className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs sm:text-sm text-amber-950"
              role="alert"
            >
              <AlertTriangle className="size-5 shrink-0 text-amber-700 mt-0.5" />
              <div className="space-y-1">
                <strong className="block font-bold">
                  Estrutura técnica aguardando aprovação jurídica oficial e dados do cliente
                </strong>
                <p>
                  Este documento é uma estrutura técnica preliminar. Razão social, CNPJ e cláusulas definitivas serão exibidos após aprovação jurídica oficial.
                </p>
              </div>
            </div>
          )}

          <dl className="grid gap-3 sm:grid-cols-2 pt-2">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3.5">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Empresa Responsável</dt>
              <dd className="mt-1 text-sm font-bold text-slate-900">
                {companyName ?? 'Aguardando definição oficial'}
              </dd>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3.5">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">CNPJ</dt>
              <dd className="mt-1 text-sm font-bold text-slate-900">
                {cnpj ?? 'Aguardando definição oficial'}
              </dd>
            </div>
          </dl>

          {customTermsText ? (
            <div className="prose prose-sm max-w-none whitespace-pre-line text-slate-700 pt-2">
              {customTermsText}
            </div>
          ) : (
            <div className="space-y-4 text-sm leading-relaxed text-slate-700 pt-2">
              <section className="space-y-1.5">
                <h2 className="text-base font-extrabold text-slate-900">1. Natureza do Catálogo e Cotações</h2>
                <p>
                  A vitrine online apresenta produtos e preços de referência para solicitação de cotação. A disponibilidade de estoque, condições comerciais e prazos de entrega ou retirada são confirmados pela equipe comercial após o envio da solicitação.
                </p>
              </section>
              <section className="space-y-1.5">
                <h2 className="text-base font-extrabold text-slate-900">2. Cadastro e Responsabilidade</h2>
                <p>
                  O usuário compromete-se a fornecer informações verídicas de contato e faturamento ao solicitar cotações ou criar uma conta na plataforma.
                </p>
              </section>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs">
            <Link className="font-bold text-[#004CB1] hover:underline" href="/privacidade">
              Consultar Política de Privacidade (LGPD) →
            </Link>
            <Link className="font-semibold text-slate-600 hover:underline" href="/loja">
              Voltar ao catálogo
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
