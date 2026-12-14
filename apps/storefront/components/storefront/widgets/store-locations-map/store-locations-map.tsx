'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { isUnoptimizedImageSrc } from '@/components/storefront/image-utils';
import { Clock, ExternalLink, MapPin, Navigation, Phone, Search, Star } from 'lucide-react';
import { WhatsAppIcon } from '@/components/whatsapp-icon';
import { sanitizeImageUrl, sanitizeLinkUrl, sanitizeMapEmbedUrl } from '@/lib/storefront/url-security';
import type { StoreLocationsMapProps } from '@/lib/storefront/widget-types';

const UNIT_WHATSAPP: Record<string, { phone: string; digits: string }> = {
  'loja-jurunas': { phone: '(91) 98484-7783', digits: '5591984847783' },
  'loja-pedreira-mauriti': { phone: '(91) 98412-1682', digits: '5591984121682' },
  'loja-guama': { phone: '(91) 98627-5525', digits: '5591986275525' },
  'loja-cidade-nova': { phone: '(91) 98478-6426', digits: '5591984786426' },
  'loja-sao-bras': { phone: '(91) 98496-5139', digits: '5591984965139' },
};

function parseHoursRange(text?: string) {
  if (!text) return null;
  const clean = text.trim();

  // Pattern 24h
  if (/24\s*h/i.test(clean)) {
    return {
      startMins: 0,
      endMins: 24 * 60,
    };
  }

  // Pattern A: "06h30 às 18h00" or "07:00 às 18:00"
  const rangeMatch = clean.match(/(\d{1,2})(?:[h:](\d{2}))?\s*(?:às|as|-|a)\s*(\d{1,2})(?:[h:](\d{2}))?/i);
  if (rangeMatch) {
    const startH = parseInt(rangeMatch[1], 10);
    const startM = parseInt(rangeMatch[2] || '0', 10);
    const endH = parseInt(rangeMatch[3], 10);
    const endM = parseInt(rangeMatch[4] || '0', 10);
    const endMins = (endH === 23 && endM === 59) || endH === 24 ? 24 * 60 : endH * 60 + endM;
    return {
      startMins: startH * 60 + startM,
      endMins,
    };
  }

  // Pattern B: "Fecha às 18:00"
  const closeMatch = clean.match(/fecha(?:ndo)?\s*(?:às|as)?\s*(\d{1,2})(?:[h:](\d{2}))?/i);
  if (closeMatch) {
    const endH = parseInt(closeMatch[1], 10);
    const endM = parseInt(closeMatch[2] || '0', 10);
    return {
      startMins: 7 * 60 + 30,
      endMins: endH * 60 + endM,
    };
  }

  // Pattern C: "Abre às 08:00"
  const openMatch = clean.match(/abre\s*(?:às|as)?\s*(\d{1,2})(?:[h:](\d{2}))?/i);
  if (openMatch) {
    const startH = parseInt(openMatch[1], 10);
    const startM = parseInt(openMatch[2] || '0', 10);
    return {
      startMins: startH * 60 + startM,
      endMins: 18 * 60,
    };
  }

  return null;
}

function getBelemTime(date: Date) {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Belem',
      hour: 'numeric',
      minute: 'numeric',
      hourCycle: 'h23',
      hour12: false,
      weekday: 'short',
    }).formatToParts(date);

    let hour = 0;
    let minute = 0;
    let weekday = '';
    for (const p of parts) {
      if (p.type === 'hour') hour = parseInt(p.value, 10);
      if (p.type === 'minute') minute = parseInt(p.value, 10);
      if (p.type === 'weekday') weekday = p.value;
    }

    if (hour === 24) hour = 0;

    const weekdayMap: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const dayOfWeek = weekdayMap[weekday] ?? date.getDay();
    const currentMins = hour * 60 + minute;

    return { hour, minute, dayOfWeek, currentMins };
  } catch {
    return {
      hour: date.getHours(),
      minute: date.getMinutes(),
      dayOfWeek: date.getDay(),
      currentMins: date.getHours() * 60 + date.getMinutes(),
    };
  }
}

