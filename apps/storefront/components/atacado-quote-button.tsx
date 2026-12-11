import { WhatsAppIcon } from './whatsapp-icon';
import styles from './storefront/home-quote-cta.module.css';

export const OPEN_ATACADO_QUOTE = 'comercial-norte:open-atacado-quote';

export function AtacadoQuoteButton({
  onClick,
  dialogId,
  expanded,
}: {
  onClick: () => void;
  dialogId?: string;
  expanded?: boolean;
}) {
  const floating = expanded !== undefined;

  return (
    <button
      aria-controls={dialogId}
      aria-haspopup="dialog"
      aria-label="Pedir orçamento"
      className={`${styles.button} group inline-flex min-h-[52px] max-w-full cursor-pointer items-center justify-center rounded-full bg-gradient-to-b from-[#008F32] to-[#006721] text-center text-base font-bold text-white shadow-[0_3px_8px_rgba(0,78,33,0.25)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#006721] ${floating ? 'px-3.5 hover:px-7 focus-visible:px-7 data-[expanded=true]:px-7' : 'px-7'}`}
      data-expanded={expanded}
      onClick={onClick}
      type="button"
    >
      <WhatsAppIcon className="size-6 shrink-0" />
      <span aria-hidden="true" className={floating ? 'max-w-0 overflow-hidden whitespace-nowrap motion-safe:transition-[max-width,margin] group-hover:ml-2 group-hover:max-w-40 group-focus-visible:ml-2 group-focus-visible:max-w-40 group-data-[expanded=true]:ml-2 group-data-[expanded=true]:max-w-40' : 'ml-2'}>
        Pedir orçamento
      </span>
    </button>
  );
}
