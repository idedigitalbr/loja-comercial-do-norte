import React from 'react';
import dynamic from 'next/dynamic';
import { BenefitsBarWidget } from '@/components/storefront/widgets/benefits-bar/benefits-bar';
import { CategoryGridWidget } from '@/components/storefront/widgets/category-grid/category-grid';
import { ContainedHeroWidget } from '@/components/storefront/widgets/contained-hero/contained-hero';
import { HeroCarouselWidget } from '@/components/storefront/widgets/hero-carousel/hero-carousel';
import type { PageComposition, WidgetConfig, WidgetContextData } from './widget-types';

// Widgets abaixo da dobra carregados em chunks separados (SSR preservado para SEO,
// reduzindo hidratação síncrona, TBT e element render delay do hero LCP na Home).
const ProductCarouselWidget = dynamic(() =>
  import('@/components/storefront/widgets/product-carousel/product-carousel').then(
    (m) => m.ProductCarouselWidget,
  ),
);
const BannerGridWidget = dynamic(() =>
  import('@/components/storefront/widgets/banner-grid/banner-grid').then(
    (m) => m.BannerGridWidget,
  ),
);
const BrandsCarouselWidget = dynamic(() =>
  import('@/components/storefront/widgets/brands-carousel/brands-carousel').then(
    (m) => m.BrandsCarouselWidget,
  ),
);
const QuoteStepsBannerWidget = dynamic(() =>
  import('@/components/storefront/widgets/quote-steps-banner/quote-steps-banner').then(
    (m) => m.QuoteStepsBannerWidget,
  ),
);
const SegmentsCarouselWidget = dynamic(() =>
  import('@/components/storefront/widgets/segments-carousel/segments-carousel').then(
    (m) => m.SegmentsCarouselWidget,
  ),
);
const PromoStripWidget = dynamic(() =>
  import('@/components/storefront/widgets/promo-strip/promo-strip').then(
    (m) => m.PromoStripWidget,
  ),
);
const EventsCarouselWidget = dynamic(() =>
  import('@/components/storefront/widgets/events-carousel/events-carousel').then(
    (m) => m.EventsCarouselWidget,
  ),
);
const VideoArticlesCarouselWidget = dynamic(() =>
  import('@/components/storefront/widgets/video-articles-carousel/video-articles-carousel').then(
    (m) => m.VideoArticlesCarouselWidget,
  ),
);
const InstagramFeedWidget = dynamic(() =>
  import('@/components/storefront/widgets/instagram-feed/instagram-feed').then(
    (m) => m.InstagramFeedWidget,
  ),
);
const TestimonialsGridWidget = dynamic(() =>
  import('@/components/storefront/widgets/testimonials-grid/testimonials-grid').then(
    (m) => m.TestimonialsGridWidget,
  ),
);
const StoreLocationsMapWidget = dynamic(() =>
  import('@/components/storefront/widgets/store-locations-map/store-locations-map').then(
    (m) => m.StoreLocationsMapWidget,
  ),
);

export function renderWidget(widget: WidgetConfig, contextData: WidgetContextData): React.ReactNode {
  if (!widget.enabled) return null;

  switch (widget.type) {
    case 'hero-carousel':
      return <HeroCarouselWidget key={widget.id} widgetId={widget.id} {...widget.props} />;
    case 'contained-hero':
      return <ContainedHeroWidget key={widget.id} widgetId={widget.id} {...widget.props} />;
    case 'benefits-bar':
      return <BenefitsBarWidget key={widget.id} widgetId={widget.id} {...widget.props} />;
    case 'product-carousel':
      return <ProductCarouselWidget contextData={contextData} key={widget.id} widgetId={widget.id} {...widget.props} />;
    case 'category-grid':
      return <CategoryGridWidget contextData={contextData} key={widget.id} widgetId={widget.id} {...widget.props} />;
    case 'banner-grid':
      return <BannerGridWidget key={widget.id} widgetId={widget.id} {...widget.props} />;
    case 'brands-carousel':
      return <BrandsCarouselWidget contextData={contextData} key={widget.id} widgetId={widget.id} {...widget.props} />;
    case 'quote-steps-banner':
      return <QuoteStepsBannerWidget key={widget.id} widgetId={widget.id} {...widget.props} />;
    case 'segments-carousel':
      return <SegmentsCarouselWidget key={widget.id} widgetId={widget.id} {...widget.props} />;
    case 'promo-strip':
      return <PromoStripWidget key={widget.id} widgetId={widget.id} {...widget.props} />;
    case 'events-carousel':
      return <EventsCarouselWidget key={widget.id} widgetId={widget.id} {...widget.props} />;
    case 'video-articles-carousel':
      return <VideoArticlesCarouselWidget contextData={contextData} key={widget.id} widgetId={widget.id} {...widget.props} />;
    case 'instagram-feed':
      return <InstagramFeedWidget key={widget.id} widgetId={widget.id} {...widget.props} />;
    case 'testimonials-grid':
      return <TestimonialsGridWidget key={widget.id} widgetId={widget.id} {...widget.props} />;
    case 'store-locations-map':
      return <StoreLocationsMapWidget key={widget.id} widgetId={widget.id} {...widget.props} />;
    default:
      return null;
  }
}

export interface PageRendererProps {
  composition: PageComposition;
  contextData: WidgetContextData;
}

export function PageRenderer({ composition, contextData }: PageRendererProps) {
  const sortedWidgets = [...composition.widgets]
    .filter((w) => w.enabled)
    .sort((a, b) => a.order - b.order);

  return (
    <div className="flex flex-col gap-0">
      {sortedWidgets.map((widget) => renderWidget(widget, contextData))}
    </div>
  );
}
