/** @vitest-environment jsdom */
import { cleanup, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import type { PageComposition, WidgetContextData } from '@/lib/storefront/widget-types';
import { HomeView } from './home-view';

vi.mock('@/components/auth-provider', () => ({
  useAuth: () => ({ user: null, ready: true }),
}));

vi.mock('@/lib/storefront/widget-registry', () => ({
  renderWidget: () => <span>Widget público</span>,
}));

vi.mock('@/components/ui/scroll-skeleton-reveal', () => ({
  ScrollSkeletonSection: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

it('renders the published home for a non-admin without the Elementor provider', () => {
  vi.stubEnv('NODE_ENV', 'production');
  const composition = {
    widgets: [{ id: 'public-hero', type: 'hero-carousel', order: 0, enabled: true, props: {} }],
  } as PageComposition;
  const contextData = { categories: [], brands: [], offers: [], products: [], events: [] } as WidgetContextData;

  render(<HomeView contextData={contextData} initialComposition={composition} />);

  expect(screen.getByText('Widget público')).toBeTruthy();
  expect(document.getElementById('section-public-hero')).toBeTruthy();
});
