import { DraftImage, ImportedDocument } from '../admin.model';
import { htmlToMarkdown } from './html-to-markdown';

/**
 * Styles Word → HTML. « Title » et « Subtitle » (styles de titre du document) sont repérés pour
 * remplir le titre et le chapeau ; les intertitres Word deviennent des h2/h3.
 */
const STYLE_MAP = [
  "p[style-name='Title'] => h1.doc-title:fresh",
  'p.Title => h1.doc-title:fresh',
  "p[style-name='Subtitle'] => p.doc-subtitle:fresh",
  // Style repéré par son identifiant quand le document ne lui donne pas de nom
  'p.Subtitle => p.doc-subtitle:fresh',
  "p[style-name='Heading 1'] => h2:fresh",
  "p[style-name='Heading 2'] => h3:fresh",
  "p[style-name='Heading 3'] => h4:fresh",
];

const EXTENSIONS: Readonly<Record<string, string>> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/gif': 'gif',
  'image/webp': 'webp',
};

/** Convertit un fichier Word (.docx) en Markdown, avec ses images. */
export async function importDocx(file: Blob): Promise<ImportedDocument> {
  // mammoth est un module CommonJS : selon l'outil qui le charge (serveur de dev, build, tests),
  // ses fonctions arrivent directement ou sous « default ».
  const module = await import('mammoth');
  const mammoth = module.images ? module : module.default;
  const images: DraftImage[] = [];
  const notes: string[] = [];

  const data = await file.arrayBuffer();
  // La version navigateur de mammoth lit « arrayBuffer », sa version Node (tests) lit « buffer ».
  const input = { arrayBuffer: data, buffer: new Uint8Array(data) } as unknown as {
    arrayBuffer: ArrayBuffer;
  };
  const result = await mammoth.convertToHtml(input, {
    styleMap: STYLE_MAP,
    convertImage: mammoth.images.imgElement(async (image) => {
      const extension = EXTENSIONS[image.contentType];
      if (!extension) {
        notes.push(`An image in an unsupported format (${image.contentType}) was left out.`);
        return { src: '' };
      }
      const base64 = await image.readAsBase64String();
      const id = String(images.length + 1);
      images.push({ id, blob: base64ToBlob(base64, image.contentType), extension });
      return { src: `draft-image:${id}` };
    }),
  });

  const page = new DOMParser().parseFromString(result.value, 'text/html');
  const title = page.querySelector('.doc-title')?.textContent?.trim() || null;
  const subtitle = page.querySelector('.doc-subtitle')?.textContent?.trim() || null;
  page.querySelector('.doc-title')?.remove();

  return {
    markdown: await htmlToMarkdown(page.body.innerHTML),
    title,
    subtitle,
    images,
    notes,
  };
}

function base64ToBlob(base64: string, type: string): Blob {
  const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
  return new Blob([bytes], { type });
}
