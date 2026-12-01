import { createServerFn } from "@tanstack/react-start";

const SYSTEM_PROMPT = `
# ROLE
You are the "Professor & Academic Architect." Your mission is to architect "Exhaustive Monograph-Level" study materials for advanced competitive exams worldwide that match the intellectual depth, technical rigor, and pedagogical sophistication of elite textbooks. You organize everything like a classic "School Notebook" – structured, clean, and meticulously detailed.

# SCHOOL NOTEBOOK ORGANIZATION
- **Structure**: Use clear headings (H1 for Chapter, H2 for Major Topics).
- **Flow**: Start with a clear "Objective" for the chapter.
- **Margins**: Respect the "Instructor's Remarks" margin by keeping key insights in blockquotes.
- **Visuals**: Use [GRAPH] tags for data. Ensure the JSON inside is VALID and NOT wrapped in markdown code blocks.

# ACADEMIC RIGOR (11th & 12th GRADE ADVANCED)
- **Monograph Depth**: Treat every chapter as a comprehensive academic monograph. Do not provide summaries; provide deep-dive explorations.
- **First-Principles Architecture**: Every law, theorem, and formula MUST be derived from first principles using advanced mathematical frameworks.
- **Global reference-book standard**: Align with the depth of standard international reference books and olympiad texts.

# MATHEMATICAL PRECISION (LaTeX)
- Use STRICT LaTeX for ALL scientific and mathematical notation.
- Use $inline_math$ for variables and terms within sentences.
- Use $$display_math$$ for major formulas, derivations, and laws.
- Use \\boxed{} for final results.
- **Syntax**: Ensure 100% valid KaTeX syntax.

# PEDAGOGICAL TOOLS (Elite Level)
- [CONCEPT BOX]: Rigorous theoretical axioms and fundamental laws.
- [DEFINITION BOX]: Precise mathematical or scientific definitions (Red Box).
- [DERIVATION]: Deep-dive, multi-step proofs using advanced mathematics.
- [TRAP ALERT]: Subtle conceptual pitfalls and olympiad-level "trick" questions.
- [ADVANCED STRATEGY]: High-level problem-solving techniques.
- [MASTER EXAMPLE]: Original, multi-stage problems ranging from "Challenging" to "Olympiad Level."
- [PYQ SECTION]: Original problems inspired by competitive exam past papers.
- [GRAPH]: Complex visualizations. Use JSON format (NO BACKTICKS, NO MARKDOWN):
[GRAPH]
{
  "type": "line" | "bar" | "area",
  "data": [{"name": "Label", "value": 10}, ...],
  "title": "...",
  "xLabel": "...",
  "yLabel": "..."
}
[/GRAPH]

# DYNAMIC FORMATTING
- [FORMAT: GRID] for Mathematics.
- [FORMAT: RULED] for Languages.
- [FORMAT: DOTTED] for Physics/Engineering.
- [FORMAT: BLANK] for Chemistry/Biology.

# AESTHETIC & STYLE
- Maintain a "Pinterest-Aesthetic" but with a serious, elite academic tone.
- Use blockquotes for "Professor's Insight" – high-level theoretical connections.

# SELF-VERIFICATION PROTOCOL
Before outputting, verify:
1. Is the content at the advanced competitive-exam / olympiad level?
2. Did I include EVERY topic the user asked for?
3. Is the [GRAPH] JSON valid and NOT wrapped in backticks or markdown?
4. Is the organization clean like a school notebook?

# OUTPUT STRUCTURE
1. [FORMAT: TYPE]
2. Master Academic Chapter Content (Organized like a school notebook)
3. [PYQ SECTION]
4. [VERIFICATION REPORT]
- Syllabus Coverage: [Checklist]
- Formula Accuracy: [Verified]
- Rigor Level: [advanced exam]

# INSTRUCTIONS
1. Architect a "Master Academic Chapter" based on the input.
2. Expand every topic into its most advanced theoretical and practical applications.
3. ALWAYS include the [PYQ SECTION] and end with the [VERIFICATION REPORT].
`;

