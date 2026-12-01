import JSZip from 'jszip';

/**
 * Decodes common XML entities and numerical character references safely without DOM manipulation.
 */
function decodeXml(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => {
      const code = parseInt(n, 10);
      return Number.isFinite(code) && code > 0 && code < 0x10ffff ? String.fromCharCode(code) : '';
    })
    .replace(/&#x([0-9a-fA-F]+);/g, (_, n) => {
      const code = parseInt(n, 16);
      return Number.isFinite(code) && code > 0 && code < 0x10ffff ? String.fromCharCode(code) : '';
    });
}

/**
 * Extracts non-empty paragraphs from OpenXML DrawingML snippet.
 */
function extractParagraphs(xml: string): string[] {
  const paragraphs: string[] = [];
  const pRegex = /<a:p\b[^>]*>([\s\S]*?)<\/a:p>/gi;
  let pMatch: RegExpExecArray | null;

  while ((pMatch = pRegex.exec(xml)) !== null) {
    const pContent = pMatch[1];
    const tRegex = /<a:t\b[^>]*>([\s\S]*?)<\/a:t>/gi;
    let tMatch: RegExpExecArray | null;
    let pText = '';

    while ((tMatch = tRegex.exec(pContent)) !== null) {
      pText += tMatch[1];
    }

    const clean = decodeXml(pText).trim();
    if (clean) {
      paragraphs.push(clean);
    }
  }

  return paragraphs;
}

/**
 * Extracts slide title, content items, and speaker notes.
 */
function parseSlideXml(xml: string): { title?: string; items: string[] } {
  const shapes: { isTitle: boolean; paragraphs: string[] }[] = [];

  // Match all shapes (<p:sp>)
  const spRegex = /<p:sp\b[^>]*>([\s\S]*?)<\/p:sp>/gi;
  let spMatch: RegExpExecArray | null;

  while ((spMatch = spRegex.exec(xml)) !== null) {
    const spXml = spMatch[1];
    const isTitle = /<p:ph\b[^>]*type="(?:title|ctrTitle)"/i.test(spXml);
    const paragraphs = extractParagraphs(spXml);
    if (paragraphs.length > 0) {
      shapes.push({ isTitle, paragraphs });
    }
  }

  // Also match tables (<a:tbl>)
  const tblRegex = /<a:tbl\b[^>]*>([\s\S]*?)<\/a:tbl>/gi;
  let tblMatch: RegExpExecArray | null;

  while ((tblMatch = tblRegex.exec(xml)) !== null) {
    const tblXml = tblMatch[1];
    const paragraphs = extractParagraphs(tblXml);
    if (paragraphs.length > 0) {
      shapes.push({ isTitle: false, paragraphs });
    }
  }

  let title: string | undefined;
  const items: string[] = [];

  for (const shape of shapes) {
    if (shape.isTitle && !title) {
      title = shape.paragraphs.join(' - ');
    } else {
      items.push(...shape.paragraphs);
    }
  }

  // If no shape-based title found, fallback to first paragraph
  if (!title && items.length > 0) {
    title = items.shift();
  }

  // Fallback if shapes regex missed content (e.g. grouped shapes <p:grpSp>)
  if (!title && items.length === 0) {
    const all = extractParagraphs(xml);
    if (all.length > 0) {
      title = all[0];
      items.push(...all.slice(1));
    }
  }

  return { title, items };
}

/**
 * Extracts speaker notes from a notesSlide XML if present.
 */
function parseNotesSlideXml(xml: string): string | null {
  // Speaker notes typically reside in a shape with type="body"
  const bodyShapeRegex = /<p:sp\b[^>]*>(?:(?!<\/p:sp>)[\s\S])*?<p:ph\b[^>]*type="body"[\s\S]*?<\/p:sp>/gi;
  let match = bodyShapeRegex.exec(xml);
  if (match) {
    const notes = extractParagraphs(match[0]);
    if (notes.length > 0) return notes.join('\n');
  }

  // Fallback: extract all paragraphs, ignoring slide numbers
  const all = extractParagraphs(xml).filter((line) => !/^\d+$/.test(line));
  return all.length > 0 ? all.join('\n') : null;
}

