import { createContext, useContext } from 'react';
import { defaultHomeComposition } from '@/lib/storefront/home-configuration';
import type { ElementorContextValue } from './elementor-editor-context';

export const ElementorContext = createContext<ElementorContextValue | null>(null);

const PUBLIC_ELEMENTOR_CONTEXT = new Proxy(
  {
    isEditing: false,
    previewMode: false,
    viewport: 'desktop',
    showNavigator: false,
    activeTab: 'content',
    composition: defaultHomeComposition,
    selectedWidgetId: null,
    hasDraft: false,
    canEdit: false,
    hasUnsavedChanges: false,
    saveMessage: null,
    panelCollapsed: true,
    canUndo: false,
    canRedo: false,
    mediaModalState: { isOpen: false },
    linkModalState: { isOpen: false },
    revisionsModalOpen: false,
    revisions: [],
  } as unknown as ElementorContextValue,
  {
    get(target, property) {
      if (property in target) return target[property as keyof ElementorContextValue];
      return () => undefined;
    },
  },
);

export function useElementor() {
  return useContext(ElementorContext) ?? PUBLIC_ELEMENTOR_CONTEXT;
}
