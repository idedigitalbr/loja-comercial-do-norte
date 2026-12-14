'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  HelpCircle,
  MessageSquare,
  Phone,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '@/components/auth-provider';

const ENABLE_ONLINE_EXCHANGE_FORM = false;

function TrocasContent() {
  const searchParams = useSearchParams();
  const initialProtocol = searchParams.get('protocolo') || '';
  const { user } = useAuth();

  if (!user) return null;

  const whatsappMessage = encodeURIComponent(
    initialProtocol
      ? `Olá Comercial do Norte! Preciso de atendimento para troca ou cancelamento referente ao protocolo ${initialProtocol}.`
      : `Olá Comercial do Norte! Gostaria de solicitar atendimento para troca ou cancelamento.`,
  );
  const whatsappUrl = `https://wa.me/5591983440880?text=${whatsappMessage}`;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* CABEÇALHO DA SEÇÃO */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <RefreshCw className="size-6 stroke-[2]" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900">Trocas e Cancelamentos</h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Política transparente e atendimento humanizado para trocas, devoluções e cancelamentos na Comercial do Norte.
            </p>
          </div>
        </div>

        {/* DIRETRIZES DO CONSUMIDOR */}
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100 text-xs">
            <strong className="block text-slate-900 font-bold mb-1">7 Dias Arrependimento</strong>
            <span className="text-slate-600">Conforme o CDC, você pode desistir em até 7 dias corridos após o recebimento.</span>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100 text-xs">
            <strong className="block text-slate-900 font-bold mb-1">Avarias e Defeitos</strong>
            <span className="text-slate-600">Troca imediata para embalagens com defeito ou avaria no transporte.</span>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100 text-xs">
            <strong className="block text-slate-900 font-bold mb-1">Lojas Físicas Belém</strong>
            <span className="text-slate-600">Troca presencial facilitada nas unidades Bernardo Sayão ou Jurunas.</span>
          </div>
        </div>
      </div>

      {/* CANAL OFICIAL DE TROCAS E CANCELAMENTOS */}
      {ENABLE_ONLINE_EXCHANGE_FORM ? null : (
        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-xs space-y-4">
          <h3 className="text-base font-bold text-slate-900">Solicitar Troca ou Cancelamento</h3>
          <p className="text-xs sm:text-sm text-slate-600">
            Para solicitar troca, devolução ou cancelamento, fale diretamente com nossa equipe de atendimento informando o número do pedido/cotação{initialProtocol ? ` (${initialProtocol})` : ''} e uma breve descrição do ocorrido.
          </p>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
            <a
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-xs hover:bg-emerald-700 transition"
              href={whatsappUrl}
              rel="noreferrer"
              target="_blank"
            >
              <MessageSquare className="size-4" />
              <span>Falar no WhatsApp SAC (91) 98344-0880</span>
            </a>
            <a
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
              href="tel:+5591983440880"
            >
              <Phone className="size-4" />
              <span>Ligar para (91) 98344-0880</span>
            </a>
          </div>
        </div>
      )}

      {/* PERGUNTAS FREQUENTES */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs space-y-4">
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <HelpCircle className="size-4.5 text-[#004CB1]" />
          <span>Dúvidas Frequentes sobre Trocas e Devoluções</span>
        </h3>

        <div className="space-y-3 text-xs text-slate-600">
          <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100">
            <strong className="block text-slate-900 font-bold mb-1">
              Como funciona a devolução por arrependimento?
            </strong>
            <span>
              Você tem até 7 dias corridos após receber as mercadorias para solicitar o cancelamento ou devolução, desde que os produtos estejam lacrados na embalagem original.
            </span>
          </div>

          <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100">
            <strong className="block text-slate-900 font-bold mb-1">
              Posso trocar diretamente na loja física em Belém?
            </strong>
            <span>
              Sim! Clientes de Belém e Ananindeua podem comparecer diretamente nas nossas lojas da Bernardo Sayão ou Jurunas com o número da cotação/pedido e os itens para troca imediata no balcão.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TrocasPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-xs text-slate-400">Carregando…</div>}>
      <TrocasContent />
    </Suspense>
  );
}
