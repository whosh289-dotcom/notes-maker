import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { cn } from '@/lib/utils';
import React, { useMemo, useRef, useState } from 'react';
import { LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Download, CheckCircle, Sparkles, History, ChevronDown, ChevronUp } from 'lucide-react';

interface NoteSheetProps {
  content: string;
}

const PYQSection = ({ content, parseCustomTags }: { content: string; parseCustomTags: (text: string) => React.ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="my-12 print:block">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-8 bg-primary text-primary-foreground rounded-none shadow-xl hover:scale-[1.01] transition-all active:scale-[0.99] print:hidden"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-none flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.1)' }}>
            <History className="w-6 h-6 text-nm-blue" />
          </div>
          <div className="text-left">
            <h3 className="text-xl font-bold m-0">Previous Year Question Vault</h3>
            <p className="text-xs uppercase tracking-widest mt-1 opacity-60">Advanced Exam Patterns (2010-2024)</p>
          </div>
        </div>
        {isOpen ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
      </button>

      <div className={cn(
        "overflow-hidden transition-all duration-700 ease-in-out print:max-h-none print:opacity-100",
        isOpen ? "max-h-[5000px] opacity-100 mt-6" : "max-h-0 opacity-0"
      )}>
        <div className="p-10 bg-card rounded-none border-4 border-primary shadow-2xl relative">
          <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none">
            <History className="w-48 h-48 text-foreground" />
          </div>
          <div className="relative z-10 space-y-8 font-sans text-foreground">
            {parseCustomTags(content)}
          </div>
          <div className="mt-12 pt-8 border-t border-border flex justify-between items-center opacity-50 text-xs uppercase tracking-widest font-bold">
            <span>Academic Archive Access</span>
            <span>Original Exam-Level Variants</span>
          </div>
        </div>
      </div>

      <div className="hidden print:block mb-8">
        <h2 className="text-3xl font-bold border-b-4 border-primary pb-4">Previous Year Question Vault</h2>
      </div>
    </div>
  );
};

const GraphComponent = ({ data }: { data: string }) => {
  try {
    const match = data.match(/\[GRAPH\]([\s\S]*?)\[\/GRAPH\]/);
    const rawJson = match ? match[1] : data;
    const jsonStr = rawJson
      .replace(/```json|```/g, '')
      .replace(/\[GRAPH\]/g, '')
      .replace(/\[\/GRAPH\]/g, '')
      .trim();
    const config = JSON.parse(jsonStr);
    const { type, data: chartData, title, xLabel, yLabel } = config;
    if (!chartData || !Array.isArray(chartData)) return null;

    return (
      <div className="my-10 p-8 bg-card rounded-none shadow-pinterest border border-border overflow-hidden">
        {title && <h4 className="text-center font-bold mb-8 text-foreground text-xl font-serif">{title}</h4>}
        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            {type === 'bar' ? (
              <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" label={{ value: xLabel, position: 'insideBottom', offset: -10, fontSize: 12 }} tick={{ fontSize: 12 }} />
                <YAxis label={{ value: yLabel, angle: -90, position: 'insideLeft', fontSize: 12 }} tick={{ fontSize: 12 }} />
                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }} />
                <Bar dataKey="value" fill="#2563eb" radius={[6, 6, 0, 0]} barSize={40} />
              </BarChart>
            ) : type === 'area' ? (
              <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 20 }}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }} />
                <Area type="monotone" dataKey="value" stroke="#2563eb" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
            ) : (
              <LineChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }} />
                <Line type="monotone" dataKey="value" stroke="#2563eb" strokeWidth={4} dot={{ r: 6, fill: '#2563eb', strokeWidth: 3, stroke: '#fff' }} activeDot={{ r: 9 }} />
              </LineChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>
    );
  } catch (e) {
    console.error("Graph Error:", e);
    return null;
  }
};

