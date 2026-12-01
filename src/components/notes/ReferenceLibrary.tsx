import { useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { Library, Loader2, Search, ExternalLink } from 'lucide-react';
import { searchLibraries, type LibraryResult } from '@/lib/references.functions';

const REGIONS: LibraryResult['region'][] = ['USA', 'UK', 'EU', 'Japan'];

interface ReferenceLibraryProps {
  defaultQuery?: string;
  onAttach?: (context: string) => void;
}

export function ReferenceLibrary({ defaultQuery = '', onAttach }: ReferenceLibraryProps) {
  const [query, setQuery] = useState(defaultQuery);
  const [results, setResults] = useState<LibraryResult[] | null>(null);
  const [loading, setLoading] = useState(false);
  const run = useServerFn(searchLibraries);

  const submit = async () => {
    const term = query.trim();
    if (!term || loading) return;
    setLoading(true);
    try {
      const res = await run({ data: { query: term } });
      setResults(res.results);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const attach = () => {
    if (!results || !onAttach) return;
    const text = results
      .filter((r) => r.hits.length)
      .map(
        (r) =>
          `## ${r.source} (${r.region})\n` +
          r.hits.map((h) => `- ${h.title}${h.detail ? ` — ${h.detail}` : ''}${h.url ? ` (${h.url})` : ''}`).join('\n')
      )
      .join('\n\n');
    onAttach(`VERIFIED LIBRARY REFERENCES FOR "${query}":\n\n${text}`);
  };

  return (
    <section className="max-w-4xl mx-auto print:hidden">
      <div className="border-2 border-foreground bg-card p-6 shadow-[6px_6px_0_0_hsl(var(--foreground))]">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 border-2 border-foreground flex items-center justify-center">
            <Library className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-bold text-foreground leading-tight">Global Science Library</h2>
            <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground font-bold">
              USA · UK · EU · Japan — 11 open databases
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            aria-label="Search global science libraries"
            placeholder="benzene, Bohr model, thermodynamics..."
            className="flex-1 bg-background border-2 border-foreground px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-foreground"
          />
          <button
            onClick={submit}
            disabled={loading}
            aria-label="Search libraries"
            className="border-2 border-foreground bg-foreground text-background px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            Search
          </button>
        </div>

        {results && (
          <div className="mt-6 space-y-6">
            {onAttach && results.some((r) => r.hits.length) && (
              <button
                onClick={attach}
                className="text-[10px] uppercase tracking-[0.2em] font-bold border-2 border-foreground px-3 py-2 hover:bg-accent"
              >
                Use these sources in my notes
              </button>
            )}
            {REGIONS.map((region) => {
              const group = results.filter((r) => r.region === region);
              if (!group.length) return null;
              return (
                <div key={region}>
                  <h3 className="text-[10px] uppercase tracking-[0.3em] font-black border-b-2 border-foreground pb-1 mb-3">
                    {region}
                  </h3>
                  <div className="space-y-4">
                    {group.map((r) => (
                      <div key={r.source}>
                        <p className="text-xs font-bold text-foreground">{r.source}</p>
                        {r.hits.length === 0 ? (
                          <p className="text-xs text-muted-foreground">
                            {r.error ? `Unavailable (${r.error})` : 'No results'}
                          </p>
                        ) : (
                          <ul className="mt-1 space-y-1">
                            {r.hits.map((h, i) => (
                              <li key={i} className="text-xs text-muted-foreground leading-snug">
                                {h.url ? (
                                  <a
                                    href={h.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-foreground font-medium underline inline-flex items-start gap-1"
                                  >
                                    {h.title}
                                    <ExternalLink className="w-3 h-3 mt-0.5 shrink-0" />
                                  </a>
                                ) : (
                                  <span className="text-foreground font-medium">{h.title}</span>
                                )}
                                {h.detail && <> — {h.detail}</>}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
