import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  OnInit,
  computed,
  inject,
  input,
  resource,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { SupabaseClientProvider } from '../../../../core/supabase/supabase-client';
import { PageBand } from '../../../../shared/components/page-band/page-band';
import { ArticleDraft, DraftField, FieldError } from '../../admin.model';
import { ArticlePreview } from '../../components/article-preview/article-preview';
import { TopicEditor } from '../../components/topic-editor/topic-editor';
import { AdminArticles } from '../../data/admin-articles';
import { renderDraftBody } from '../../data/draft-preview';
import { DraftStore } from '../../data/draft-store';
import { DESCRIPTION_MAX, DESCRIPTION_MIN } from '../../import/parse-article';
import { isValidSlug, slugify } from '../../import/slugify';

/**
 * Aperçu d'un article importé (ou modifié) : champs à corriger si besoin, aperçu fidèle au site,
 * puis un seul bouton « Publish ». Pour un article existant, l'adresse /admin/articles/:slug.
 */
@Component({
  selector: 'app-admin-review',
  imports: [RouterLink, PageBand, ArticlePreview, TopicEditor],
  templateUrl: './admin-review.html',
  styleUrl: './admin-review.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminReview implements OnInit {
  private readonly document = inject(DOCUMENT);
  private readonly articles = inject(AdminArticles);
  private readonly store = inject(DraftStore);
  private readonly router = inject(Router);
  private readonly illustrationsUrl = inject(SupabaseClientProvider).illustrationsUrl;
  private readonly objectUrls = new Map<string, string>();

  /** Slug de l'article existant à modifier (paramètre de route), absent pour un import. */
  readonly slug = input<string>();

  protected readonly descriptionRange = { min: DESCRIPTION_MIN, max: DESCRIPTION_MAX };
  protected readonly draft = signal<ArticleDraft | null>(null);
  protected readonly loadError = signal<string | null>(null);
  protected readonly suggesting = signal(false);
  protected readonly saving = signal(false);
  protected readonly errors = signal<readonly FieldError[]>([]);
  protected readonly done = signal<string | null>(null);
  protected readonly previewDate = new Date().toISOString();

  protected readonly descriptionLength = computed(() => this.draft()?.description.length ?? 0);
  protected readonly coverUrl = computed(() => {
    const cover = this.draft()?.cover;
    if (!cover) return null;
    return cover.kind === 'draft'
      ? this.imageUrl(cover.imageId)
      : this.illustrationsUrl + cover.path;
  });
  private readonly body = resource({
    // undefined : pas de brouillon, rien à afficher
    params: () => this.draft() ?? undefined,
    loader: ({ params }) =>
      renderDraftBody(params, (id) => this.imageUrl(id), this.illustrationsUrl),
  });
  protected readonly bodyHtml = computed(() => (this.body.hasValue() ? this.body.value() : ''));

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      for (const url of this.objectUrls.values()) URL.revokeObjectURL(url);
      // Un import abandonné ne doit pas réapparaître plus tard.
      this.store.draft.set(null);
    });
  }

  // Après le constructeur : le routeur a alors rempli l'input `slug`.
  ngOnInit(): void {
    void this.start();
  }

  /** Message d'erreur d'un champ, s'il y en a un. */
  protected errorFor(field: DraftField): string | null {
    return this.errors().find((error) => error.field === field)?.message ?? null;
  }

  protected update(change: Partial<ArticleDraft>): void {
    const draft = this.draft();
    if (!draft) return;
    const next = { ...draft, ...change };
    if (change.topics) next.topics = uniqueTopics(change.topics);
    // Tant que l'article n'est pas publié, son adresse suit le titre.
    if (
      change.title !== undefined &&
      !draft.alreadyPublished &&
      draft.slug === slugify(draft.title)
    ) {
      next.slug = slugify(change.title);
    }
    this.draft.set(next);
  }

  protected updateCoverAlt(alt: string): void {
    const cover = this.draft()?.cover;
    if (cover) this.update({ cover: { ...cover, alt } });
  }

  protected async save(status: 'draft' | 'published'): Promise<void> {
    const draft = this.draft();
    if (!draft) return;
    const errors = validate(draft);
    this.errors.set(errors);
    if (errors.length) {
      // Le focus va au premier champ à corriger (lecteurs d'écran et clavier)
      this.document.getElementById(`field-${errors[0].field}`)?.focus();
      return;
    }

    this.saving.set(true);
    try {
      const result = await this.articles.save(draft, status);
      this.store.draft.set(null);
      this.done.set(
        status === 'draft'
          ? 'Saved as a draft. It is not on the site.'
          : (result.rebuildError ??
              (draft.alreadyPublished
                ? 'Updated. The changes will be live in about 2 minutes.'
                : 'Published. Your article will be live in about 2 minutes.')),
      );
    } catch (error) {
      this.errors.set([
        {
          field: 'form',
          message: error instanceof Error ? error.message : 'Something went wrong.',
        },
      ]);
    } finally {
      this.saving.set(false);
    }
  }

  private async start(): Promise<void> {
    const slug = this.slug();
    let draft = this.store.draft();
    if (slug) {
      this.store.draft.set(null);
      try {
        draft = await this.articles.load(slug);
      } catch (error) {
        this.loadError.set(error instanceof Error ? error.message : 'Could not load the article.');
        return;
      }
      if (!draft) {
        this.loadError.set('This article does not exist.');
        return;
      }
    }
    if (!draft) {
      await this.router.navigateByUrl('/admin');
      return;
    }
    this.draft.set(draft);

    // Pas de thème exploitable dans le document : Claude en propose.
    if (!slug && draft.topics.length === 0) {
      this.suggesting.set(true);
      const topics = await this.articles.suggestTopics(draft);
      this.suggesting.set(false);
      if (topics.length) this.update({ topics });
    }
  }

  private imageUrl(id: string): string | null {
    const image = this.draft()?.images.find((candidate) => candidate.id === id);
    if (!image) return null;
    let url = this.objectUrls.get(id);
    if (!url) {
      url = URL.createObjectURL(image.blob);
      this.objectUrls.set(id, url);
    }
    return url;
  }
}

/** Problèmes qui empêchent l'enregistrement, champ par champ, en phrases lisibles. */
export function validate(draft: ArticleDraft): FieldError[] {
  const errors: FieldError[] = [];
  const add = (field: DraftField, message: string) => errors.push({ field, message });
  if (!draft.title.trim()) add('title', 'Add a title.');
  if (draft.title.trim().length > 120) add('title', 'Shorten the title to 120 characters or less.');
  if (!draft.description.trim()) add('description', 'Add a summary.');
  if (draft.description.length > 300) {
    add('description', 'Shorten the summary to 300 characters or less.');
  }
  if (!isValidSlug(draft.slug)) {
    add('slug', 'The address may only use lowercase letters, numbers and hyphens.');
  }
  if (draft.cover && !draft.cover.alt.trim()) add('cover-alt', 'Describe the cover image.');
  if (!draft.bodyMd.trim()) add('body', 'The article has no text.');
  return errors;
}

/** Thèmes sans doublon (majuscules ignorées), dans l'ordre. */
function uniqueTopics(topics: readonly string[]): string[] {
  const seen = new Set<string>();
  return topics.filter((topic) => {
    const key = topic.trim().toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
