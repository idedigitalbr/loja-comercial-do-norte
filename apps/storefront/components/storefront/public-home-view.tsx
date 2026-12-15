import { ScrollSkeletonSection } from '@/components/ui/scroll-skeleton-reveal';
import { renderWidget } from '@/lib/storefront/widget-registry';
import type { PageComposition, WidgetContextData } from '@/lib/storefront/widget-types';
import { HomeQuoteCta } from './home-quote-cta';

const QUOTE_CTA_AFTER = new Set([
  's02-contained-hero',
  's09-faixa-ofertas-imperdiveis',
  's18-avaliacoes-google',
]);

export function PublicHomeView({
  composition,
  contextData,
}: {
  composition: PageComposition;
  contextData: WidgetContextData;
}) {
  const sortedWidgets = [...composition.widgets].sort((a, b) => a.order - b.order);

  return (
    <div className="flex min-h-[50vh] flex-col gap-0">
      {sortedWidgets.map((widget, index) => widget.enabled ? (
        <section
          className={index >= 2 ? 'cn-below-fold-section' : undefined}
          id={`section-${widget.id}`}
          key={widget.id}
        >
          <ScrollSkeletonSection
            disabled={index < 2}
            index={index}
            variant={
              widget.props && typeof widget.props === 'object' && 'variant' in widget.props
                ? String(widget.props.variant ?? '')
                : undefined
            }
            widgetType={widget.type}
          >
            {renderWidget(widget, contextData)}
          </ScrollSkeletonSection>
          {widget.enabled && QUOTE_CTA_AFTER.has(widget.id) ? <HomeQuoteCta /> : null}
        </section>
      ) : null)}
    </div>
  );
}
