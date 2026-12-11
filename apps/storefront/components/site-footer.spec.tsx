/** @vitest-environment jsdom */
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SiteFooter } from './site-footer';

vi.mock('next/image', () => ({ default: ({ fill, priority, unoptimized, ...props }: any) => <img {...props} /> }));
vi.mock('next/link', () => ({ default: ({ href, children, ...props }: any) => <a href={href} {...props}>{children}</a> }));

afterEach(cleanup);

describe('SiteFooter contact actions', () => {
  it('keeps the official social links and brand marks', () => {
    render(
      <SiteFooter
        categories={[]}
        site={{
          siteName: 'Comercial do Norte',
          metaDescription: 'Loja',
          logoUrl: '/logo.png',
          contactPhone: '(91) 98344-0880',
          contactEmail: 'contato@comercialdonorte.com.br',
          addressCity: 'Belém',
          addressState: 'PA',
        } as any}
      />,
    );

    expect(screen.getByRole('link', { name: /canal oficial no youtube comercial do norte/i }).getAttribute('href')).toBe('https://www.youtube.com/@comercialdosplasticosdistr243');
    expect(screen.getByRole('link', { name: /podcast universo business/i }).getAttribute('href')).toBe('https://www.youtube.com/@universobusinesscast');
    expect(screen.getByAltText(/símbolo do universo business/i).getAttribute('src')).toBe('/logo-universo-business-transparente.png');
  });

  it('does not show the removed Atacado contact strip', () => {
    render(<SiteFooter site={null} categories={[]} />);

    expect(screen.queryByText('Atacado Norte — atendimento e orçamentos')).toBeNull();
    expect(screen.queryByRole('link', { name: 'Solicite um orçamento' })).toBeNull();
  });
});
