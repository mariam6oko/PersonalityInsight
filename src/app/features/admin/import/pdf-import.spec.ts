import { PdfTextRun, pdfRunsToMarkdown } from './pdf-import';

const line = (text: string, size = 11): PdfTextRun => ({ text, size, endOfLine: true });
const gap: PdfTextRun = { text: '', size: 0, endOfLine: true };

describe('pdfRunsToMarkdown', () => {
  it('should turn the largest line into the title and larger lines into headings', () => {
    const markdown = pdfRunsToMarkdown([
      line('The title', 24),
      gap,
      line('First paragraph, line one,'),
      line('line two.'),
      gap,
      line('A section', 16),
      line('Text of the section.'),
    ]);

    expect(markdown).toBe(
      '# The title\n\nFirst paragraph, line one, line two.\n\n## A section\n\nText of the section.',
    );
  });

  it('should rejoin words split by a hyphen and keep bullet points', () => {
    const markdown = pdfRunsToMarkdown([line('An exam-'), line('ple.'), gap, line('• A point')]);

    expect(markdown).toBe('An example.\n\n- A point');
  });
});
