import type { Metadata } from 'next';
import Link from 'next/link';
import { AlertTriangle, ShieldCheck } from 'lucide-react';
import { getSiteConfig } from '@/lib/api';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Política de Privacidade e LGPD | Comercial do Norte',
  description: 'Diretrizes de privacidade, cookies e proteção de dados pessoais.',
};

type LegalConfig = {
  companyName?: string | null;
  cnpj?: string | null;
  dpoContact?: string | null;
  privacyPolicyText?: string | null;
  termsText?: string | null;
  approved?: boolean;
};

export default async function PrivacidadePage() {
  const siteConfig = await getSiteConfig();
  const legal = (siteConfig as (typeof siteConfig & { legal?: LegalConfig }) | null)?.legal;

  const isApproved = legal?.approved === true;
  const companyName = legal?.companyName?.trim() || null;
  const cnpj = legal?.cnpj?.trim() || null;
  const dpoContact = legal?.dpoContact?.trim() || null;
  const customPolicyText = legal?.privacyPolicyText?.trim() || null;
  const missingData = !isApproved || !companyName || !cnpj || !dpoContact || !customPolicyText;

  return (
    <div className="min-h-[70vh] bg-[#F4F7FB] py-10">
      <div className="cn-container max-w-4xl space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-blue-50 text-[#004CB1]">
              <ShieldCheck className="size-6" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900">Política de Privacidade (LGPD)</h1>
              <p className="text-xs sm:text-sm text-slate-500">
                Tratamento de dados pessoais, cookies e direitos dos titulares.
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
                  Este documento é uma base técnica de conformidade. Os dados societários oficiais (razão social, CNPJ, contato do Encarregado/DPO) e a redação jurídica definitiva serão publicados após validação formal.
                </p>
              </div>
            </div>
          )}

          <dl className="grid gap-3 sm:grid-cols-3 pt-2">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3.5">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Controladora</dt>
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
            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3.5">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Encarregado (DPO)</dt>
              <dd className="mt-1 text-sm font-bold text-slate-900">
                {dpoContact ?? 'Aguardando definição oficial'}
              </dd>
            </div>
          </dl>

          {customPolicyText ? (
            <div className="prose prose-sm max-w-none whitespace-pre-line text-slate-700 pt-2">
              {customPolicyText}
            </div>
          ) : (
            <div className="space-y-4 text-sm leading-relaxed text-slate-700 pt-2">
              <section className="space-y-1.5">
                <h2 className="text-base font-extrabold text-slate-900">1. Dados Coletados</h2>
                <p>
                  Coletamos apenas os dados necessários para identificação cadastral, atendimento de cotações comerciais (nome, telefone/WhatsApp, e-mail, empresa e CPF/CNPJ quando informado) e preferências de cookies.
                </p>
              </section>
              <section className="space-y-1.5">
                <h2 className="text-base font-extrabold text-slate-900">2. Finalidade e Segurança</h2>
                <p>
                  As informações são utilizadas para elaborar cotações, viabilizar atendimento nas unidades da Comercial do Norte e cumprir obrigações legais e fiscais.
                </p>
              </section>
              <section className="space-y-1.5">
                <h2 className="text-base font-extrabold text-slate-900">3. Direitos do Titular e Cookies</h2>
                <p>
                  Você pode gerenciar suas preferências de cookies no rodapé do site e consultar ou atualizar seus dados cadastrais em{' '}
                  <Link className="font-bold text-[#004CB1] underline" href="/conta/dados-pessoais">
                    Minha Conta
                  </Link>
                  .
                </p>
              </section>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs">
            <Link className="font-bold text-[#004CB1] hover:underline" href="/termos">
              Consultar Termos de Uso →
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
