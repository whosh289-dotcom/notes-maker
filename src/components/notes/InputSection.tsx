import { useState, useRef } from 'react';
import { Send, Loader2, FileText, Sparkles, Upload, X, File, Presentation, AlertCircle, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { isPptxFile, extractTextFromPptx } from '@/lib/pptx';

interface InputSectionProps {
  onGenerate: (data: string, fileContext?: string) => Promise<void>;
  isLoading: boolean;
  isVerifying: boolean;
}

interface FileMetadata {
  type: 'pptx' | 'text';
  slideCount?: number;
  title?: string;
}

export function InputSection({ onGenerate, isLoading, isVerifying }: InputSectionProps) {
  const [input, setInput] = useState('');
  const [file, setFile] = useState<globalThis.File | null>(null);
  const [fileContent, setFileContent] = useState<string | null>(null);
  const [fileMeta, setFileMeta] = useState<FileMetadata | null>(null);
  const [isParsingFile, setIsParsingFile] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = async (selectedFile: globalThis.File) => {
    setFile(selectedFile);
    setParseError(null);
    setFileContent(null);
    setFileMeta(null);

    if (isPptxFile(selectedFile)) {
      setIsParsingFile(true);
      try {
        const { text, slideCount, title } = await extractTextFromPptx(selectedFile, selectedFile.name);
        setFileContent(text);
        setFileMeta({ type: 'pptx', slideCount, title });
        // If user hasn't typed a title yet, optionally prefill with presentation title
        if (!input.trim() && title) {
          setInput(title);
        }
      } catch (err: any) {
        setParseError(err?.message || 'Failed to read PowerPoint presentation. Please check the file.');
      } finally {
        setIsParsingFile(false);
      }
    } else {
      setIsParsingFile(true);
      const reader = new FileReader();
      reader.onload = (event) => {
        setFileContent(event.target?.result as string);
        setFileMeta({ type: 'text' });
        setIsParsingFile(false);
      };
      reader.onerror = () => {
        setParseError('Failed to read context file.');
        setIsParsingFile(false);
      };
      reader.readAsText(selectedFile);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      processFile(selectedFile);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      processFile(droppedFile);
    }
  };

  const removeFile = () => {
    setFile(null);
    setFileContent(null);
    setFileMeta(null);
    setParseError(null);
    setIsParsingFile(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if ((input.trim() || fileContent) && !isLoading && !isParsingFile) {
      onGenerate(input, fileContent || undefined);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto mb-12">
      <form
        onSubmit={handleSubmit}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className="relative group"
      >
        <div className="absolute -inset-1 bg-gradient-to-r from-nm-blue to-nm-red rounded-none blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200" />
        <div
          className={cn(
            "relative bg-card rounded-xl shadow-xl overflow-hidden border transition-colors",
            isDragging ? "border-nm-blue ring-2 ring-nm-blue/50" : "border-border"
          )}
        >
          <div className="p-4 border-b border-border flex items-center justify-between bg-secondary/50">
            <div className="flex items-center gap-2 text-muted-foreground font-medium">
              <FileText className="w-4 h-4" />
              <span>Chapter Data / Session Notes</span>
            </div>
            <div className="text-xs text-muted-foreground">
              Textbook Standard Generation
            </div>
          </div>

          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            aria-label="Chapter name or rough notes input"
            placeholder="Enter chapter name, paste rough notes, or drop PowerPoint slides (.pptx). I will architect a full textbook-standard chapter for you."
            className="w-full h-48 p-6 text-foreground placeholder:text-muted-foreground/40 focus:outline-none resize-none font-sans text-lg leading-relaxed bg-card"
            disabled={isLoading}
          />

          {file && (
            <div className="px-4 pb-4">
              <div
                className={cn(
                  "flex items-center justify-between p-3 rounded-lg border transition-colors",
                  parseError
                    ? "bg-destructive/10 border-destructive/30 text-destructive"
                    : "bg-secondary border-border"
                )}
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <div
                    className={cn(
                      "p-2 rounded border",
                      fileMeta?.type === 'pptx'
                        ? "bg-amber-500/10 border-amber-500/30 text-amber-500"
                        : "bg-card border-border text-nm-blue"
                    )}
                  >
                    {isParsingFile ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : fileMeta?.type === 'pptx' ? (
                      <Presentation className="w-4 h-4" />
                    ) : (
                      <File className="w-4 h-4" />
                    )}
                  </div>
                  <div className="flex flex-col overflow-hidden">
                    <span className="text-sm font-medium text-foreground truncate">{file.name}</span>
                    <span className="text-[10px] text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                      {isParsingFile ? (
                        <span className="text-nm-blue animate-pulse">Extracting presentation content...</span>
                      ) : parseError ? (
                        <span className="text-destructive font-semibold flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" /> {parseError}
                        </span>
                      ) : (
                        <>
                          {fileMeta?.type === 'pptx' && fileMeta.slideCount !== undefined && (
                            <span className="font-bold text-nm-green flex items-center gap-0.5">
                              <CheckCircle2 className="w-3 h-3" /> {fileMeta.slideCount} {fileMeta.slideCount === 1 ? 'slide' : 'slides'} extracted ·
                            </span>
                          )}
                          <span>{(file.size / 1024).toFixed(1)} KB</span>
                        </>
                      )}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={removeFile}
                  aria-label="Remove uploaded file"
                  className="p-1 hover:bg-accent rounded-full transition-colors"
                >
                  <X className="w-4 h-4 text-muted-foreground" />
                </button>
              </div>
            </div>
          )}

          <div className="p-4 bg-secondary/50 border-t border-border flex justify-between items-center">
            <div className="flex items-center gap-2">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept=".pptx,.txt,.md,.csv,.json,application/vnd.openxmlformats-officedocument.presentationml.presentation,text/plain,text/markdown"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isParsingFile}
                aria-label="Upload context file (.pptx, .txt, .md)"
                className="p-2.5 text-muted-foreground hover:text-nm-blue hover:bg-accent rounded-lg transition-all flex items-center gap-1.5 text-xs font-medium"
                title="Upload PowerPoint (.pptx) or Context File (.txt, .md)"
              >
                <Upload className="w-5 h-5" />
                <span className="hidden sm:inline">Attach .pptx / Notes</span>
              </button>
            </div>

            <button
              type="submit"
              disabled={(!input.trim() && !fileContent) || isLoading || isParsingFile}
              className={cn(
                "flex items-center gap-2 px-6 py-2.5 rounded-lg font-semibold transition-all duration-200",
                (input.trim() || fileContent) && !isLoading && !isParsingFile
                  ? "bg-primary text-primary-foreground hover:opacity-90 shadow-lg hover:shadow-xl active:scale-95"
                  : "bg-muted text-muted-foreground cursor-not-allowed"
              )}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{isVerifying ? "Verifying Formulas & Syllabus..." : "Architecting Master Chapter..."}</span>
                </>
              ) : isParsingFile ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Reading Slides...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Master Chapter</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
