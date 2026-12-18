import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';

/**
 * Zone de dépôt d'un fichier : glisser-déposer, ou bouton « Choose a file » (accessible au
 * clavier). Composant de présentation : il signale le fichier choisi.
 */
@Component({
  selector: 'app-drop-zone',
  templateUrl: './drop-zone.html',
  styleUrl: './drop-zone.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DropZone {
  /** Extensions acceptées, au format de l'attribut accept (.docx,.pdf). */
  readonly accept = input.required<string>();
  readonly busy = input(false);
  readonly error = input<string | null>(null);

  readonly fileSelected = output<File>();

  protected readonly dragging = signal(false);

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(true);
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
    const file = event.dataTransfer?.files[0];
    if (file && !this.busy()) this.fileSelected.emit(file);
  }

  protected onChoose(input: HTMLInputElement): void {
    const file = input.files?.[0];
    if (file) this.fileSelected.emit(file);
    input.value = '';
  }
}
