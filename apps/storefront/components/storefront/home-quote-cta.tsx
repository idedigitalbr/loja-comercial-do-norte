import { AtacadoQuoteButton, OPEN_ATACADO_QUOTE } from '@/components/atacado-quote-button';

export function HomeQuoteCta() {
  return (
    <div className="flex justify-center px-4 py-4">
      <AtacadoQuoteButton onClick={() => window.dispatchEvent(new Event(OPEN_ATACADO_QUOTE))} />
    </div>
  );
}
