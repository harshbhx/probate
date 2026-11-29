// Renders one JSON-LD block. "<" is escaped so no value can close the script tag. A data block is never executed, so the
// site's Content Security Policy needs no hash for it.
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}
