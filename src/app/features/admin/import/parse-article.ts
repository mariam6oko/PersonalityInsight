import { normalizeText } from '../../articles/article-filter';
import { ArticleDraft, DraftCover, ImportedDocument } from '../admin.model';
import { GENERIC_TAGS } from './generic-tags';
import { slugify } from './slugify';

/** Longueur visée d'une meta description (caractères). */
export const DESCRIPTION_MIN = 120;
export const DESCRIPTION_MAX = 160;

/** Lignes de travail laissées par la skill de rédaction : « Tags: … », « Subtitle: … »… */
const LABEL_LINE =
  /^\s*(?:[*_]{1,2})?\s*(title|subtitle|sub-title|tags?|topics?|visual(?: suggestion)?|suggested visual|image suggestion|illustration)\s*(?:[*_]{1,2})?\s*:\s*(?:[*_]{1,2})?\s*(.*?)\s*(?:[*_]{1,2})?\s*$/i;
const IMAGE = /!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/;
const DRAFT_IMAGE_PREFIX = 'draft-image:';

/**
 * Transforme un document importé (Word ou PDF converti en Markdown) en brouillon d'article :
 * titre, chapeau, thèmes, couverture, corps et slug. Ne contacte aucun service.
 */
export function parseArticle(doc: ImportedDocument): ArticleDraft {
  const notes = [...doc.notes];
  let lines = doc.markdown.replace(/\r\n?/g, '\n').split('\n');

  // 1. Lignes de travail (« Tags: », « Subtitle: », « Visual suggestion: »…) : lues puis retirées.
  let labelTitle: string | null = null;
  let labelSubtitle: string | null = null;
  let tagLine: string | null = null;
  lines = lines.filter((line) => {
    const match = LABEL_LINE.exec(line);
    if (!match) return true;
    const label = match[1].toLowerCase();
    const value = cleanInline(match[2]);
    if (label === 'title') labelTitle ??= value;
    else if (label.startsWith('sub')) labelSubtitle ??= value;
    else if (label.startsWith('tag') || label.startsWith('topic')) tagLine ??= value;
    return false;
  });

  // 2. Titre : style « Title » du document, ligne « Title: », sinon premier intertitre de niveau 1.
  let title = doc.title ?? labelTitle;
  const firstHeading = lines.findIndex((line) => /^#\s+\S/.test(line));
  if (
    firstHeading >= 0 &&
    (title === null || cleanInline(lines[firstHeading].slice(2)) === title)
  ) {
    title ??= cleanInline(lines[firstHeading].replace(/^#\s+/, ''));
    lines.splice(firstHeading, 1);
  }
  if (!title) {
    const firstText = lines.findIndex((line) => line.trim() && !IMAGE.test(line));
    if (firstText >= 0 && lines[firstText].trim().length <= 150) {
      title = cleanInline(lines[firstText].replace(/^#+\s*/, ''));
      lines.splice(firstText, 1);
    }
  }
  if (!title) notes.push('No title found: type one in.');

  // 3. Chapeau : sous-titre du document, sinon premier paragraphe.
  let description = doc.subtitle ?? labelSubtitle;
  if (!description) {
    const firstParagraph = lines.findIndex(
      (line) => line.trim() && !/^(#|!\[|[-*+]\s|\d+\.\s|>)/.test(line.trim()),
    );
    if (firstParagraph >= 0) description = cleanInline(lines[firstParagraph]);
  } else if (doc.subtitle) {
    // Le sous-titre du document apparaît aussi dans le texte converti : on le retire.
    const index = lines.findIndex((line) => cleanInline(line) === description);
    if (index >= 0) lines.splice(index, 1);
  }
  description = shortenDescription(description ?? '');
  if (description.length < DESCRIPTION_MIN) {
    notes.push(
      `The summary has ${description.length} characters; ${DESCRIPTION_MIN} to ${DESCRIPTION_MAX} work best for search engines.`,
    );
  }

  // 4. Couverture : première image du document, retirée du corps.
  let cover: DraftCover | null = null;
  const imageLine = lines.findIndex((line) => IMAGE.test(line));
  if (imageLine >= 0) {
    const [whole, alt, src] = IMAGE.exec(lines[imageLine]) ?? [];
    if (whole && src?.startsWith(DRAFT_IMAGE_PREFIX)) {
      cover = {
        kind: 'draft',
        imageId: src.slice(DRAFT_IMAGE_PREFIX.length),
        alt: alt.trim() || title || '',
      };
      lines[imageLine] = lines[imageLine].replace(whole, '').trim();
    }
  }

  // 5. Thèmes : ligne « Tags: », sans les tags trop généraux.
  const topics = tagLine ? parseTopics(tagLine) : [];

  return {
    slug: slugify(title ?? ''),
    title: title ?? '',
    description,
    bodyMd: tidyMarkdown(lines.join('\n')),
    topics,
    cover,
    images: doc.images,
    previousSlug: null,
    alreadyPublished: false,
    notes,
  };
}

/** Thèmes d'une ligne « Tags: MBTI, Work, #Family » : nettoyés, sans doublon ni tag générique. */
export function parseTopics(line: string): string[] {
  const generic = new Set(GENERIC_TAGS.map(normalizeText));
  const seen = new Set<string>();
  const topics: string[] = [];
  for (const raw of line.split(/[,;|·•]|\s#/)) {
    const topic = cleanInline(raw.replace(/^#/, '')).replace(/\.$/, '');
    const key = normalizeText(topic);
    if (!topic || topic.length > 40 || generic.has(key) || seen.has(key)) continue;
    seen.add(key);
    topics.push(sentenceCase(topic));
  }
  return topics;
}

/** Coupe un chapeau trop long entre deux mots, sous DESCRIPTION_MAX caractères, avec « … ». */
export function shortenDescription(text: string): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= DESCRIPTION_MAX) return clean;
  const cut = clean.slice(0, DESCRIPTION_MAX - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 80 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:.]+$/, '')}…`;
}

/** Texte d'une ligne Markdown sans emphase ni espaces superflus. */
function cleanInline(text: string): string {
  return text
    .replace(/\*\*|__|\*|_(?=\S)|(?<=\S)_/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** « self improvement » → « Self improvement » ; les sigles (OPS, AI) restent intacts. */
function sentenceCase(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Supprime les lignes vides en tête, en fin et en double. */
function tidyMarkdown(markdown: string): string {
  return markdown.replace(/\n{3,}/g, '\n\n').trim() + '\n';
}
