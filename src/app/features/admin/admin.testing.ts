// Faux client Supabase pour les tests unitaires de l'admin : enregistre les appels reçus.
import { vi } from 'vitest';
import { SupabaseClientProvider } from '../../core/supabase/supabase-client';
import { ArticleDraft } from './admin.model';

export interface FakeSupabase {
  readonly provider: Pick<SupabaseClientProvider, 'get' | 'illustrationsUrl'>;
  readonly rpc: ReturnType<typeof vi.fn>;
  readonly invoke: ReturnType<typeof vi.fn>;
  readonly upload: ReturnType<typeof vi.fn>;
  readonly update: ReturnType<typeof vi.fn>;
}

export function fakeSupabase(
  options: { isAdmin?: boolean; rows?: unknown[]; article?: unknown } = {},
): FakeSupabase {
  const rpc = vi.fn((name: string) =>
    Promise.resolve(
      name === 'is_admin'
        ? { data: options.isAdmin ?? true, error: null }
        : { data: 'id', error: null },
    ),
  );
  const invoke = vi.fn((name: string) =>
    Promise.resolve(
      name === 'suggest-topics'
        ? { data: { topics: ['Work'] }, error: null }
        : { data: { ok: true }, error: null },
    ),
  );
  const upload = vi.fn(() => Promise.resolve({ data: {}, error: null }));
  const update = vi.fn(() => ({ eq: () => Promise.resolve({ error: null }) }));
  const query = {
    select: () => query,
    order: () => Promise.resolve({ data: options.rows ?? [], error: null }),
    eq: () => query,
    maybeSingle: () => Promise.resolve({ data: options.article ?? null, error: null }),
    update,
  };
  let session: unknown = null;
  const client = {
    rpc,
    from: () => query,
    storage: { from: () => ({ upload }) },
    functions: { invoke },
    auth: {
      getSession: () => Promise.resolve({ data: { session } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => undefined } } }),
      signInWithPassword: vi.fn(() => {
        session = { user: { email: 'editor@example.com' } };
        return Promise.resolve({ data: { session }, error: null });
      }),
      signOut: vi.fn(() => {
        session = null;
        return Promise.resolve({ error: null });
      }),
    },
  };
  return {
    provider: {
      get: () => Promise.resolve(client as never),
      illustrationsUrl: 'https://x.supabase.co/storage/v1/object/public/illustrations/',
    },
    rpc,
    invoke,
    upload,
    update,
  };
}

export function makeDraft(overrides: Partial<ArticleDraft> = {}): ArticleDraft {
  return {
    slug: 'my-article',
    title: 'My article',
    description: 'What the article is about.',
    bodyMd: '## Section\n\n![A drawing](draft-image:2)\n',
    topics: ['Work', 'Family'],
    cover: { kind: 'draft', imageId: '1', alt: 'A cover' },
    images: [
      { id: '1', blob: new Blob(['cover'], { type: 'image/png' }), extension: 'png' },
      { id: '2', blob: new Blob(['drawing'], { type: 'image/jpeg' }), extension: 'jpg' },
    ],
    previousSlug: null,
    alreadyPublished: false,
    notes: [],
    ...overrides,
  };
}

/** Article publié tel que Supabase le renvoie à l'admin. */
export const PUBLISHED_RECORD = {
  slug: 'my-article',
  title: 'My published article',
  description: 'What the article is about.',
  body_md: '## Section\n\nText.\n',
  cover_image_path: '2026/my-article/1.png',
  cover_image_alt: 'A cover',
  status: 'published',
  published_at: '2026-12-10T09:30:00Z',
  updated_at: '2026-12-10T09:30:00Z',
  article_tags: [
    { position: 1, tags: { name: 'Family' } },
    { position: 0, tags: { name: 'Work' } },
  ],
};