export function NoteSheet({ content }: NoteSheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null);

  const { format, cleanContent } = useMemo(() => {
    const formatMatch = content.match(/\[FORMAT:(.*?)\]/);
    const format = formatMatch ? formatMatch[1].toLowerCase().trim() : 'ruled';
    const cleanContent = content.replace(/\[FORMAT:.*?\]/, '').trim();
    return { format, cleanContent };
  }, [content]);

  const parseCustomTags = (text: string): React.ReactNode => {
    const parts = text.split(/(<red>.*?<\/red>|<blue>.*?<\/blue>|<black>.*?<\/black>)/g);
    return parts.map((part, i) => {
      if (part.startsWith('<red>')) {
        return <span key={i} className="text-nm-red font-bold">{part.replace(/<\/?red>/g, '')}</span>;
      }
      if (part.startsWith('<blue>')) {
        return <span key={i} className="text-nm-blue italic">{part.replace(/<\/?blue>/g, '')}</span>;
      }
      if (part.startsWith('<black>')) {
        return <span key={i} className="text-nm-black">{part.replace(/<\/?black>/g, '')}</span>;
      }
      return part;
    });
  };

  const paperClass = format === 'grid' ? 'paper-grid' :
    format === 'dotted' ? 'paper-dotted' :
    format === 'blank' ? 'paper-blank' : 'paper-ruled';

  return (
    <div ref={sheetRef} className="max-w-4xl mx-auto">
      <div className={cn(
        "notebook-page bg-paper rounded-none shadow-pinterest p-8 md:p-16 font-hand text-lg leading-loose text-ink",
        paperClass
      )}>
        <div className="pl-12 md:pl-16">
          <ReactMarkdown
            remarkPlugins={[remarkMath]}
            rehypePlugins={[rehypeKatex]}
            components={{
              p: ({ children }) => {
                const processed = React.Children.map(children, (child, i) => {
                  if (typeof child === 'string') {
                    if (child.includes('[PYQ SECTION]')) {
                      const inner = child.replace('[PYQ SECTION]', '').trim();
                      if (!inner) return null;
                      return <PYQSection key={i} content={inner} parseCustomTags={parseCustomTags} />;
                    }
                    if (child.includes('[VERIFICATION REPORT]')) {
                      const inner = child.replace('[VERIFICATION REPORT]', '').trim();
                      if (!inner) return null;
                      return (
                        <div key={i} className="my-12 p-8 border-4 border-nm-green rounded-none relative shadow-xl overflow-hidden" style={{ background: 'rgba(22, 163, 74, 0.05)' }}>
                          <div className="absolute top-0 right-0 p-4 opacity-10">
                            <Sparkles className="w-24 h-24 text-nm-green" />
                          </div>
                          <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-nm-green rounded-full flex items-center justify-center shadow-lg" style={{ color: 'white' }}>
                              <CheckCircle className="w-6 h-6" />
                            </div>
                            <h3 className="text-2xl font-bold text-nm-green m-0">HOD Verification Report</h3>
                          </div>
                          <div className="space-y-4 text-foreground font-sans">
                            {parseCustomTags(inner)}
                          </div>
                          <div className="mt-8 pt-6 border-t flex justify-between items-center" style={{ borderColor: 'rgba(22, 163, 74, 0.2)' }}>
                            <div className="text-[10px] uppercase font-bold text-nm-green" style={{ letterSpacing: '0.4em' }}>Certified Kota Standard</div>
                            <div className="font-hand text-foreground opacity-60">Signed: Kota HOD Architect</div>
                          </div>
                        </div>
                      );
                    }
                    if (child.includes('[GRAPH]')) {
                      return <GraphComponent key={i} data={child} />;
                    }
                    return parseCustomTags(child);
                  }
                  return child;
                });
                return <div className="mb-6">{processed}</div>;
              },
              h1: ({ children }) => (
                <h2 className="text-5xl font-serif font-bold mb-12 border-b-4 border-primary pb-6 inline-block">
                  {children}
                </h2>
              ),
              h2: ({ children }) => (
                <h3 className="text-3xl font-serif font-semibold mb-8 mt-16 border-l-8 border-nm-blue pl-6">
                  {children}
                </h3>
              ),
              h3: ({ children }) => (
                <h4 className="text-2xl font-semibold mb-6 mt-10 underline decoration-wavy underline-offset-8" style={{ textDecorationColor: 'oklch(0.8 0.01 250)' }}>
                  {children}
                </h4>
              ),
              ul: ({ children }) => <ul className="list-disc pl-10 mb-10 space-y-6">{children}</ul>,
              ol: ({ children }) => <ol className="list-decimal pl-10 mb-10 space-y-6">{children}</ol>,
              li: ({ children }) => (
                <li className="pl-2">
                  {React.Children.map(children, child =>
                    typeof child === 'string' ? parseCustomTags(child) : child
                  )}
                </li>
              ),
              blockquote: ({ children }) => (
                <blockquote className="my-10 p-8 border-l-4 italic rounded-r-3xl rotate-hand" style={{ borderColor: 'oklch(0.85 0.01 250)', color: 'oklch(0.55 0.02 250)', background: 'oklch(0.97 0.005 250 / 0.3)' }}>
                  {children}
                </blockquote>
              ),
              code: ({ children }) => (
                <code className="bg-secondary px-3 py-1 rounded-xl font-mono text-lg border border-border">{children}</code>
              )
            }}
          >
            {cleanContent}
          </ReactMarkdown>
        </div>
      </div>
    </div>
  );
}