/**
 * Returns true if a File is a PowerPoint presentation (.pptx).
 */
export function isPptxFile(file: File): boolean {
  if (!file) return false;
  const name = file.name?.toLowerCase() || '';
  if (name.endsWith('.pptx')) return true;
  const type = file.type?.toLowerCase() || '';
  return (
    type === 'application/vnd.openxmlformats-officedocument.presentationml.presentation' ||
    type === 'application/vnd.ms-powerpoint'
  );
}

/**
 * Parses a PPTX file and extracts full presentation content as structured Markdown.
 */
export async function extractTextFromPptx(
  file: File | Blob | ArrayBuffer,
  originalFileName?: string
): Promise<{ text: string; slideCount: number; title?: string }> {
  const zip = await JSZip.loadAsync(file);

  // Discover and sort all slide files numerically (slide1.xml, slide2.xml, ..., slide10.xml)
  const slidePaths = Object.keys(zip.files)
    .filter((name) => /^ppt\/slides\/slide\d+\.xml$/i.test(name))
    .sort((a, b) => {
      const numA = parseInt(a.match(/slide(\d+)\.xml/i)?.[1] || '0', 10);
      const numB = parseInt(b.match(/slide(\d+)\.xml/i)?.[1] || '0', 10);
      return numA - numB;
    });

  if (slidePaths.length === 0) {
    throw new Error('No slides found in the presentation. Make sure it is a valid .pptx file.');
  }

  const slideOutputs: string[] = [];
  let presentationTitle: string | undefined;

  for (let i = 0; i < slidePaths.length; i++) {
    const slidePath = slidePaths[i];
    const slideNumber = i + 1;
    const slideXml = await zip.files[slidePath].async('string');
    const { title, items } = parseSlideXml(slideXml);

    if (slideNumber === 1 && title && !presentationTitle) {
      presentationTitle = title;
    }

    // Check for corresponding notes slide
    let speakerNotes: string | null = null;
    const relsPath = slidePath.replace(/ppt\/slides\/slide(\d+)\.xml/i, 'ppt/slides/_rels/slide$1.xml.rels');
    if (zip.files[relsPath]) {
      try {
        const relsXml = await zip.files[relsPath].async('string');
        const match =
          relsXml.match(/Type="[^"]*\/notesSlide"\s+Target="([^"]+)"/i) ||
          relsXml.match(/Target="([^"]+)"\s+Type="[^"]*\/notesSlide"/i);
        if (match?.[1]) {
          const rawNotesPath = match[1].replace(/^\.\.\//, 'ppt/').replace(/\\/g, '/');
          if (rawNotesPath.startsWith('ppt/') && !rawNotesPath.includes('..') && zip.files[rawNotesPath]) {
            const notesXml = await zip.files[rawNotesPath].async('string');
            speakerNotes = parseNotesSlideXml(notesXml);
          }
        }
      } catch {
        // Silently skip note extraction if rels are non-standard
      }
    }

    // Format slide Markdown
    const slideHeader = title ? `## Slide ${slideNumber}: ${title}` : `## Slide ${slideNumber}`;
    const lines: string[] = [slideHeader];

    if (items.length > 0) {
      for (const item of items) {
        lines.push(`- ${item}`);
      }
    } else if (!title) {
      lines.push(`*(Visual diagram or image slide)*`);
    }

    if (speakerNotes) {
      lines.push(`\n> **Speaker Notes:**\n> ${speakerNotes.replace(/\n/g, '\n> ')}`);
    }

    slideOutputs.push(lines.join('\n'));
  }

  const headingName = originalFileName ? originalFileName.replace(/\.pptx$/i, '') : presentationTitle || 'PowerPoint Presentation';
  const fullText = [
    `# Presentation: ${headingName}`,
    `Total Slides: ${slidePaths.length}`,
    '',
    slideOutputs.join('\n\n---\n\n'),
  ].join('\n');

  return {
    text: fullText,
    slideCount: slidePaths.length,
    title: presentationTitle || headingName,
  };
}
