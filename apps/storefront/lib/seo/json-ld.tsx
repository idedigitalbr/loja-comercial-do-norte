import { jsonLdToScriptContent } from './structured-data';

/** Renderiza um bloco JSON-LD. Aceita null/undefined para construções condicionais (ex.: Event sem data real). */
export function JsonLd({ data }: { data: unknown }) {
  if (!data) return null;
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonLdToScriptContent(data) }}
    />
  );
}
