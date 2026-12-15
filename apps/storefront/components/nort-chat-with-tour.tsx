'use client';

import { NortTourProvider } from '@/components/tour';
import { NortChatFloating } from '@/components/nort-chat-floating';

interface NortChatWithTourProps {
  whatsapp: string | null;
  phone: string | null;
}

/** Agrupa NortTourProvider e NortChatFloating fora do bundle inicial do RootLayout. */
export function NortChatWithTour({ whatsapp, phone }: NortChatWithTourProps) {
  return (
    <NortTourProvider>
      <NortChatFloating whatsapp={whatsapp} phone={phone} />
    </NortTourProvider>
  );
}
