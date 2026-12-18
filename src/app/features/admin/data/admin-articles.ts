import { Injectable, inject } from '@angular/core';
import type { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseClientProvider } from '../../../core/supabase/supabase-client';
import { AdminArticleRow, ArticleDraft, ArticleRecord, PublishResult } from '../admin.model';
import { plainText, replaceDraftImages, storagePath, usedImageIds } from './draft-markdown';

/**
 * Lecture et écriture des articles depuis l'admin. Toutes les écritures passent par les règles
 * RLS (seule une admin peut écrire) ; la reconstruction du site passe par la fonction serveur
 * publish-site, qui garde l'adresse secrète du deploy hook Vercel.
 */
/** Message quand l'adresse choisie sert déjà à un autre article. */
export const ADDRESS_TAKEN =
  'Another article already uses this address. Change the address to keep both articles.';

@Injectable({ providedIn: 'root' })
export class AdminArticles {
  private readonly supabase = inject(SupabaseClientProvider);

  /** Tous les articles (brouillons compris), du plus récemment modifié au plus ancien. */
  async list(): Promise<AdminArticleRow[]> {
    const client = await this.supabase.get();
    const { data, error } = await client
      .from('articles')
      .select('slug, title, status, published_at, updated_at')
      .order('updated_at', { ascending: false });
    if (error) throw new Error(`Could not load the articles: ${error.message}`);
    return data.map((row) => ({
      slug: row.slug,
      title: row.title,
      status: row.status,
      publishedAt: row.published_at,
      updatedAt: row.updated_at,
    }));
  }

  /** Charge un article existant sous forme de brouillon modifiable. */
  async load(slug: string): Promise<ArticleDraft | null> {
    const client = await this.supabase.get();
    const { data, error } = await client
      .from('articles')
      .select(
        'slug, title, description, body_md, cover_image_path, cover_image_alt, status, published_at, updated_at, article_tags(position, tags(name))',
      )
      .eq('slug', slug)
      .maybeSingle<ArticleRecord>();
    if (error) throw new Error(`Could not load the article: ${error.message}`);
    if (!data) return null;
    return {
      slug: data.slug,
      title: data.title,
      description: data.description,
      bodyMd: data.body_md,
      topics: [...data.article_tags]
        .sort((a, b) => a.position - b.position)
        .flatMap((link) => (link.tags ? [link.tags.name] : [])),
      cover: data.cover_image_path
        ? { kind: 'stored', path: data.cover_image_path, alt: data.cover_image_alt ?? '' }
        : null,
      images: [],
      previousSlug: data.slug,
      alreadyPublished: data.published_at !== null,
      notes: [],
    };
  }

  /** Noms des thèmes existants (pour réutiliser les mêmes noms). */
  async topicNames(): Promise<string[]> {
    const client = await this.supabase.get();
    const { data } = await client.from('tags').select('name').order('name');
    return (data ?? []).map((row: { name: string }) => row.name);
  }

  /** Thèmes proposés par Claude (fonction serveur suggest-topics) ; liste vide en cas d'échec. */
  async suggestTopics(draft: ArticleDraft): Promise<string[]> {
    const client = await this.supabase.get();
    const { data, error } = await client.functions.invoke<{ topics: string[] }>('suggest-topics', {
      body: {
        title: draft.title,
        text: plainText(draft.bodyMd),
        existingTopics: await this.topicNames(),
      },
    });
    return error || !data ? [] : data.topics;
  }

  /**
   * Enregistre le brouillon (images, article, thèmes) puis, s'il est publié, relance le site.
   * `status` : « published » pour publier, « draft » pour enregistrer sans mettre en ligne.
   */
  async save(draft: ArticleDraft, status: 'draft' | 'published'): Promise<PublishResult> {
    const client = await this.supabase.get();
    // Nouvel article : vérifier l'adresse avant d'envoyer les images, qui écraseraient sinon
    // celles d'un autre article (même dossier <année>/<slug>/). La base le vérifie aussi.
    if (draft.previousSlug === null) {
      const { data: existing } = await client
        .from('articles')
        .select('slug')
        .eq('slug', draft.slug)
        .maybeSingle();
      if (existing) throw new Error(ADDRESS_TAKEN);
    }
    const paths = await this.uploadImages(client, draft);
    const bodyMd = replaceDraftImages(draft.bodyMd, (id) => paths.get(id) ?? null);
    const coverPath =
      draft.cover?.kind === 'draft'
        ? (paths.get(draft.cover.imageId) ?? null)
        : (draft.cover?.path ?? null);

    const { error } = await client.rpc('save_article', {
      p_article: {
        slug: draft.slug,
        title: draft.title.trim(),
        description: draft.description.trim(),
        body_md: bodyMd,
        cover_image_path: coverPath,
        cover_image_alt: coverPath ? draft.cover?.alt.trim() || draft.title.trim() : null,
        status,
      },
      p_topics: draft.topics,
      p_previous_slug: draft.previousSlug,
    });
    if (error) {
      throw new Error(
        error.code === '23505' ? ADDRESS_TAKEN : `Could not save the article: ${error.message}`,
      );
    }

    // Un brouillon jamais publié n'est pas en ligne : inutile de reconstruire le site.
    if (status === 'draft' && !draft.alreadyPublished) {
      return { rebuildStarted: false, rebuildError: null };
    }
    return this.rebuildSite(client);
  }

  /** Retire un article du site (il redevient brouillon) puis relance le site. */
  async unpublish(slug: string): Promise<PublishResult> {
    const client = await this.supabase.get();
    const { error } = await client.from('articles').update({ status: 'draft' }).eq('slug', slug);
    if (error) throw new Error(`Could not unpublish the article: ${error.message}`);
    return this.rebuildSite(client);
  }

  private async uploadImages(
    client: SupabaseClient,
    draft: ArticleDraft,
  ): Promise<Map<string, string>> {
    const paths = new Map<string, string>();
    const year = new Date().getFullYear();
    for (const id of usedImageIds(draft)) {
      const image = draft.images.find((candidate) => candidate.id === id);
      if (!image) continue;
      const path = storagePath(year, draft.slug, id, image.extension);
      const { error } = await client.storage
        .from('illustrations')
        .upload(path, image.blob, { upsert: true, contentType: image.blob.type });
      if (error) throw new Error(`Could not upload an image: ${error.message}`);
      paths.set(id, path);
    }
    return paths;
  }

  private async rebuildSite(client: SupabaseClient): Promise<PublishResult> {
    const { error } = await client.functions.invoke('publish-site', { method: 'POST' });
    return error
      ? { rebuildStarted: false, rebuildError: 'The site could not be rebuilt automatically.' }
      : { rebuildStarted: true, rebuildError: null };
  }
}
