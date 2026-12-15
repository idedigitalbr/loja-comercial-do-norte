// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DeferredGlobalWidgets } from './deferred-global-widgets';

const mockUseQuoteCart = vi.fn();

vi.mock('@/components/quote-cart-provider', () => ({
  useQuoteCart: () => mockUseQuoteCart(),
}));

vi.mock('@/components/intro', () => ({
  NortIntroVideo: () => <div data-testid="mock-intro-video" />,
}));

vi.mock('@/components/web-vitals-reporter', () => ({
  WebVitalsReporter: () => <div data-testid="mock-web-vitals" />,
}));

vi.mock('@/components/quote-drawer', () => ({
  QuoteDrawer: () => <div data-testid="mock-quote-drawer" />,
}));

vi.mock('@/components/postal-code-modal', () => ({
  PostalCodeModal: () => <div data-testid="mock-postal-modal" />,
}));

vi.mock('@/components/nort-chat-with-tour', () => ({
  NortChatWithTour: () => <div data-testid="mock-nort-chat" />,
}));

describe('DeferredGlobalWidgets', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    mockUseQuoteCart.mockReturnValue({ drawerOpen: false });
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it('defers global overlays until first interaction or idle timer', async () => {
    render(<DeferredGlobalWidgets phone="91999999999" whatsapp="91999999999" />);

    expect(screen.queryByTestId('mock-nort-chat')).toBeNull();
    expect(screen.queryByTestId('mock-quote-drawer')).toBeNull();

    await act(async () => {
      fireEvent.pointerDown(window);
      await vi.runAllTimersAsync();
    });

    expect(screen.getByTestId('mock-intro-video')).toBeDefined();
    expect(screen.getByTestId('mock-web-vitals')).toBeDefined();
    expect(screen.getByTestId('mock-quote-drawer')).toBeDefined();
    expect(screen.getByTestId('mock-postal-modal')).toBeDefined();
    expect(screen.getByTestId('mock-nort-chat')).toBeDefined();
  });

  it('activates immediately when quote drawer opens', async () => {
    mockUseQuoteCart.mockReturnValue({ drawerOpen: true });

    await act(async () => {
      render(<DeferredGlobalWidgets phone={null} whatsapp={null} />);
      await vi.runAllTimersAsync();
    });

    expect(screen.getByTestId('mock-quote-drawer')).toBeDefined();
    expect(screen.getByTestId('mock-nort-chat')).toBeDefined();
  });
});
