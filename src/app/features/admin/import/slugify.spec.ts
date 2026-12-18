import { MAX_SLUG_LENGTH, isValidSlug, slugify } from './slugify';

describe('slugify', () => {
  it('should build a kebab-case address without accents or punctuation', () => {
    expect(slugify('Why Your Café Keeps Changing — the Plan!')).toBe(
      'why-your-cafe-keeps-changing-the-plan',
    );
  });

  it('should cut long titles between two words', () => {
    const slug = slugify('word '.repeat(40));

    expect(slug.length).toBeLessThanOrEqual(MAX_SLUG_LENGTH);
    expect(slug.endsWith('-')).toBe(false);
    expect(isValidSlug(slug)).toBe(true);
  });

  it('should reject addresses the database refuses', () => {
    expect(isValidSlug('Upper-case')).toBe(false);
    expect(isValidSlug('double--dash')).toBe(false);
    expect(isValidSlug('fine-slug-2')).toBe(true);
  });
});
