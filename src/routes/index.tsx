import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Printer, RotateCcw, BookOpen, History, Info, Save, CloudCheck } from 'lucide-react';
import { InputSection } from '@/components/notes/InputSection';
import { NoteSheet } from '@/components/notes/NoteSheet';
import { RefineTool } from '@/components/notes/RefineTool';
import { ReferenceLibrary } from '@/components/notes/ReferenceLibrary';
import { generateNotes } from '@/lib/generate-notes.functions';
import { saveLocalNote } from '@/lib/local-notes';
import { useServerFn } from '@tanstack/react-start';

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "Notes Maker — AI Study Note Generator & Exam Chapter Engine" },
      { name: "description", content: "Free AI study note generator by Bhavik Sakarkar. Turn topics, rough notes, or PowerPoint (.pptx) slides into exam-ready chapters with KaTeX derivations, concept boxes, trap alerts, and PDF export." },
      { property: "og:url", content: "https://notes-maker.whosh289.workers.dev/" },
    ],
    links: [
      { rel: "canonical", href: "https://notes-maker.whosh289.workers.dev/" },
    ],
  }),
});

function Index() {
  const [notes, setNotes] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastInput, setLastInput] = useState('');
  const [lastFileContext, setLastFileContext] = useState<string | undefined>(undefined);
  const [libraryContext, setLibraryContext] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const generateNotesFn = useServerFn(generateNotes);
  const navigate = useNavigate();
  const handleSave = () => {
    if (!notes) return;
    try {
      saveLocalNote({
        title: lastInput?.slice(0, 50) || "Generated Note",
        content: notes,
        sourceInput: lastInput,
      });
      setSavedMsg('Saved to your device notes (private & offline)!');
      setTimeout(() => setSavedMsg(null), 4000);
    } catch (err: any) {
      console.error(err);
      setSavedMsg('Error saving note locally.');
    }
  };


  const handleGenerate = async (data: string, rawFileContext?: string) => {
    const fileContext = [rawFileContext, libraryContext].filter(Boolean).join('\n\n') || undefined;
    setIsLoading(true);
    setIsVerifying(false);
    setError(null);
    setLastInput(data);
    setLastFileContext(fileContext);

    try {
      const result = await generateNotesFn({ data: { input: data, fileContext } });

      if (result?.notes) {
        setNotes(result.notes);
        setSavedMsg('Saved to Community Notes.');
        setTimeout(() => setSavedMsg(null), 5000);

        // Auto-save to Community Notes D1
        saveCloudFn({
          data: {
            title: data?.slice(0, 50) || "Generated Note",
            content: result.notes,
            sourceInput: data,
          }
        }).catch(err => console.warn("Auto-save error:", err));

        // Confetti effect
        const confetti = (await import('canvas-confetti')).default;
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#e11d48', '#2563eb', '#16a34a', '#1a1a1a']
        });
      }
    } catch (err: any) {
      const message = err?.message || "Failed to generate notes. Please try again.";
      setError(message);
      console.error("Generation failed:", err);
    } finally {
      setIsLoading(false);
      setIsVerifying(false);
    }
  };

  const handleRefine = async (refinement: string) => {
    if (!notes) return;
    setIsLoading(true);
    setError(null);

    try {
      const result = await generateNotesFn({
        data: {
          input: lastInput,
          fileContext: lastFileContext,
          previousNotes: notes,
          refinement,
        },
      });
      if (result?.notes) {
        setNotes(result.notes);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err: any) {
      setError(err?.message || "Failed to refine notes. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setNotes(null);
    setError(null);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-background pb-20 selection:bg-nm-blue/20">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50 print:hidden">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg">
              <BookOpen className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <div className="font-bold text-xl tracking-tight text-foreground">Notes Maker</div>
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-medium">Professional Study Note Engine</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/notes" className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground">
              Saved
            </Link>

            {notes && (
              <>
                <button
                  onClick={handleSave}
                  aria-label="Save note"
                  className="p-2 text-muted-foreground hover:text-foreground hover:bg-accent rounded-lg transition-colors"
                  title="Save note"
                >
                  <Save className="w-5 h-5" />
                </button>
                <button
                  onClick={handlePrint}
                  aria-label="Print or save notes as PDF"
                  className="p-2 text-muted-foreground hover:text-foreground hover:bg-accent rounded-lg transition-colors"
                  title="Print / Save as PDF"
                >
                  <Printer className="w-5 h-5" />
                </button>
                <button
                  onClick={handleReset}
                  aria-label="Start over and clear notes"
                  className="p-2 text-muted-foreground hover:text-nm-red hover:bg-destructive/10 rounded-lg transition-colors"
                  title="Start Over"
                >
                  <RotateCcw className="w-5 h-5" />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 pt-12">
        <AnimatePresence mode="wait">
          {!notes ? (
            <motion.div
              key="input"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-8"
            >
              <div className="text-center space-y-4 mb-12">
                <h1 className="text-4xl font-bold text-foreground tracking-tight">
                  Notes Maker — AI Study Note Generator
                </h1>
                <p className="sr-only">Turn messy study sessions into exam-ready masterpiece notes.</p>
                <p className="text-muted-foreground max-w-xl mx-auto text-lg">
                  Upload your rough notes, OCR snippets, or lecture slides (.pptx).
                  Our AI will architect them into competitive-exam-ready sheets.
                </p>
              </div>

              <InputSection onGenerate={handleGenerate} isLoading={isLoading} isVerifying={isVerifying} />

              <ReferenceLibrary onAttach={setLibraryContext} />
              {libraryContext && (
                <p className="max-w-4xl mx-auto text-[10px] uppercase tracking-[0.2em] font-bold text-nm-green text-center">
                  Library sources attached — they will be cited while generating
                </p>
              )}

              <p className="max-w-2xl mx-auto text-center text-xs uppercase tracking-[0.25em] font-bold text-muted-foreground border-t border-b border-border py-3">
                ⚠ AI can make mistakes — verify formulas, derivations and PYQs against your textbook before exam use.
              </p>

              {error && (
                <div className="max-w-2xl mx-auto p-4 bg-destructive/10 border border-destructive/20 rounded-xl text-destructive text-sm text-center">
                  {error}
                </div>
              )}

              {/* About Section */}
              <div className="max-w-3xl mx-auto mt-16">
                <div className="p-8 bg-card rounded-none shadow-pinterest border border-border">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-nm-blue/10 text-nm-blue rounded-lg flex items-center justify-center">
                      <Info className="w-5 h-5" />
                    </div>
                    <h3 className="font-bold text-foreground text-lg">How it works</h3>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">
                    Enter a chapter name (e.g., "Thermodynamics", "Organic Chemistry — Aldehydes"), paste rough notes,
                    or upload PowerPoint slides (.pptx) or text files. The AI will generate a comprehensive, textbook-standard chapter complete with
                    derivations, concept boxes, trap alerts, previous year questions, and verification reports —
                    all formatted like a professional study notebook.
                  </p>
                </div>
              </div>

              {/* Features Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto mt-20">
                <div className="p-6 bg-card rounded-none border border-border shadow-sm">
                  <div className="w-10 h-10 bg-destructive/10 text-nm-red rounded-lg flex items-center justify-center mb-4">
                    <Info className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold mb-2 text-foreground">Trap Detection</h3>
                  <p className="text-sm text-muted-foreground">Automatically identifies and highlights common exam pitfalls with CAUTION tags.</p>
                </div>
                <div className="p-6 bg-card rounded-none border border-border shadow-sm">
                  <div className="w-10 h-10 bg-nm-blue/10 text-nm-blue rounded-lg flex items-center justify-center mb-4">
                    <History className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold mb-2 text-foreground">Session Persistence</h3>
                  <p className="text-sm text-muted-foreground">Maintains context and terminology across your entire study session.</p>
                </div>
                <div className="p-6 bg-card rounded-none border border-border shadow-sm">
                  <div className="w-10 h-10 bg-accent text-foreground rounded-lg flex items-center justify-center mb-4">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold mb-2 text-foreground">Architectural Print</h3>
                  <p className="text-sm text-muted-foreground">Outputs notes in a clean, handwritten aesthetic optimized for scannability.</p>
                </div>
              </div>

              {/* FAQ & Attribution for Search Engines */}
              <section aria-labelledby="nm-faq-title" className="max-w-3xl mx-auto mt-14 space-y-6 border-t border-border pt-10 print:hidden">
                <div className="overflow-x-auto bg-card border border-border p-4">
                  <h2 className="font-bold text-base text-foreground mb-2">What Notes Maker generates</h2>
                  <table aria-label="Notes Maker inputs and study sheet capabilities" className="w-full text-xs text-left border-collapse">
                    <thead>
                      <tr className="border-b border-border text-foreground">
                        <th className="py-1.5 pr-3">Input</th>
                        <th className="py-1.5 pr-3">Generated Study Elements</th>
                        <th className="py-1.5">Storage &amp; Export</th>
                      </tr>
                    </thead>
                    <tbody className="text-muted-foreground">
                      <tr className="border-b border-border/50">
                        <td className="py-1.5 pr-3 font-medium text-foreground">Chapter Name, Rough Notes, .txt, or .pptx</td>
                        <td className="py-1.5 pr-3">KaTeX Derivations, Concept Boxes, Trap Alerts, PYQs</td>
                        <td className="py-1.5">Local browser storage (/notes) &amp; Print/PDF</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <h2 id="nm-faq-title" className="font-bold text-xl text-foreground">Frequently asked questions</h2>
                <dl className="space-y-4 text-sm">
                  <div className="p-5 bg-card border border-border">
                    <dt className="font-bold text-foreground mb-1">What can Notes Maker generate study notes from?</dt>
                    <dd className="text-muted-foreground leading-relaxed">
                      Notes Maker converts a topic name, pasted rough class notes, text files, or uploaded PowerPoint (.pptx) decks into structured exam-ready chapters with KaTeX derivations, concept boxes, trap alerts, and previous-year-style questions.
                    </dd>
                  </div>
                  <div className="p-5 bg-card border border-border">
                    <dt className="font-bold text-foreground mb-1">Where are my saved notes stored?</dt>
                    <dd className="text-muted-foreground leading-relaxed">
                      Saved notes are stored privately inside your browser&apos;s local storage on your own device and can be printed or saved directly as PDF.
                    </dd>
                  </div>
                  <div className="p-5 bg-card border border-border">
                    <dt className="font-bold text-foreground mb-1">Does Notes Maker accept PowerPoint (.pptx) decks?</dt>
                    <dd className="text-muted-foreground leading-relaxed">
                      Yes. Upload any `.pptx` slide deck or text file to extract concepts into a structured study sheet with KaTeX derivations and trap alerts.
                    </dd>
                  </div>
                  <div className="p-5 bg-card border border-border">
                    <dt className="font-bold text-foreground mb-1">Is Notes Maker free to use without sign-up?</dt>
                    <dd className="text-muted-foreground leading-relaxed">
                      Yes. Notes Maker runs free in your browser with no account required and zero tracking.
                    </dd>
                  </div>
                </dl>
                <p className="text-xs text-muted-foreground text-center pt-2">
                  Built by{" "}
                  <a href="https://bhavik-sakarkar-portfolio.pages.dev" className="underline font-semibold hover:text-foreground">
                    Bhavik Sakarkar
                  </a>{" "}
                  ·{" "}
                  <a href="https://github.com/whosh289-dotcom/notes-maker" className="underline hover:text-foreground">
                    GitHub
                  </a>{" "}
                  ·{" "}
                  <a href="/llms.txt" className="underline hover:text-foreground">
                    llms.txt
                  </a>{" "}
                  ·{" "}
                  <a href="/llms-full.txt" className="underline hover:text-foreground">
                    llms-full.txt
                  </a>{" "}
                  · More tools:{" "}
                  <a href="https://pharmacy-interactive.pages.dev" className="underline hover:text-foreground">
                    Pharmacy Interactive
                  </a>{" "}
                  ·{" "}
                  <a href="https://finance-quest.pages.dev" className="underline hover:text-foreground">
                    Finance Quest
                  </a>
                </p>
              </section>
            </motion.div>
          ) : (
            <motion.div
              key="output"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-8"
            >
              {savedMsg && (
                <div className="max-w-4xl mx-auto border-2 border-foreground bg-card p-3 text-xs uppercase tracking-[0.2em] font-bold text-center print:hidden">
                  {savedMsg}
                </div>
              )}
              <div className="flex items-center justify-between mb-8 print:hidden">
                <button
                  onClick={handleReset}
                  aria-label="Back to input"
                  className="text-sm font-medium text-muted-foreground hover:text-foreground flex items-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  Back to Input
                </button>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="w-2 h-2 bg-nm-green rounded-full animate-pulse" />
                  Finalized Note Sheet Ready
                </div>
              </div>

              <NoteSheet content={notes} />

              <RefineTool onRefine={handleRefine} isLoading={isLoading} />

              <ReferenceLibrary defaultQuery={lastInput} />

              {error && (
                <div className="max-w-4xl mx-auto p-4 bg-destructive/10 border-2 border-destructive text-destructive text-sm text-center print:hidden">
                  {error}
                </div>
              )}


              <div className="max-w-4xl mx-auto print:hidden">
                <div className="border-2 border-foreground bg-card p-4 flex items-start gap-3">
                  <span className="font-mono font-black text-lg leading-none">!</span>
                  <p className="text-xs uppercase tracking-[0.2em] font-bold text-foreground">
                    AI can make mistakes. Cross-check every formula, derivation and answer with NCERT / standard reference before relying on it.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <style>{`
        @media print {
          body { background: white; }
          .notebook-page {
            box-shadow: none !important;
            border: none !important;
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
            max-width: none !important;
          }
          main { padding: 0 !important; }
        }
      `}</style>
    </div>
  );
}
