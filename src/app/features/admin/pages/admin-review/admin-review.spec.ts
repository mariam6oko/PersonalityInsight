import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { SupabaseClientProvider } from '../../../../core/supabase/supabase-client';
import { FakeSupabase, PUBLISHED_RECORD, fakeSupabase, makeDraft } from '../../admin.testing';
import { DraftStore } from '../../data/draft-store';
import { AdminReview, validate } from './admin-review';

describe('AdminReview', () => {
  let supabase: FakeSupabase;

  async function setup(draft = makeDraft()) {
    supabase = fakeSupabase();
    // jsdom ne sait pas créer d'adresse locale (blob:) pour une image
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:test');
    vi.spyOn(URL, 'revokeObjectURL').mockReturnValue(undefined);
    await TestBed.configureTestingModule({
      imports: [AdminReview],
      providers: [
        provideRouter([]),
        { provide: SupabaseClientProvider, useValue: supabase.provider },
      ],
    }).compileComponents();
    TestBed.inject(DraftStore).draft.set(draft);
    const fixture = TestBed.createComponent(AdminReview);
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('should show the imported article in the form and in the preview', async () => {
    const { el } = await setup();

    expect((el.querySelector('#field-title') as HTMLInputElement).value).toBe('My article');
    expect(el.querySelector('app-article-preview h1')?.textContent).toBe('My article');
    expect(el.querySelector('app-article-preview .article-body h2')?.textContent).toBe('Section');
  });

  it('should suggest topics when the document had none', async () => {
    const { el } = await setup(makeDraft({ topics: [] }));

    expect(supabase.invoke).toHaveBeenCalledWith('suggest-topics', expect.anything());
    expect(el.querySelector('app-topic-editor li')?.textContent).toContain('Work');
  });

  it('should publish and confirm that the article will be live soon', async () => {
    const { fixture, el } = await setup();

    [...el.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Publish')!.click();
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();

    expect(supabase.rpc).toHaveBeenCalledWith('save_article', expect.anything());
    expect(el.querySelector('[role="status"]')?.textContent).toContain('live in about 2 minutes');
  });
});

describe('AdminReview, editing a published article', () => {
  it('should load the article from its address, ignoring an abandoned import', async () => {
    const supabase = fakeSupabase({ article: PUBLISHED_RECORD });
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [{ path: 'admin/articles/:slug', component: AdminReview }],
          withComponentInputBinding(),
        ),
        { provide: SupabaseClientProvider, useValue: supabase.provider },
      ],
    });
    TestBed.inject(DraftStore).draft.set(makeDraft({ title: 'Abandoned import' }));
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/admin/articles/my-article');
    await new Promise((resolve) => setTimeout(resolve));
    harness.detectChanges();
    await harness.fixture.whenStable();
    const el = harness.routeNativeElement as HTMLElement;

    expect(el.querySelector('h1')?.textContent).toBe('Edit the article');
    expect((el.querySelector('#field-title') as HTMLInputElement).value).toBe(
      'My published article',
    );
    expect((el.querySelector('#field-slug') as HTMLInputElement).readOnly).toBe(true);
    expect([...el.querySelectorAll('button')].map((b) => b.textContent?.trim())).toContain(
      'Update',
    );
    expect(el.textContent).not.toContain('Save as draft');
    expect(supabase.invoke).not.toHaveBeenCalledWith('suggest-topics', expect.anything());
  });
});

describe('validate', () => {
  it('should list what is missing, field by field, before saving', () => {
    const errors = validate(
      makeDraft({
        title: ' ',
        slug: 'Bad Slug',
        cover: { kind: 'draft', imageId: '1', alt: '' },
      }),
    );

    expect(errors.map((error) => error.field)).toEqual(['title', 'slug', 'cover-alt']);
    expect(validate(makeDraft({ title: 'x'.repeat(121) }))[0].message).toContain('120');
    expect(validate(makeDraft())).toEqual([]);
  });
});
