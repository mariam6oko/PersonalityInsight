// Fabrique un article Word d'exemple, comme ceux livrés par la skill de rédaction :
// titre et sous-titre (styles Word), image, intertitres, texte, ligne « Tags: ».
// Utilisé par les tests unitaires de l'import et par les tests de bout en bout de l'admin.
import { Document, HeadingLevel, ImageRun, Packer, Paragraph, TextRun } from 'docx';

/** PNG 1 × 1 px sarcelle. */
const PIXEL_PNG = Uint8Array.from(
  atob(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGMQ0MsDAAFWAMHmuW+9AAAAAElFTkSuQmCC',
  ),
  (char) => char.charCodeAt(0),
);

export const SAMPLE_ARTICLE = {
  title: 'Why your sister always plans the holidays',
  subtitle:
    'One person books everything months ahead, another wants to decide on the day. Personality types explain why both feel right.',
  tags: 'MBTI, Personality, Family, Decisions, Psychology',
} as const;

export function sampleDocx(): Promise<Uint8Array> {
  const document = new Document({
    sections: [
      {
        children: [
          new Paragraph({ text: SAMPLE_ARTICLE.title, heading: HeadingLevel.TITLE }),
          new Paragraph({ text: SAMPLE_ARTICLE.subtitle, style: 'Subtitle' }),
          new Paragraph({
            children: [
              new ImageRun({
                type: 'png',
                data: PIXEL_PNG,
                transformation: { width: 120, height: 60 },
                altText: { name: 'cover', title: 'cover', description: 'A calendar' },
              }),
            ],
          }),
          new Paragraph({ text: 'Key takeaways', heading: HeadingLevel.HEADING_1 }),
          new Paragraph({ text: 'Planning is a way to feel safe.', bullet: { level: 0 } }),
          new Paragraph({ text: 'Why does she plan so early?', heading: HeadingLevel.HEADING_1 }),
          new Paragraph({
            children: [
              new TextRun('Some people need the future '),
              new TextRun({ text: 'settled', bold: true }),
            ],
          }),
          new Paragraph({ text: `Tags: ${SAMPLE_ARTICLE.tags}` }),
        ],
      },
    ],
  });
  return Packer.toBuffer(document).then((buffer) => new Uint8Array(buffer));
}
