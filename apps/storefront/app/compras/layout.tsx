import type { Metadata } from 'next';
import { buildNoIndexMetadata } from '@/lib/seo/metadata';

/** Sacola de cotação: página pessoal do visitante, fora do índice do Google. */
export const metadata: Metadata = buildNoIndexMetadata({
  title: 'Minhas Compras e Cotações',
  description: 'Sua sacola de cotação da Comercial do Norte. Revise os itens e envie para receber a proposta comercial.',
  path: '/compras',
});

export default function ComprasLayout({ children }: { children: React.ReactNode }) {
  return children;
}
