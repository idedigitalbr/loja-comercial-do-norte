'use client';

import dynamic from 'next/dynamic';
import { useAuth } from '@/components/auth-provider';
import { defaultHomeComposition } from '@/lib/storefront/home-configuration';
import type { PageComposition, WidgetContextData } from '@/lib/storefront/widget-types';
import { PublicHomeView } from './public-home-view';

const EditableHomeView = dynamic(
  () => import('./editable-home-view').then((module) => module.EditableHomeView),
  { ssr: false },
);

export function HomeView({
  contextData,
  initialComposition,
}: {
  contextData: WidgetContextData;
  initialComposition?: PageComposition;
}) {
  const { user, ready } = useAuth();
  const isAdmin = Boolean(user?.isAdmin || user?.roles?.includes('ADMIN'));

  if (ready && isAdmin) {
    return (
      <EditableHomeView
        contextData={contextData}
        initialComposition={initialComposition ?? defaultHomeComposition}
      />
    );
  }

  return (
    <PublicHomeView
      contextData={contextData}
      composition={initialComposition ?? defaultHomeComposition}
    />
  );
}
