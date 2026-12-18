// Partagé entre le site (aperçu de l'admin) et le script de build (scripts/content) :
// TypeScript « simple », exécutable directement par Node.

/**
 * Encadre la section « Key takeaways » (intertitre + liste) comme l'encadré « Key points »
 * du site : résumé autonome, facile à citer pour les moteurs de réponse IA.
 * La fin de la liste est trouvée en comptant les <ul> imbriqués (sous-listes).
 */
export function wrapKeyTakeaways(html: string): string {
  const heading = /<h2>(Key (?:takeaways|points))<\/h2>\s*<ul>/i.exec(html);
  if (!heading) return html;

  const listStart = heading.index + heading[0].length - '<ul>'.length;
  const tags = /<(\/?)ul>/gi;
  tags.lastIndex = listStart;
  let depth = 0;
  for (let match = tags.exec(html); match; match = tags.exec(html)) {
    depth += match[1] ? -1 : 1;
    if (depth === 0) {
      const listEnd = match.index + match[0].length;
      return (
        html.slice(0, heading.index) +
        `<aside class="key-points"><h2>${heading[1]}</h2>` +
        html.slice(listStart, listEnd) +
        '</aside>' +
        html.slice(listEnd)
      );
    }
  }
  return html;
}
