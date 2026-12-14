'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { sanitizeImageUrl, sanitizeLinkUrl } from '@/lib/storefront/url-security';
import { BookOpen, ChevronRight } from 'lucide-react';
import { InlineImageEditorOverlay } from '@/components/storefront/editor/inline-image-editor-overlay';

export interface VideoArticleCardProps {
  id?: string;
  title: string;
  imageUrl: string;
  tags?: string[];
  paragraphs?: string[];
  ctaLabel?: string;
  ctaUrl?: string;
  widgetId?: string;
  index?: number;
  className?: string;
  variant?: 'default' | 'confeitaria';
}

export function VideoArticleCard({
  title,
  imageUrl,
  tags = [],
  paragraphs = [],
  ctaLabel = 'Ver Completo',
  ctaUrl = '/post',
  widgetId,
  index,
  className = '',
  variant = 'default',
}: VideoArticleCardProps) {
  // Corrige destinos antigos já salvos na composição da vitrine.
  const legacyDestinations: Record<string, string> = {
    '/loja?q=kraft': '/post/embalagens-kraft-para-o-seu-delivery',
    '/loja?q=copo': '/post/copos-e-tampas-para-acai-e-cafe',
    '/categoria/confeitaria': '/post',
  };
  const destination = sanitizeLinkUrl(legacyDestinations[ctaUrl] ?? ctaUrl, '/post');
  const safeImageUrl = sanitizeImageUrl(imageUrl, '/assets/explica-ai/video-screen-girl.png');

  return (
    <article
      className={`group relative flex flex-row items-stretch rounded-[20px] xs:rounded-[22px] lg:rounded-[20px] bg-white p-2 xs:p-2.5 sm:p-3 shadow-sm transition-all hover:shadow-md h-[184px] xs:h-[188px] sm:h-[192px] lg:h-[184px] xl:h-[190px] ${className}`}
    >
      {/* Coluna 1: Foto com Botão Play */}
      <div className="relative w-[45%] xs:w-[46%] shrink-0 overflow-hidden rounded-[14px] xs:rounded-[16px] lg:rounded-[14px] bg-slate-100">
        <Image
          src={safeImageUrl}
          alt={title}
          fill
          sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 90vw"
          className={`object-cover ${
            variant === 'confeitaria' ? 'object-center' : 'object-top'
          } transition-transform duration-300 group-hover:scale-105`}
        />
        <Link
          href={destination}
          aria-label={`Ver conteúdo: ${title}`}
          className="absolute inset-0 flex items-center justify-center bg-black/5 group-hover:bg-black/15 transition-colors"
        >
          {variant !== 'confeitaria' && (
            <span className="flex size-8.5 sm:size-9 items-center justify-center rounded-full bg-[#e2091e] text-white shadow-md transition-transform duration-200 group-hover:scale-110">
              <BookOpen aria-hidden="true" className="size-3.5 sm:size-4" />
            </span>
          )}
        </Link>
        {widgetId && typeof index === 'number' ? (
          <InlineImageEditorOverlay
            canAdd={false}
            canRemove={false}
            currentLinkUrl={ctaUrl}
            fieldPath={`items.${index}.imageUrl`}
            linkFieldPath={`items.${index}.ctaUrl`}
            previewUrl={imageUrl}
            slideIndex={index}
            title={`Vídeo/Artigo: ${title}`}
            widgetId={widgetId}
          />
        ) : null}
      </div>

      {/* Coluna 2: Conteúdo (Tags, Título, Tópicos, CTA) */}
      <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5 pl-2 xs:pl-2.5 pr-1">
        {/* Topo: Tags e Título */}
        <div>
          {tags.length > 0 && (
            <div className="mb-1 flex flex-wrap gap-1">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className={`rounded-full px-2 py-0.5 text-[8.5px] xs:text-[9px] font-bold uppercase tracking-wider leading-none ${
                    variant === 'confeitaria'
                      ? 'bg-[#fae8eb] text-[#b82344]'
                      : 'bg-[#fde8ea] text-[#d6112c]'
                  }`}
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
          <h3 className="line-clamp-2 text-[12px] xs:text-[12.5px] sm:text-[13px] xl:text-[13px] font-bold leading-snug text-[#0c2340]">
            <Link
              href={destination}
              className={
                variant === 'confeitaria'
                  ? 'text-[#2e0e12] hover:text-[#b82344] transition-colors'
                  : 'hover:text-[#cb001c] transition-colors'
              }
            >
              {title}
            </Link>
          </h3>
        </div>

        {/* Meio: Tópicos explicativos sem truncamento */}
        {paragraphs.length > 0 && (
          <div
            className={`my-auto py-0.5 space-y-0.5 text-[9.5px] xs:text-[10px] sm:text-[10.5px] xl:text-[10.5px] leading-[1.3] text-[#55667e] ${
              variant === 'confeitaria' ? 'line-clamp-3' : ''
            }`}
          >
            {paragraphs.map((paragraph, pIdx) => (
              <p key={pIdx}>{paragraph}</p>
            ))}
          </div>
        )}

        {/* Base: Botão Ver Completo estilo pílula */}
        <Link
          href={destination}
          className={`inline-flex w-full items-center justify-center gap-1 rounded-full border py-1 xs:py-1.5 px-2 text-[10px] xs:text-[10.5px] sm:text-[11px] font-bold transition-colors text-center shrink-0 ${
            variant === 'confeitaria'
              ? 'border-[#a81c37] text-[#a81c37] hover:bg-[#fae8eb] hover:border-[#861229]'
              : 'border-[#e2091e] text-[#e2091e] hover:bg-red-50 hover:border-[#c4001a]'
          }`}
        >
          <span>{ctaLabel}</span>
          <ChevronRight aria-hidden="true" className="size-2.5 sm:size-3 stroke-[2.5]" />
        </Link>
      </div>
    </article>
  );
}
