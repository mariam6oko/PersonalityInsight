import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/**
 * Thèmes d'un article à corriger : étiquettes supprimables et champ pour en ajouter
 * (Entrée ou virgule). L'ordre compte : le premier est le thème principal.
 */
@Component({
  selector: 'app-topic-editor',
  templateUrl: './topic-editor.html',
  styleUrl: './topic-editor.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TopicEditor {
  readonly topics = input.required<readonly string[]>();
  readonly busy = input(false);

  readonly topicsChange = output<readonly string[]>();

  protected remove(topic: string): void {
    this.topicsChange.emit(this.topics().filter((t) => t !== topic));
  }

  protected add(field: HTMLInputElement, event?: Event): void {
    event?.preventDefault();
    const names = field.value
      .split(',')
      .map((name) => name.trim())
      .filter(Boolean);
    const known = new Set(this.topics().map((t) => t.toLowerCase()));
    const fresh = names.filter((name) => !known.has(name.toLowerCase()) && name.length <= 40);
    if (fresh.length) this.topicsChange.emit([...this.topics(), ...fresh]);
    field.value = '';
  }
}