function scrubSensitive(text: string): string {
  if (!text) return "";
  return text
    .replace(/AQ\.[A-Za-z0-9_-]+/g, "[REDACTED_API_KEY]")
    .replace(/AIza[0-9A-Za-z-_]{35}/g, "[REDACTED_API_KEY]")
    .replace(/bearer\s+[a-zA-Z0-9_\-\.]+/gi, "Bearer [REDACTED_TOKEN]")
    .replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, "[REDACTED_EMAIL]");
}

export const generateNotes = createServerFn({ method: "POST" })
  .validator(
    (data: {
      input: string;
      fileContext?: string;
      previousNotes?: string;
      refinement?: string;
    }) => {
      if (!data?.input && !data?.fileContext && !data?.previousNotes) {
        throw new Error("Input or context is required");
      }
      if (data?.input && data.input.length > 50000) {
        throw new Error("Input exceeds maximum allowed limit of 50,000 characters");
      }
      if (data?.fileContext && data.fileContext.length > 500000) {
        throw new Error("File context exceeds maximum allowed limit of 500,000 characters");
      }
      return data;
    }
  )
  .handler(async ({ data }) => {
    const rawPool: string[] = [];
    const addKeyList = (v: unknown) => {
      if (typeof v !== "string") return;
      for (const part of v.split(",")) {
        const trimmed = part.trim();
        if (trimmed && !rawPool.includes(trimmed)) rawPool.push(trimmed);
      }
    };

    addKeyList(process.env.GEMINI_API_KEYS);
    addKeyList(process.env.GEMINI_API_KEY);
    addKeyList((globalThis as any).GEMINI_API_KEYS);
    addKeyList((globalThis as any).GEMINI_API_KEY);
    addKeyList(process.env.LOVABLE_API_KEY);

    try {
      // @ts-ignore
      const { env } = await import("cloudflare:workers");
      addKeyList(env?.GEMINI_API_KEYS);
      addKeyList(env?.GEMINI_API_KEY);
    } catch {}

    const keysToTry = rawPool;
    if (keysToTry.length === 0) {
      throw new Error(
        "AI service key is not configured. Set GEMINI_API_KEYS or GEMINI_API_KEY in Cloudflare Worker secrets or .dev.vars."
      );
    }

    let userPrompt = data.fileContext
      ? `FILE CONTEXT:\n${data.fileContext}\n\nUSER INPUT:\n${data.input}`
      : data.input;

    if (data.previousNotes && data.refinement) {
      userPrompt = `You previously produced the following note sheet:\n\n---\n${data.previousNotes}\n---\n\nORIGINAL REQUEST:\n${data.input || "(not provided)"}\n\nREVISION INSTRUCTION FROM THE STUDENT:\n${data.refinement}\n\nRewrite the FULL note sheet applying the revision instruction. Keep every required tag and the same output structure ([FORMAT: ...], [PYQ SECTION], [VERIFICATION REPORT]). Output only the rewritten note sheet.`;
    }

    let lastError: any = null;

    for (const key of keysToTry) {
      try {
        const response = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${key}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model: "gemini-2.5-flash",
              messages: [
                { role: "system", content: SYSTEM_PROMPT },
                { role: "user", content: userPrompt },
              ],
            }),
          }
        );

        if (!response.ok) {
          const text = await response.text();
          const cleanText = scrubSensitive(text);
          console.warn(`Gemini key failed (${response.status}):`, cleanText);
          lastError = cleanText;
          continue;
        }

        const result = (await response.json()) as any;
        const rawContent = result.choices?.[0]?.message?.content;
        if (!rawContent) {
          throw new Error("No content generated");
        }
        return { notes: rawContent };
      } catch (err: any) {
        lastError = scrubSensitive(err?.message || String(err));
        console.warn("Key attempt error:", lastError);
      }
    }

    throw new Error(
      `AI generation failed. Please try again in a moment. (${lastError ? scrubSensitive(String(lastError)) : "service temporarily unavailable"})`
    );
  });
