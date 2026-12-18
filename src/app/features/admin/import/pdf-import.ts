import { ImportedDocument } from '../admin.model';

/** Fichier du « worker » pdf.js, copié dans le site au build (voir angular.json, assets). */
const PDF_WORKER_URL = '/assets/pdf.worker.min.mjs';

/** Morceau de texte d'une page, avec la taille de sa police. */
export interface PdfTextRun {
  readonly text: string;
  readonly size: number;
  /** Vrai quand le morceau termine une ligne. */
  readonly endOfLine: boolean;
}

/**
 * Convertit un PDF en Markdown : seul le texte est repris. Les intertitres sont reconnus à la
 * taille de leur police ; les images ne sont pas extraites (signalé dans les notes).
 */
export async function importPdf(file: Blob): Promise<ImportedDocument> {
  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = PDF_WORKER_URL;
  const pdf = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;

  const runs: PdfTextRun[] = [];
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    for (const item of content.items) {
      if (!('str' in item)) continue;
      runs.push({
        text: item.str,
        size: Math.round(Math.hypot(item.transform[0], item.transform[1])),
        endOfLine: item.hasEOL,
      });
    }
    runs.push({ text: '', size: 0, endOfLine: true });
  }

  return {
    markdown: pdfRunsToMarkdown(runs),
    title: null,
    subtitle: null,
    images: [],
    notes: [
      'Images are not taken from PDF files: add the cover and illustrations from a Word file instead.',
    ],
  };
}

/**
 * Regroupe les morceaux en lignes puis en paragraphes. Une ligne en police nettement plus grande
 * que le texte courant devient un intertitre (la plus grande : titre « # », les suivantes « ## »).
 */
export function pdfRunsToMarkdown(runs: readonly PdfTextRun[]): string {
  const lines: { text: string; size: number }[] = [];
  let text = '';
  let size = 0;
  for (const run of runs) {
    text += run.text;
    size = Math.max(size, run.text.trim() ? run.size : 0);
    if (run.endOfLine) {
      lines.push({ text: text.replace(/\s+/g, ' ').trim(), size });
      text = '';
      size = 0;
    }
  }
  if (text.trim()) lines.push({ text: text.trim(), size });

  const bodySize = mostCommonSize(lines.filter((line) => line.text));
  const largest = Math.max(...lines.map((line) => line.size), 0);
  const blocks: string[] = [];
  let paragraph: string[] = [];
  const flush = () => {
    if (paragraph.length) blocks.push(joinLines(paragraph));
    paragraph = [];
  };

  for (const line of lines) {
    if (!line.text) {
      flush();
    } else if (line.size >= bodySize * 1.2) {
      flush();
      blocks.push(
        `${line.size === largest && !blocks.some((b) => b.startsWith('# ')) ? '#' : '##'} ${line.text}`,
      );
    } else if (/^[•●▪◦-]\s*/.test(line.text)) {
      flush();
      blocks.push(`- ${line.text.replace(/^[•●▪◦-]\s*/, '')}`);
    } else {
      paragraph.push(line.text);
    }
  }
  flush();
  return blocks.join('\n\n');
}

/** Taille de police la plus fréquente : celle du texte courant. */
function mostCommonSize(lines: readonly { size: number }[]): number {
  const counts = new Map<number, number>();
  for (const { size } of lines) counts.set(size, (counts.get(size) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 0;
}

/** Recolle les lignes d'un paragraphe, en réparant les mots coupés par un trait d'union. */
function joinLines(lines: readonly string[]): string {
  return lines.reduce(
    (text, line) => (text.endsWith('-') ? text.slice(0, -1) + line : `${text} ${line}`.trim()),
    '',
  );
}
