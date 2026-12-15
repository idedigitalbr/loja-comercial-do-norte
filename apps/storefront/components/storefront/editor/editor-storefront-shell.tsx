'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { ElementorCanvas } from './elementor-canvas';
import { useElementor } from './elementor-context';
import { ElementorEditorProvider } from './elementor-editor-context';
import type { PageComposition } from '@/lib/storefront/widget-types';

const ElementorTopBar = dynamic(
  () => import('./elementor-top-bar').then((module) => module.ElementorTopBar),
  { ssr: false },
);
const ElementorDraftBanner = dynamic(
  () => import('./elementor-draft-banner').then((module) => module.ElementorDraftBanner),
  { ssr: false },
);
const ElementorTogglePill = dynamic(
  () => import('./elementor-toggle-pill').then((module) => module.ElementorTogglePill),
  { ssr: false },
);
const ElementorMediaModal = dynamic(
  () => import('./elementor-media-modal').then((module) => module.ElementorMediaModal),
  { ssr: false },
);
const ElementorLinkModal = dynamic(
  () => import('./elementor-link-modal').then((module) => module.ElementorLinkModal),
  { ssr: false },
);
const ElementorRevisionsModal = dynamic(
  () => import('./elementor-revisions-modal').then((module) => module.ElementorRevisionsModal),
  { ssr: false },
);

function EditorChrome() {
  const { canEdit } = useElementor();
  if (!canEdit) return null;

  return (
    <>
      <ElementorDraftBanner />
      <ElementorTopBar />
      <EditorMediaModal />
      <EditorLinkModal />
      <ElementorRevisionsModal />
    </>
  );
}

function EditorMediaModal() {
  const { mediaModalState, closeMediaModal, updateSlideInWidget, updateWidgetNestedField } = useElementor();
  if (!mediaModalState.isOpen) return null;

  return (
    <ElementorMediaModal
      currentImageUrl={mediaModalState.currentUrl}
      isOpen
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

function EditorLinkModal() {
  const { linkModalState, closeLinkModal, updateSlideInWidget, updateWidgetNestedField } = useElementor();
  if (!linkModalState.isOpen) return null;

  return (
    <ElementorLinkModal
      currentImageUrl={linkModalState.currentImageUrl}
      currentLinkUrl={linkModalState.currentLinkUrl}
      isOpen
      onClose={closeLinkModal}
      onSaveLink={(linkUrl) => {
        if (!linkModalState.widgetId) return;
        if (linkModalState.fieldPath) {
          updateWidgetNestedField(linkModalState.widgetId, linkModalState.fieldPath, linkUrl);
        } else if (linkModalState.slideId) {
          updateSlideInWidget(linkModalState.widgetId, linkModalState.slideId, { linkUrl });
        }
      }}
      slideTitle={linkModalState.slideTitle}
    />
  );
}

function EditorToggle() {
  const { canEdit } = useElementor();
  return canEdit ? <ElementorTogglePill /> : null;
}

export function EditorStorefrontShell({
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
  return (
    <ElementorEditorProvider initialComposition={initialComposition}>
      <EditorChrome />
      <ElementorCanvas>
        {header}
        {children}
        {footer}
      </ElementorCanvas>
      <EditorToggle />
    </ElementorEditorProvider>
  );
}
