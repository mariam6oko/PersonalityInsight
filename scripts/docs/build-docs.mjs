// Génère docs/documentation-fonctionnelle.docx et docs/documentation-technique.docx
// à partir du contenu décrit dans content.mjs. Lancement : npm run docs
// Modèle générique : skill globale `documentation-word` (~/.claude/skills/documentation-word).
//
// Pour mettre à jour la documentation : modifier content.mjs (ajouter une ligne à
// l'historique + changer les sections concernées), puis relancer npm run docs.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  HeadingLevel,
  LevelFormat,
  Packer,
  PageNumber,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableOfContents,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import { functionalDoc, projectName, technicalDoc } from './content.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const FONT = 'Arial';
const CONTENT_WIDTH = 9026; // A4 (11906) moins 2 marges de 1440 DXA
const ACCENT = '4B3F72';

const border = { style: BorderStyle.SINGLE, size: 4, color: 'BFBFBF' };
const cellBorders = { top: border, bottom: border, left: border, right: border };

/** Texte avec **gras** et `code` en ligne. */
function runs(text) {
  return text
    .split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
    .filter(Boolean)
    .map((part) => {
      if (part.startsWith('**')) return new TextRun({ text: part.slice(2, -2), bold: true });
      if (part.startsWith('`'))
        return new TextRun({ text: part.slice(1, -1), font: 'Consolas', size: 20 });
      return new TextRun(part);
    });
}

function table(headers, rows, widths) {
  const total = widths.reduce((a, b) => a + b, 0);
  const scaled = widths.map((w) => Math.floor((w / total) * CONTENT_WIDTH));
  scaled[scaled.length - 1] += CONTENT_WIDTH - scaled.reduce((a, b) => a + b, 0);
  const cell = (text, i, header) =>
    new TableCell({
      borders: cellBorders,
      width: { size: scaled[i], type: WidthType.DXA },
      shading: header ? { fill: ACCENT, type: ShadingType.CLEAR, color: 'auto' } : undefined,
      margins: { top: 60, bottom: 60, left: 100, right: 100 },
      children: [
        new Paragraph({
          children: header
            ? [new TextRun({ text, bold: true, color: 'FFFFFF' })]
            : runs(String(text)),
        }),
      ],
    });
  return new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    columnWidths: scaled,
    rows: [
      new TableRow({ tableHeader: true, children: headers.map((h, i) => cell(h, i, true)) }),
      ...rows.map((r) => new TableRow({ children: r.map((c, i) => cell(c, i, false)) })),
    ],
  });
}

/** Convertit un bloc de contenu (voir content.mjs) en éléments docx. */
function block(b) {
  switch (b.type) {
    case 'h1':
      return [new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(b.text)] })];
    case 'h2':
      return [new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(b.text)] })];
    case 'p':
      return [new Paragraph({ children: runs(b.text) })];
    case 'ul':
      return b.items.map(
        (item) =>
          new Paragraph({ numbering: { reference: 'bullets', level: 0 }, children: runs(item) }),
      );
    case 'code':
      return b.lines.map(
        (line, i) =>
          new Paragraph({
            spacing: { after: i === b.lines.length - 1 ? 200 : 0 },
            shading: { fill: 'F2F2F2', type: ShadingType.CLEAR, color: 'auto' },
            children: [new TextRun({ text: line || ' ', font: 'Consolas', size: 18 })],
          }),
      );
    case 'table':
      return [table(b.headers, b.rows, b.widths), new Paragraph({ children: [] })];
    default:
      throw new Error(`Bloc inconnu : ${b.type}`);
  }
}

function buildDocument(doc) {
  const current = doc.history[doc.history.length - 1];
  return new Document({
    creator: projectName,
    features: { updateFields: true }, // Word met à jour le sommaire à l'ouverture
    title: doc.title,
    styles: {
      default: {
        document: { run: { font: FONT, size: 22 }, paragraph: { spacing: { after: 120 } } },
      },
      paragraphStyles: [
        {
          id: 'Title',
          name: 'Title',
          basedOn: 'Normal',
          run: { font: FONT, size: 44, bold: true, color: ACCENT },
          paragraph: { spacing: { before: 0, after: 120 }, keepNext: true },
        },
        {
          id: 'Heading1',
          name: 'Heading 1',
          basedOn: 'Normal',
          next: 'Normal',
          quickFormat: true,
          run: { font: FONT, size: 32, bold: true, color: ACCENT },
          paragraph: { spacing: { before: 360, after: 120 }, keepNext: true, outlineLevel: 0 },
        },
        {
          id: 'Heading2',
          name: 'Heading 2',
          basedOn: 'Normal',
          next: 'Normal',
          quickFormat: true,
          run: { font: FONT, size: 26, bold: true },
          paragraph: { spacing: { before: 240, after: 100 }, keepNext: true, outlineLevel: 1 },
        },
      ],
    },
    numbering: {
      config: [
        {
          reference: 'bullets',
          levels: [
            {
              level: 0,
              format: LevelFormat.BULLET,
              text: '•',
              alignment: AlignmentType.LEFT,
              style: { paragraph: { indent: { left: 720, hanging: 360 } } },
            },
          ],
        },
      ],
    },
    sections: [
      {
        properties: { page: { margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } } },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({ text: `${doc.title} — v${current.version} — page `, size: 18 }),
                  new TextRun({ children: [PageNumber.CURRENT], size: 18 }),
                ],
              }),
            ],
          }),
        },
        children: [
          new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun(doc.title)] }),
          new Paragraph({
            children: [
              new TextRun({
                text: `${projectName} — version ${current.version} du ${current.date}`,
                italics: true,
              }),
            ],
          }),
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            children: [new TextRun('Historique des versions')],
          }),
          table(
            ['Version', 'Date', 'Changements'],
            doc.history.map((h) => [h.version, h.date, h.changes]),
            [1, 1.4, 6],
          ),
          new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun('Sommaire')] }),
          new TableOfContents('Sommaire', { hyperlink: true, headingStyleRange: '1-2' }),
          ...doc.sections.flatMap(block),
        ],
      },
    ],
  });
}

mkdirSync(join(ROOT, 'docs'), { recursive: true });
for (const [doc, file] of [
  [functionalDoc, 'documentation-fonctionnelle.docx'],
  [technicalDoc, 'documentation-technique.docx'],
]) {
  const buffer = await Packer.toBuffer(buildDocument(doc));
  writeFileSync(join(ROOT, 'docs', file), buffer);
  console.log(`docs/${file} généré`);
}
