# Notes Maker

Free AI-powered study note generator that turns a topic, rough notes, text files, or PowerPoint decks (`.pptx`) into structured, exam-ready chapters with KaTeX derivations, concept boxes, trap alerts, and print-to-PDF export.

- **Live App**: https://notes-maker.whosh289.workers.dev
- **Portfolio**: https://bhavik-sakarkar-portfolio.pages.dev

## Local Development & Secrets

AI API keys are **never** stored in the repository. Set `GEMINI_API_KEYS` (comma-separated) or `GEMINI_API_KEY` in:

- Local dev: `.dev.vars` (gitignored)
- Production: `bunx wrangler secret put GEMINI_API_KEYS --config .output/server/wrangler.json`

```bash
bun install
bun test
bun run build
bunx wrangler deploy
```
