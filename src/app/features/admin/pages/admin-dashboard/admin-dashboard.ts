import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { PageBand } from '../../../../shared/components/page-band/page-band';
import { AdminArticleRow } from '../../admin.model';
import { AdminAuth } from '../../auth/admin-auth';
import { DropZone } from '../../components/drop-zone/drop-zone';
import { AdminArticles } from '../../data/admin-articles';
import { DraftStore } from '../../data/draft-store';
import { ACCEPTED_FILES, importArticleFile } from '../../import/import-file';

/**
 * Tableau de bord : déposer un article (Word ou PDF) pour l'importer, et gérer les articles
 * existants (modifier, retirer du site).
 */
@Component({
  selector: 'app-admin-dashboard',
  imports: [DatePipe, RouterLink, PageBand, DropZone],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminDashboard {
  private readonly articles = inject(AdminArticles);
  private readonly drafts = inject(DraftStore);
  private readonly router = inject(Router);
  protected readonly auth = inject(AdminAuth);

  protected readonly accept = ACCEPTED_FILES;
  protected readonly importing = signal(false);
  protected readonly importError = signal<string | null>(null);
  protected readonly rows = signal<readonly AdminArticleRow[] | null>(null);
  protected readonly listError = signal<string | null>(null);
  protected readonly message = signal<string | null>(null);

  constructor() {
    void this.refresh();
  }

  protected async importFile(file: File): Promise<void> {
    this.importing.set(true);
    this.importError.set(null);
    try {
      this.drafts.draft.set(await importArticleFile(file));
      await this.router.navigateByUrl('/admin/review');
    } catch (error) {
      this.importError.set(
        error instanceof Error ? error.message : 'This file could not be read. Try another one.',
      );
    } finally {
      this.importing.set(false);
    }
  }

  protected async unpublish(row: AdminArticleRow): Promise<void> {
    if (!confirm(`Remove “${row.title}” from the site? It stays here as a draft.`)) return;
    try {
      const result = await this.articles.unpublish(row.slug);
      this.message.set(
        result.rebuildError ?? 'Removed. The site will be updated in about 2 minutes.',
      );
      await this.refresh();
    } catch (error) {
      this.message.set(error instanceof Error ? error.message : 'Something went wrong.');
    }
  }

  protected async signOut(): Promise<void> {
    await this.auth.signOut();
    await this.router.navigateByUrl('/admin/login');
  }

  private async refresh(): Promise<void> {
    try {
      this.rows.set(await this.articles.list());
    } catch (error) {
      this.listError.set(error instanceof Error ? error.message : 'Could not load the articles.');
    }
  }
}
