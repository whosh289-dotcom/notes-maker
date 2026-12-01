import { useState } from 'react';
import { Wand2, Loader2 } from 'lucide-react';

interface RefineToolProps {
  onRefine: (instruction: string) => void;
  isLoading: boolean;
}

const PRESETS = [
  'Make it shorter and denser',
  'Add more derivations',
  'More solved examples',
  'Simplify the language',
  'Add more PYQs',
];

export function RefineTool({ onRefine, isLoading }: RefineToolProps) {
  const [instruction, setInstruction] = useState('');

  const submit = () => {
    const text = instruction.trim();
    if (!text || isLoading) return;
    onRefine(text);
    setInstruction('');
  };

  return (
    <section className="max-w-4xl mx-auto print:hidden">
      <div className="border-2 border-foreground bg-card p-6 shadow-[6px_6px_0_0_hsl(var(--foreground))]">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 border-2 border-foreground flex items-center justify-center">
            <Wand2 className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-bold text-foreground leading-tight">Refine this note</h2>
            <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground font-bold">
              Change the prompt and regenerate
            </p>
          </div>
        </div>

        <textarea
          value={instruction}
          onChange={(e) => setInstruction(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) submit();
          }}
          disabled={isLoading}
          rows={3}
          aria-label="Refinement instruction"
          placeholder="e.g. Focus more on rotational dynamics, add 5 harder problems, drop the graphs..."
          className="w-full bg-background border-2 border-foreground p-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-foreground resize-none disabled:opacity-50"
        />

        <div className="flex flex-wrap gap-2 mt-3">
          {PRESETS.map((p) => (
            <button
              key={p}
              type="button"
              disabled={isLoading}
              onClick={() => setInstruction(p)}
              className="text-[10px] uppercase tracking-widest font-bold border-2 border-foreground px-2 py-1 hover:bg-foreground hover:text-background transition-colors disabled:opacity-40"
            >
              {p}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={submit}
          disabled={isLoading || !instruction.trim()}
          className="mt-4 w-full bg-foreground text-background font-bold uppercase tracking-[0.2em] text-xs py-3 border-2 border-foreground hover:bg-background hover:text-foreground transition-colors disabled:opacity-40 disabled:hover:bg-foreground disabled:hover:text-background flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Rebuilding note sheet
            </>
          ) : (
            'Regenerate with changes'
          )}
        </button>
      </div>
    </section>
  );
}
