'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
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
  const [isLocalDev, setIsLocalDev] = useState(false);
  const isAdmin = Boolean(user?.isAdmin || user?.roles?.includes('ADMIN'));

  useEffect(() => {
    setIsLocalDev(
      process.env.NODE_ENV !== 'production' &&
        !process.env.NEXT_PUBLIC_VERCEL_ENV &&
        (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'),
    );
  }, []);

  if ((ready && isAdmin) || isLocalDev) {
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
