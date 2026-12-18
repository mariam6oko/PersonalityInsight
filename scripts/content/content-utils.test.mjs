// Tests des fonctions pures du script de contenu (node:test) : npm run test:scripts
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { Marked } from 'marked';
import {
  assertSafePath,
  assertSafeSlug,
  bucketPathOf,
  escapeHtml,
  outputPaths,
  readingMinutes,
  wrapKeyTakeaways,
} from './content-utils.mjs';

const SUPABASE = 'https://abc.supabase.co';
const html = (markdown) => new Marked({ gfm: true }).parse(markdown);

describe('assertSafePath', () => {
  it('accepts a relative bucket path', () => {
    assert.equal(assertSafePath('2026/cover-1.png'), '2026/cover-1.png');
  });

  for (const path of [
    '../secret.png',
    '2026/../../x.png',
    '/etc/passwd',
    '%2e%2e/x.png',
    'a//b.png',
    './a.png',
    'a b.png',
    '',
  ]) {
    it(`refuses ${JSON.stringify(path)}`, () => {
      assert.throws(() => assertSafePath(path));
    });
  }
});

describe('assertSafeSlug', () => {
  it('accepts a kebab-case slug', () => {
    assert.equal(assertSafeSlug('the-friend-2'), 'the-friend-2');
  });

  for (const slug of ["x'; alert(1)//", '../x', 'Upper', 'double--dash', '', 'a'.repeat(81)]) {
    it(`refuses ${JSON.stringify(slug.slice(0, 20))}`, () => {
      assert.throws(() => assertSafeSlug(slug));
    });
  }
});

describe('bucketPathOf', () => {
  it('reads the path from a public Supabase URL', () => {
    const href = `${SUPABASE}/storage/v1/object/public/illustrations/2026/my%20image.png`;

    assert.equal(bucketPathOf(href, SUPABASE), '2026/my image.png');
  });

  it('treats a relative path as a bucket path', () => {
    assert.equal(bucketPathOf('2026/a.png', null), '2026/a.png');
  });

  for (const href of [
    'https://example.org/a.png',
    '//cdn.example.org/a.png',
    '/a.png',
    'data:image/png;base64,xx',
  ]) {
    it(`leaves the external image ${href.slice(0, 30)} alone`, () => {
      assert.equal(bucketPathOf(href, SUPABASE), null);
    });
  }

  it('does not accept another bucket of the same project', () => {
    const href = `${SUPABASE}/storage/v1/object/public/private/a.png`;

    assert.equal(bucketPathOf(href, SUPABASE), null);
  });
});

describe('outputPaths', () => {
  it('keeps the original extension so a.png and a.jpg do not collide', () => {
    assert.notEqual(outputPaths('2026/a.png').webp, outputPaths('2026/a.jpg').webp);
    assert.equal(outputPaths('2026/a.png').share, '2026/a.png-share.jpg');
  });
});

describe('escapeHtml', () => {
  it('escapes markup and quotes', () => {
    assert.equal(escapeHtml(`<a href="x">'`), '&lt;a href=&quot;x&quot;&gt;&#39;');
  });
});

describe('wrapKeyTakeaways', () => {
  it('wraps the heading and its list in a key-points box', () => {
    const result = wrapKeyTakeaways(html('## Key takeaways\n\n- a\n- b\n\n## Next\n\nText'));

    assert.match(
      result,
      /^<aside class="key-points"><h2>Key takeaways<\/h2><ul>[\s\S]*<\/ul>\n?<\/aside>/,
    );
    assert.match(result, /<\/aside>\s*<h2>Next<\/h2>/);
  });

  it('keeps nested lists inside the box', () => {
    const result = wrapKeyTakeaways(html('## Key takeaways\n\n- a\n  - b\n- c\n\nAfter'));

    const box = result.slice(0, result.indexOf('</aside>'));
    assert.ok(box.includes('<li>c</li>'), 'le dernier élément doit rester dans l’encadré');
    assert.equal(box.split('<ul>').length, box.split('</ul>').length);
  });

  it('leaves an article without key takeaways untouched', () => {
    const source = html('## Intro\n\n- a');

    assert.equal(wrapKeyTakeaways(source), source);
  });
});

describe('readingMinutes', () => {
  it('counts about 230 words per minute, at least one', () => {
    assert.equal(readingMinutes('word '.repeat(690)), 3);
    assert.equal(readingMinutes('short'), 1);
  });

  it('ignores image syntax', () => {
    assert.equal(readingMinutes(`${'word '.repeat(230)}![${'alt '.repeat(300)}](x.png)`), 1);
  });
});
