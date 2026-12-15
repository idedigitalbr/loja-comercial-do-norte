'use client';

import React, { useState } from 'react';
import { ElementorAddSectionBox } from './editor/elementor-add-section-box';
import { ElementorSectionWrapper } from './editor/elementor-section-wrapper';
import { useElementor } from './editor/elementor-context';
import { HomeQuoteCta } from './home-quote-cta';
import { renderWidget } from '@/lib/storefront/widget-registry';
import type { PageComposition, WidgetContextData } from '@/lib/storefront/widget-types';

const QUOTE_CTA_AFTER = new Set([
  's02-contained-hero',
  's09-faixa-ofertas-imperdiveis',
  's18-avaliacoes-google',
]);

export function EditableHomeView({
  contextData,
}: {
  contextData: WidgetContextData;
  initialComposition?: PageComposition;
}) {
  const { composition, isEditing, previewMode } = useElementor();
  const [activeInsertBox, setActiveInsertBox] = useState<{
    index: number;
    position: 'above' | 'below';
  } | null>(null);

  const sortedWidgets = [...composition.widgets].sort((a, b) => a.order - b.order);

  return (
    <div className="flex min-h-[50vh] flex-col gap-0">
      {sortedWidgets.map((widget, index) => (
        <React.Fragment key={widget.id}>
          {activeInsertBox?.index === index && activeInsertBox.position === 'above' && isEditing && !previewMode ? (
            <div className="relative animate-in fade-in slide-in-from-top-2 duration-150">
              <ElementorAddSectionBox
                initialOpen
                insertIndex={index}
                onClose={() => setActiveInsertBox(null)}
              />
            </div>
          ) : null}

          <ElementorSectionWrapper
            index={index}
            onAddAbove={() =>
              setActiveInsertBox(
                activeInsertBox?.index === index && activeInsertBox.position === 'above'
                  ? null
                  : { index, position: 'above' },
              )
            }
            onAddBelow={() =>
              setActiveInsertBox(
                activeInsertBox?.index === index && activeInsertBox.position === 'below'
                  ? null
                  : { index, position: 'below' },
              )
            }
            totalWidgets={sortedWidgets.length}
            widget={widget}
          >
            {renderWidget(widget, contextData)}
          </ElementorSectionWrapper>

          {widget.enabled && (!isEditing || previewMode) && QUOTE_CTA_AFTER.has(widget.id) ? (
            <HomeQuoteCta />
          ) : null}

          {activeInsertBox?.index === index && activeInsertBox.position === 'below' && isEditing && !previewMode ? (
            <div className="relative animate-in fade-in slide-in-from-top-2 duration-150">
              <ElementorAddSectionBox
                initialOpen
                insertIndex={index + 1}
                onClose={() => setActiveInsertBox(null)}
              />
            </div>
          ) : null}
        </React.Fragment>
      ))}

      {isEditing && !previewMode ? <ElementorAddSectionBox insertIndex={sortedWidgets.length} /> : null}
    </div>
  );
}
