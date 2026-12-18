import { TestBed } from '@angular/core/testing';
import { SupabaseClientProvider } from '../../../core/supabase/supabase-client';
import { FakeSupabase, PUBLISHED_RECORD, fakeSupabase, makeDraft } from '../admin.testing';
import { ADDRESS_TAKEN, AdminArticles } from './admin-articles';

describe('AdminArticles', () => {
  let supabase: FakeSupabase;
  let service: AdminArticles;
  const year = new Date().getFullYear();

  beforeEach(() => {
    supabase = fakeSupabase();
    TestBed.configureTestingModule({
      providers: [{ provide: SupabaseClientProvider, useValue: supabase.provider }],
    });
    service = TestBed.inject(AdminArticles);
  });

  it('should upload the images, save the article with their stored paths and rebuild the site', async () => {
    const result = await service.save(makeDraft(), 'published');

    expect(supabase.upload).toHaveBeenCalledTimes(2);
    expect(supabase.upload.mock.calls.map((call) => call[0]).sort()).toEqual([
      `${year}/my-article/1.png`,
      `${year}/my-article/2.jpg`,
    ]);
    expect(supabase.rpc).toHaveBeenCalledWith('save_article', {
      p_article: expect.objectContaining({
        slug: 'my-article',
        status: 'published',
        cover_image_path: `${year}/my-article/1.png`,
        body_md: `## Section\n\n![A drawing](${year}/my-article/2.jpg)\n`,
      }),
      p_topics: ['Work', 'Family'],
      p_previous_slug: null,
    });
    expect(supabase.invoke).toHaveBeenCalledWith('publish-site', { method: 'POST' });
    expect(result).toEqual({ rebuildStarted: true, rebuildError: null });
  });

  it('should not rebuild the site for a draft that was never published', async () => {
    const result = await service.save(makeDraft(), 'draft');

    expect(supabase.invoke).not.toHaveBeenCalled();
    expect(result.rebuildStarted).toBe(false);
  });

  it('should refuse a new article whose address is already used, before uploading anything', async () => {
    supabase = fakeSupabase({ article: PUBLISHED_RECORD });
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [{ provide: SupabaseClientProvider, useValue: supabase.provider }],
    });

    await expect(TestBed.inject(AdminArticles).save(makeDraft(), 'published')).rejects.toThrow(
      ADDRESS_TAKEN,
    );
    expect(supabase.upload).not.toHaveBeenCalled();
    expect(supabase.rpc).not.toHaveBeenCalledWith('save_article', expect.anything());
  });

  it('should load an existing article with its topics in order', async () => {
    supabase = fakeSupabase({ article: PUBLISHED_RECORD });
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [{ provide: SupabaseClientProvider, useValue: supabase.provider }],
    });

    const draft = await TestBed.inject(AdminArticles).load('my-article');

    expect(draft).toEqual(
      expect.objectContaining({
        previousSlug: 'my-article',
        alreadyPublished: true,
        topics: ['Work', 'Family'],
        cover: { kind: 'stored', path: '2026/my-article/1.png', alt: 'A cover' },
      }),
    );
  });

  it('should rebuild the site when unpublishing', async () => {
    await service.unpublish('my-article');

    expect(supabase.update).toHaveBeenCalledWith({ status: 'draft' });
    expect(supabase.invoke).toHaveBeenCalledWith('publish-site', { method: 'POST' });
  });

  it('should ask the server for topics with the plain text', async () => {
    const topics = await service.suggestTopics(makeDraft({ topics: [] }));

    expect(topics).toEqual(['Work']);
    expect(supabase.invoke).toHaveBeenCalledWith('suggest-topics', {
      body: expect.objectContaining({ title: 'My article', text: 'Section' }),
    });
  });
});
