interface ProductSpecsProps {
  specifications: Record<string, string>;
}

export function ProductSpecs({ specifications }: ProductSpecsProps) {
  const entries = Object.entries(specifications);
  if (entries.length === 0) return null;

  return (
    <section aria-labelledby="specs-heading" className="pt-8 border-t border-line">
      <h2 id="specs-heading" className="font-display text-lg font-bold text-ink mb-4">
        Especificaciones técnicas
      </h2>
      <dl className="divide-y divide-line border-t border-b border-line">
        {entries.map(([key, value]) => (
          <div
            key={key}
            className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 text-sm"
          >
            <dt className="text-muted capitalize">{key.replace(/_/g, ' ')}</dt>
            <dd className="sm:col-span-2 font-mono text-ink tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
