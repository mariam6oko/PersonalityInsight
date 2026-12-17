/** Étape du processus éditorial (qui intervient, et pour faire quoi). */
export interface EditorialStep {
  readonly who: string;
  readonly what: string;
}
