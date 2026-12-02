import { Outlet, Link, createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import { Toaster } from "@/components/ui/sonner";

import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">
          Page not found
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Notes Maker — AI Study Note Generator & Exam Chapter Engine" },
      { name: "description", content: "Free AI study note generator by Bhavik Sakarkar. Turn topics, rough notes & .pptx slides into exam-ready chapters with KaTeX derivations and trap alerts." },
      { name: "author", content: "Bhavik Sakarkar" },
      { name: "robots", content: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" },
      { property: "og:site_name", content: "Notes Maker" },
      { property: "og:title", content: "Notes Maker — AI Study Note Generator & Exam Chapter Engine" },
      { property: "og:description", content: "Turn messy study sessions, rough notes, or .pptx decks into textbook-standard exam-ready chapters with KaTeX derivations and trap alerts." },
      { property: "og:url", content: "https://notes-maker.whosh289.workers.dev/" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:creator", content: "@whosh289" },
      { name: "twitter:title", content: "Notes Maker — AI Study Note Generator" },
      { name: "twitter:description", content: "Turn rough notes and .pptx slides into exam-ready notes with KaTeX derivations and PDF export." },
      { property: "og:image", content: "https://notes-maker.whosh289.workers.dev/og-image.png" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:image", content: "https://notes-maker.whosh289.workers.dev/og-image.png" },
      { name: "google-site-verification", content: "aSH94K901T9yxSxHWnoP88D_exEuAlXMi2A6PLlMqo0" },
      { name: "google-site-verification", content: "K2iOdhhxbD46DTYmcah63XfYKlZEsbhFY-d0JGiNsdU" },
      { name: "google-site-verification", content: "y3AhwapDh_X-M0__tnlQNungG0NIlCqY4Yb3Hijxhqk" },
      { name: "google-site-verification", content: "7XezL_JF9zytHyTd9dO3TIDZ099NLYS3AqYSd5gmsc8" },
      { name: "google-site-verification", content: "3Gz5mPle0Pca9Fw2F1LKkQM_H-P8OHZ9tmKtmcjVJQQ" },
      { name: "msvalidate.01", content: "298B68D4FEB19B871DB381DC1884545B" },
      { httpEquiv: "X-Content-Type-Options", content: "nosniff" },
      { httpEquiv: "Content-Security-Policy", content: "default-src 'self'; script-src 'self' 'wasm-unsafe-eval' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net; font-src 'self' data: https://fonts.gstatic.com https://cdn.jsdelivr.net; img-src 'self' data: blob: https:; connect-src 'self' https: data: blob:; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; frame-ancestors 'self';" },
      { name: "referrer", content: "strict-origin-when-cross-origin" },
    ],
    links: [
      {
        rel: "alternate",
        type: "text/plain",
        title: "LLMs Context",
        href: "/llms.txt",
      },
      {
        rel: "alternate",
        type: "text/plain",
        title: "LLMs Full Corpus",
        href: "/llms-full.txt",
      },
      {
        rel: "icon",
        type: "image/svg+xml",
        href: "/favicon.svg",
      },
      {
        rel: "alternate icon",
        href: "/favicon.ico",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
      {
        rel: "stylesheet",
        href: "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css",
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Architects+Daughter&family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Playfair+Display:ital,wght@0,400;0,700;1,400&display=swap",
      },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebApplication",
              "@id": "https://notes-maker.whosh289.workers.dev/#app",
              name: "Notes Maker",
              url: "https://notes-maker.whosh289.workers.dev/",
              image: "https://notes-maker.whosh289.workers.dev/og-image.png",
              description:
                "AI-powered study note generator that turns topics, rough notes, and PowerPoint (.pptx) decks into textbook-standard exam-ready chapters with KaTeX derivations and trap alerts.",
              applicationCategory: "EducationalApplication",
              operatingSystem: "All modern browsers",
              isAccessibleForFree: true,
              offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
              author: {
                "@type": "Person",
                name: "Bhavik Sakarkar",
                url: "https://bhavik-sakarkar-portfolio.pages.dev",
                sameAs: [
                  "https://github.com/whosh289-dotcom",
                  "https://github.com/whosh289-dotcom/notes-maker",
                  "https://bhavik-sakarkar-portfolio.pages.dev",
                ],
              },
              sameAs: ["https://github.com/whosh289-dotcom/notes-maker"],
            },
            {
              "@type": "WebSite",
              "@id": "https://notes-maker.whosh289.workers.dev/#website",
              name: "Notes Maker",
              url: "https://notes-maker.whosh289.workers.dev/",
              description:
                "AI-powered generator that turns rough study sessions into textbook-standard advanced exam-ready notes.",
              publisher: {
                "@type": "Person",
                name: "Bhavik Sakarkar",
                url: "https://bhavik-sakarkar-portfolio.pages.dev",
              },
            },
            {
              "@type": "FAQPage",
              "@id": "https://notes-maker.whosh289.workers.dev/#faq",
              mainEntity: [
                {
                  "@type": "Question",
                  name: "What can Notes Maker generate study notes from?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Notes Maker converts a topic name, pasted rough class notes, text files, or uploaded PowerPoint (.pptx) decks into structured exam-ready chapters with KaTeX derivations, concept boxes, trap alerts, and previous-year-style questions.",
                  },
                },
                {
                  "@type": "Question",
                  name: "Where are my saved notes stored?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Saved notes are stored privately inside your browser's local storage on your own device and can be printed or saved directly as PDF.",
                  },
                },
                {
                  "@type": "Question",
                  name: "Does Notes Maker accept PowerPoint (.pptx) decks?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Yes. You can upload .pptx PowerPoint files directly and convert slide content into structured chapters with formulas, concept boxes, and trap alerts.",
                  },
                },
                {
                  "@type": "Question",
                  name: "Is Notes Maker free to use without sign-up?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Yes. Notes Maker runs directly in the browser for free without requiring an account or subscription.",
                  },
                },
              ],
            },
            {
              "@type": "HowTo",
              "@id": "https://notes-maker.whosh289.workers.dev/#howto",
              name: "How to generate exam-ready study notes with Notes Maker",
              step: [
                {
                  "@type": "HowToStep",
                  position: 1,
                  name: "Enter a chapter name or upload slides",
                  text: "Type a topic or syllabus chapter name, paste rough class notes, or upload a .pptx or text file.",
                },
                {
                  "@type": "HowToStep",
                  position: 2,
                  name: "Generate structured revision chapter",
                  text: "Notes Maker organizes definitions, step-by-step KaTeX derivations, Concept Boxes, Trap Alerts, and practice questions.",
                },
                {
                  "@type": "HowToStep",
                  position: 3,
                  name: "Refine, save locally, or export PDF",
                  text: "Request targeted refinements, save chapters locally in browser storage, or print cleanly to PDF.",
                },
              ],
            },
          ],
        }),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  return (
    <>
      <Outlet />
      <Toaster />
    </>
  );
}