export function isStoreOpenNow(
  loc: { hoursWeekdays?: string; hoursSaturday?: string; hoursSunday?: string; badge?: string },
  referenceDate = new Date(),
) {
  const { currentMins, dayOfWeek } = getBelemTime(referenceDate);

  let schedule = '';
  if (dayOfWeek === 0) {
    if (loc.hoursSunday) {
      schedule = loc.hoursSunday;
    } else {
      return false;
    }
  } else if (dayOfWeek === 6) {
    schedule = loc.hoursSaturday || loc.hoursWeekdays || '';
  } else {
    schedule = loc.hoursWeekdays || '';
  }

  const range = parseHoursRange(schedule);
  if (!range) {
    return false;
  }

  return currentMins >= range.startMins && currentMins < range.endMins;
}

function getStoreTitles(loc: { id: string; name: string; eyebrow?: string; displayTitle?: string }) {
  const isMatriz =
    loc.id === 'loja-sao-bras' ||
    loc.name.toLowerCase().includes('matriz') ||
    Boolean(loc.eyebrow && loc.eyebrow.toLowerCase().includes('matriz'));

  const eyebrow = loc.eyebrow || (isMatriz ? 'Comercial do Norte (Matriz)' : 'Comercial do Norte');

  let title = loc.displayTitle || '';
  if (!title) {
    if (loc.name.includes('—')) {
      title = loc.name.split('—')[1].trim();
      title = title.replace(/^Matriz\s+/i, '').replace(/^Filial\s+/i, '').trim();
    } else {
      title = loc.name.replace(/^Comercial\s+do\s+Norte\s*[-–—]?\s*/i, '').trim() || loc.name;
    }
  }

  return { eyebrow, title };
}

