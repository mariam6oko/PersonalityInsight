import { ArticleDraft } from '../admin.model';
import { parseArticle } from './parse-article';

/** Formats acceptés par la zone de dépôt. */
export const ACCEPTED_FILES = '.docx,.pdf';

/** Importe un fichier Word ou PDF et en fait un brouillon d'article. */
export async function importArticleFile(file: File): Promise<ArticleDraft> {
  const name = file.name.toLowerCase();
  if (name.endsWith('.docx')) {
    const { importDocx } = await import('./docx-import');
    return parseArticle(await importDocx(file));
  }
  if (name.endsWith('.pdf')) {
    const { importPdf } = await import('./pdf-import');
    return parseArticle(await importPdf(file));
  }
  throw new Error('Drop a Word (.docx) or PDF file.');
}
