'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { ElementorEditorProvider, useElementor } from './editor/elementor-editor-context';
import { ElementorCanvas } from './editor/elementor-canvas';
import type { PageComposition } from '@/lib/storefront/widget-types';

const ElementorTopBar = dynamic(
  () => import('./editor/elementor-top-bar').then((m) => m.ElementorTopBar),
  { ssr: false },
);
const ElementorDraftBanner = dynamic(
  () => import('./editor/elementor-draft-banner').then((m) => m.ElementorDraftBanner),
  { ssr: false },
);
const ElementorTogglePill = dynamic(
  () => import('./editor/elementor-toggle-pill').then((m) => m.ElementorTogglePill),
  { ssr: false },
);
const ElementorMediaModal = dynamic(
  () => import('./editor/elementor-media-modal').then((m) => m.ElementorMediaModal),
  { ssr: false },
);
const ElementorLinkModal = dynamic(
  () => import('./editor/elementor-link-modal').then((m) => m.ElementorLinkModal),
  { ssr: false },
);
const ElementorRevisionsModal = dynamic(
  () => import('./editor/elementor-revisions-modal').then((m) => m.ElementorRevisionsModal),
  { ssr: false },
);

function ElementorGlobalMediaModal() {
  const { mediaModalState, closeMediaModal, updateSlideInWidget, updateWidgetNestedField } = useElementor();
  if (!mediaModalState.isOpen) return null;

  return (
    <ElementorMediaModal
      currentImageUrl={mediaModalState.currentUrl}
      isOpen={mediaModalState.isOpen}
      onClose={closeMediaModal}
      onSelectImage={(imageUrl, altText) => {
        if (!mediaModalState.widgetId) return;
        if (mediaModalState.fieldPath) {
          updateWidgetNestedField(mediaModalState.widgetId, mediaModalState.fieldPath, imageUrl);
        } else if (mediaModalState.slideId) {
          updateSlideInWidget(mediaModalState.widgetId, mediaModalState.slideId, {
            imageUrl,
            altText: altText || undefined,
          });
        }
      }}
      slideTitle={mediaModalState.slideTitle}
      title="Selecionar ou Enviar Imagem do Banner"
    />
  );
}

function ElementorGlobalLinkModal() {
  const { linkModalState, closeLinkModal, updateSlideInWidget, updateWidgetNestedField } = useElementor();
  if (!linkModalState.isOpen) return null;

  return (
    <ElementorLinkModal
      currentImageUrl={linkModalState.currentImageUrl}
      currentLinkUrl={linkModalState.currentLinkUrl}
      isOpen={linkModalState.isOpen}
      onClose={closeLinkModal}
      onSaveLink={(linkUrl) => {
        if (!linkModalState.widgetId) return;
        if (linkModalState.fieldPath) {
          updateWidgetNestedField(linkModalState.widgetId, linkModalState.fieldPath, linkUrl);
        } else if (linkModalState.slideId) {
          updateSlideInWidget(linkModalState.widgetId, linkModalState.slideId, {
            linkUrl,
          });
        }
      }}
      slideTitle={linkModalState.slideTitle}
    />
  );
}

function StorefrontEditorChrome() {
  const { canEdit } = useElementor();
  if (!canEdit) return null;

  return (
    <>
      <ElementorDraftBanner />
      <ElementorTopBar />
      <ElementorGlobalMediaModal />
      <ElementorGlobalLinkModal />
      <ElementorRevisionsModal />
    </>
  );
}

function StorefrontEditorToggle() {
  const { canEdit } = useElementor();
  if (!canEdit) return null;
  return <ElementorTogglePill />;
}

export function StorefrontShell({
  header,
  children,
  footer,
  initialComposition,
}: {
  header: React.ReactNode;
  children: React.ReactNode;
  footer: React.ReactNode;
  initialComposition?: PageComposition;
}) {
  const pathname = usePathname();
  const isAuthPage = pathname === '/login' || pathname?.startsWith('/login/');
  const isVideoPage = pathname === '/video' || pathname?.startsWith('/video');

  if (isVideoPage) {
    return (
      <div className="min-h-screen bg-[#001438] text-white">
        {children}
      </div>
    );
  }

  if (isAuthPage) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
        {children}
        <footer className="py-6 text-center text-xs text-slate-400 border-t border-slate-200 bg-white">
          <p>© {new Date().getFullYear()} Comercial do Norte - Todos os direitos reservados. Belém/PA.</p>
        </footer>
      </div>
    );
  }

  return (
    <ElementorEditorProvider initialComposition={initialComposition}>
      <StorefrontEditorChrome />

      <ElementorCanvas>
        {header}
        {children}
        {footer}
      </ElementorCanvas>

      <StorefrontEditorToggle />
    </ElementorEditorProvider>
  );
}
