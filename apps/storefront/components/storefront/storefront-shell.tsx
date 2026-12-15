'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/components/auth-provider';
import type { PageComposition } from '@/lib/storefront/widget-types';

const EditorStorefrontShell = dynamic(
  () => import('./editor/editor-storefront-shell').then((module) => module.EditorStorefrontShell),
  { ssr: false },
);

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
  const { user, ready } = useAuth();
  const [isLocalDev, setIsLocalDev] = useState(false);
  const isAuthPage = pathname === '/login' || pathname?.startsWith('/login/');
  const isVideoPage = pathname === '/video' || pathname?.startsWith('/video');
  const isAdmin = Boolean(user?.isAdmin || user?.roles?.includes('ADMIN'));
  useEffect(() => {
    setIsLocalDev(
      process.env.NODE_ENV !== 'production' &&
        !process.env.NEXT_PUBLIC_VERCEL_ENV &&
        (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'),
    );
  }, []);

  if (isVideoPage) {
    return <div className="min-h-screen bg-[#001438] text-white">{children}</div>;
  }

  if (isAuthPage) {
    return (
      <div className="flex min-h-screen flex-col justify-between bg-slate-50">
        {children}
        <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-400">
          <p>© {new Date().getFullYear()} Comercial do Norte - Todos os direitos reservados. Belém/PA.</p>
        </footer>
      </div>
    );
  }

  if ((ready && isAdmin) || isLocalDev) {
    return (
      <EditorStorefrontShell
        footer={footer}
        header={header}
        initialComposition={initialComposition}
      >
        {children}
      </EditorStorefrontShell>
    );
  }

  return (
    <div className="min-h-screen w-full bg-white transition-all duration-300">
      <div className="w-full">
        {header}
        {children}
        {footer}
      </div>
    </div>
  );
}