export function StoreLocationsMapWidget({
  title = 'Encontre nossas unidades',
  subtitle = 'Lojas mais perto de você',
  searchPlaceholder = 'Buscar unidade ou endereço',
  mapEmbedUrl = 'https://www.google.com/maps/embed?pb=!1m16!1m12!1m3!1d63816.8266816748!2d-48.4901799!3d-1.4450205!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!2m1!1sComercial%20do%20Norte%20Belem%20PA!5e0!3m2!1spt-BR!2sbr!4v1710000000000!5m2!1spt-BR!2sbr',
  locations = [],
  referenceDate: customReferenceDate,
}: StoreLocationsMapProps) {
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(locations[0]?.id ?? '');
  const [currentDate, setCurrentDate] = useState<Date>(() => customReferenceDate || new Date());

  useEffect(() => {
    if (customReferenceDate) {
      setCurrentDate(customReferenceDate);
      return;
    }
    const timer = setInterval(() => {
      setCurrentDate(new Date());
    }, 30_000);
    return () => clearInterval(timer);
  }, [customReferenceDate]);

  const filteredLocations = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return locations;
    return locations.filter(
      (loc) =>
        loc.name.toLowerCase().includes(q) ||
        loc.address.toLowerCase().includes(q) ||
        (loc.subtitle && loc.subtitle.toLowerCase().includes(q)),
    );
  }, [locations, query]);

  const activeLocation = useMemo(() => {
    if (selectedId) {
      const match = locations.find((loc) => loc.id === selectedId);
      if (match) return match;
    }
    return filteredLocations[0] || locations[0];
  }, [locations, selectedId, filteredLocations]);

  const currentMapEmbedUrl = useMemo(() => {
    if (activeLocation?.mapEmbedUrl) {
      return activeLocation.mapEmbedUrl;
    }
    if (activeLocation?.mapQueryUrl) {
      try {
        const parsed = new URL(activeLocation.mapQueryUrl);
        const q = parsed.searchParams.get('query');
        if (q) {
          return `https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed`;
        }
      } catch {
        // fallback to query
      }
    }
    if (activeLocation?.name || activeLocation?.address) {
      const q = `${activeLocation.name}, ${activeLocation.address}`;
      return `https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed`;
    }
    return sanitizeMapEmbedUrl(mapEmbedUrl, 'https://www.google.com/maps?q=Comercial+do+Norte+Belem+PA&output=embed');
  }, [activeLocation, mapEmbedUrl]);

  const mapExternalUrl = useMemo(() => {
    if (activeLocation?.mapQueryUrl) {
      return sanitizeLinkUrl(activeLocation.mapQueryUrl, 'https://www.google.com/maps/search/Comercial+do+Norte+Belem+PA');
    }
    const q = activeLocation
      ? `${activeLocation.name} ${activeLocation.address}`
      : 'Comercial do Norte Belem PA';
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
  }, [activeLocation]);

  const handleNearMe = () => {
    if (typeof window !== 'undefined' && 'geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          let closest = locations[0];
          let minDistance = Infinity;

          for (const loc of locations) {
            if (typeof loc.lat === 'number' && typeof loc.lng === 'number') {
              const d = Math.hypot(loc.lat - latitude, loc.lng - longitude);
              if (d < minDistance) {
                minDistance = d;
                closest = loc;
              }
            }
          }

          if (closest) {
            setSelectedId(closest.id);
            setQuery('');
          }
        },
        () => {
          window.open('https://www.google.com/maps/search/Comercial+do+Norte+Belem+PA', '_blank', 'noopener,noreferrer');
        },
        { enableHighAccuracy: true, timeout: 5000 },
      );
    } else {
      window.open('https://www.google.com/maps/search/Comercial+do+Norte+Belem+PA', '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <section aria-label={title} className="w-full pt-4">
      <div className="rounded-t-[32px] bg-[#0B0C10] pb-12 pt-10 text-white sm:pt-12">
        <div className="cn-container">
          {/* Header Centralizado com Barra Vermelha Oficial */}
          <div className="mb-8 text-center">
            <p className="text-base font-medium text-zinc-400 sm:text-lg">
              {title}
            </p>
            <h2 className="mt-0.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              {subtitle}
            </h2>
            <div className="mx-auto mt-2.5 h-1 w-28 rounded-full bg-[#E2091E]" />
          </div>

          {/* Grid: Coluna Esquerda (Busca + Cards) e Coluna Direita (Mapa) */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
            {/* Coluna Esquerda: Busca + Cards de Unidades em Dark Mode Limpo */}
            <div className="flex flex-col gap-3 lg:col-span-5">
              {/* Barra de Busca no Topo da Coluna Esquerda */}
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
                <input
                  aria-label={searchPlaceholder}
                  className="h-11 w-full rounded-xl border border-white/15 bg-[#14161D] pl-10 pr-28 text-xs font-medium text-white placeholder:text-zinc-500 outline-none transition focus:border-white/40 focus:ring-1 focus:ring-white/20"
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={searchPlaceholder}
                  type="text"
                  value={query}
                />
                <button
                  className="absolute right-2 top-1/2 inline-flex -translate-y-1/2 items-center gap-1 rounded-lg border border-white/10 bg-white/10 px-2.5 py-1.5 text-[10px] font-semibold text-zinc-200 transition hover:bg-white/20 hover:text-white"
                  onClick={handleNearMe}
                  type="button"
                >
                  <Navigation className="size-3 text-zinc-400" />
                  <span>Perto de mim</span>
                </button>
              </div>

              {/* Lista de Unidades com Scrollbar Dark Minimalista */}
              <div className="@container custom-scrollbar flex max-h-[580px] flex-col gap-3 overflow-y-auto pr-2 [scrollbar-color:rgba(255,255,255,0.2)_transparent] [scrollbar-width:thin] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-white/20 hover:[&::-webkit-scrollbar-thumb]:bg-white/35 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar]:w-1.5">
                {filteredLocations.length > 0 ? (
                  filteredLocations.map((loc) => {
                    const isSelected = activeLocation?.id === loc.id;
                    const isAberto = isStoreOpenNow(loc, currentDate);
                    const statusLabel = isAberto ? 'Aberto' : 'Fechado';
                    const unitContact = UNIT_WHATSAPP[loc.id];
                    const isSaoBras = loc.id === 'loja-sao-bras';

                    return (
                      <div
                        aria-pressed={isSelected}
                        className={`cursor-pointer gap-3.5 rounded-2xl border p-3.5 transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${
                          isSaoBras ? 'relative grid grid-cols-[auto_minmax(0,1fr)] gap-x-2 gap-y-2 @[444px]:grid-cols-[auto_minmax(0,1fr)_auto] @[444px]:gap-x-3.5' : 'flex'
                        } ${
                          isSelected
                            ? 'border-zinc-400/80 bg-[#171A24] text-white shadow-xl ring-1 ring-white/15'
                            : 'border-white/10 bg-[#12141B] text-zinc-300 hover:border-white/25 hover:bg-[#151822]'
                        }`}
                        key={loc.id}
                        onClick={() => setSelectedId(loc.id)}
                        onKeyDown={(e) => {
                          if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                            e.preventDefault();
                            setSelectedId(loc.id);
                          }
                        }}
                        role="button"
                        tabIndex={0}
                      >
                        {/* Miniatura da Fachada da Loja à Esquerda */}
                        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-zinc-900">
                          {(() => {
                            const thumbSrc = sanitizeImageUrl(loc.imageUrl, '/assets/HOME Vitrine/S0-FOOTER/loja-comercial-do-norte-jurunas.webp');
                            return (
                              <Image
                                alt={loc.name}
                                className="size-full object-cover"
                                height={140}
                                loading="lazy"
                                sizes="96px"
                                src={thumbSrc}
                                unoptimized={isUnoptimizedImageSrc(thumbSrc)}
                                width={140}
                              />
                            );
                          })()}
                        </div>

                        {/* Dados da Unidade à Direita */}
                        <div className="flex min-w-0 flex-1 flex-col justify-between">
                          <div>
                            {(() => {
                              const { eyebrow, title: storeTitle } = getStoreTitles(loc);
                              return (
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0 flex-1">
                                    <span className={`block text-[11px] font-medium tracking-wide text-zinc-400 ${isSaoBras && loc.ratingText ? 'pr-16 @[444px]:pr-0' : ''}`}>
                                      {eyebrow}
                                    </span>
                                    <h3 className="truncate text-sm font-extrabold tracking-tight text-white sm:text-base">
                                      {storeTitle}
                                    </h3>
                                  </div>
                                  {loc.ratingText && (
                                    <span className={`inline-flex shrink-0 items-center gap-1 pt-0.5 text-[11px] font-medium text-zinc-300 ${isSaoBras ? 'absolute right-3.5 top-3.5' : ''}`}>
                                      <Star className="size-3 fill-zinc-400 text-zinc-400" />
                                      <span>{loc.ratingText}</span>
                                    </span>
                                  )}
                                </div>
                              );
                            })()}

                            {isSaoBras ? (
                              <p className="mt-1 flex items-start gap-1 text-[11px] leading-snug text-zinc-400">
                                <MapPin aria-hidden="true" className="mt-0.5 size-3 shrink-0" />
                                <span>Av. Rômulo Maiorana, 115<br />São Brás, Belém - PA</span>
                              </p>
                            ) : (
                              <p className="mt-1 line-clamp-1 text-[11px] text-zinc-400">
                                <MapPin className="mr-1 inline size-3 text-zinc-400" />
                                {loc.address}
                              </p>
                            )}
                          </div>

                          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                            <span className="inline-flex items-center gap-1.5 text-zinc-300">
                              <Clock className={`size-3.5 ${isAberto ? 'text-white' : 'text-rose-400'}`} />
                              <strong className={isAberto ? 'font-semibold text-white' : 'font-semibold text-rose-400'}>
                                {statusLabel}
                              </strong>
                              <span className="text-zinc-400">· {loc.hoursWeekdays}</span>
                            </span>

                            {!isSaoBras && unitContact && (
                              <a
                                aria-label={`WhatsApp ${loc.name}: ${unitContact.phone}`}
                                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#07351f] px-3 py-1.5 text-[11px] font-semibold text-[#25D366] transition-colors hover:bg-[#0a4529] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                                href={`https://wa.me/${unitContact.digits}`}
                                onClick={(e) => e.stopPropagation()}
                                rel="noopener noreferrer"
                                target="_blank"
                              >
                                <svg aria-hidden="true" className="size-4 shrink-0" fill="currentColor" viewBox="0 0 24 24">
                                  <path d="M12.04 2a9.93 9.93 0 0 0-8.6 14.9L2 22l5.24-1.37A9.94 9.94 0 1 0 12.04 2Zm0 18.2a8.2 8.2 0 0 1-4.18-1.14l-.3-.18-3.11.82.83-3.03-.2-.31a8.23 8.23 0 1 1 6.96 3.84Zm4.52-6.16c-.25-.12-1.47-.72-1.7-.8-.22-.08-.38-.12-.55.12-.16.25-.64.8-.78.96-.15.17-.29.19-.54.06-.24-.12-1.04-.38-1.98-1.22-.73-.65-1.23-1.46-1.37-1.7-.14-.25-.02-.38.1-.5.11-.12.25-.29.37-.43.12-.14.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.13-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.43.06-.65.31-.23.24-.87.85-.87 2.05s.89 2.37 1.01 2.53c.13.16 1.75 2.67 4.24 3.74.59.26 1.05.41 1.41.52.6.19 1.14.16 1.57.1.48-.07 1.47-.6 1.68-1.18.2-.57.2-1.06.14-1.17-.06-.1-.22-.16-.47-.28Z" />
                                </svg>
                                <span>{unitContact.phone}</span>
                              </a>
                            )}
                            {!unitContact && loc.phone && (
                              <a
                                aria-label={`Telefone ${loc.name}: ${loc.phone}`}
                                className="inline-flex items-center whitespace-nowrap rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white"
                                href={`tel:+55${loc.phone.replace(/\D/g, '')}`}
                                onClick={(event) => event.stopPropagation()}
                              >
                                {loc.phone}
                              </a>
                            )}
                          </div>
                        </div>
                        {isSaoBras && unitContact && (
                          <div className="col-span-2 flex flex-wrap items-start justify-end gap-x-2 gap-y-1 @[444px]:col-span-1 @[444px]:flex-col @[444px]:items-end @[444px]:pt-5">
                            <a
                              aria-label="Telefone São Brás: (91) 3246-4908"
                              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-white/15"
                              href="tel:+559132464908"
                              onClick={(event) => event.stopPropagation()}
                            >
                              <Phone aria-hidden="true" className="size-3.5 shrink-0" />
                              (91) 3246-4908
                            </a>
                            <div className="text-center text-[#25D366]">
                              <a
                                aria-label={`WhatsApp ${loc.name}, Atacado: ${unitContact.phone}`}
                                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#07351f] px-2.5 py-1.5 text-[11px] font-semibold hover:bg-[#0a4529]"
                                href={`https://wa.me/${unitContact.digits}`}
                                onClick={(event) => event.stopPropagation()}
                                rel="noopener noreferrer"
                                target="_blank"
                              >
                                <WhatsAppIcon className="size-4 shrink-0" />
                                {unitContact.phone}
                              </a>
                              <p className="mt-0.5 text-[10px] leading-tight">(WhatsApp Atacado)</p>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#12141B] p-8 text-center">
                    <Search className="mb-2 size-6 text-zinc-500" />
                    <p className="text-sm font-semibold text-zinc-200">Nenhuma unidade encontrada</p>
                    <p className="mt-1 text-xs text-zinc-400">Tente buscar por outro bairro ou endereço</p>
                    <button
                      className="mt-3 inline-flex items-center rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/20"
                      onClick={() => setQuery('')}
                      type="button"
                    >
                      Limpar busca
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Coluna Direita: Mapa Google Embed Interativo */}
            <div className="relative min-h-[440px] lg:min-h-[635px] h-full overflow-hidden rounded-2xl border border-white/15 bg-[#12141B] shadow-2xl lg:col-span-7">
              {/* Botão de Atalho para Abrir a Rota Direta no Google Maps */}
              <a
                className="absolute right-3.5 top-3.5 z-10 inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-[#0B0C10]/90 px-3 py-1.5 text-xs font-semibold text-white shadow-xl backdrop-blur-md transition hover:border-white/40 hover:bg-[#14161D]"
                href={mapExternalUrl}
                rel="noopener noreferrer"
                target="_blank"
                title="Abrir rota no Google Maps"
              >
                <Navigation className="size-3.5 text-zinc-300" />
                <span>Como chegar</span>
                <ExternalLink className="size-3 text-zinc-400" />
              </a>

              {/* Iframe Interativo do Mapa que Atualiza ao Selecionar Unidade */}
              <iframe
                allowFullScreen
                className="size-full min-h-[440px] lg:min-h-[635px] border-0"
                key={activeLocation?.id || 'default-map'}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                src={currentMapEmbedUrl}
                title={`Mapa da unidade ${activeLocation?.name || 'Comercial do Norte'}`}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
