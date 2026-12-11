export const CATALOG_SEARCH_DELAY_MS = 350;

export function isProductCatalogPath(pathname: string) {
  return /^\/(?:loja\/?$|(?:categoria|marca|segmento|tag)\/[^/]+\/?$)/.test(pathname);
}

export function catalogSearchHref(pathname: string, search: string, term: string) {
  const params = new URLSearchParams(search);
  if (term) params.set('q', term);
  else params.delete('q');
  params.delete('pagina');
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

export function catalogSuggestionsHref(pathname: string, search: string, term: string) {
  const params = new URLSearchParams({ q: term });
  if (isProductCatalogPath(pathname)) {
    const current = new URLSearchParams(search);
    for (const filter of ['categoria', 'marca', 'segmento', 'tag', 'ordem', 'precoMin', 'precoMax', 'entrega', 'oferta', 'promocao']) {
      const value = current.get(filter);
      if (value) params.set(filter, value);
    }
    const [, filter, slug] = pathname.split('/');
    if (slug && !params.has(filter)) params.set(filter, slug);
  }
  return `/api/catalog/suggestions?${params}`;
}
