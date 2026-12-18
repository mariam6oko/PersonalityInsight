/**
 * HTML (issu de Word) → Markdown, avec turndown chargé à la demande.
 * Titres en « # », listes en « - », gras en « ** », images conservées.
 */
export async function htmlToMarkdown(html: string): Promise<string> {
  const { default: TurndownService } = await import('turndown');
  const turndown = new TurndownService({
    headingStyle: 'atx',
    bulletListMarker: '-',
    emDelimiter: '*',
    strongDelimiter: '**',
    codeBlockStyle: 'fenced',
  });
  // Les ancres vides que Word insère (signets) ne servent à rien dans l'article.
  turndown.addRule('emptyAnchors', {
    filter: (node) =>
      node.nodeName === 'A' && !node.textContent?.trim() && !node.querySelector('img'),
    replacement: () => '',
  });
  // Éléments de liste « - texte » (turndown met trois espaces après le tiret par défaut)
  turndown.addRule('compactListItem', {
    filter: 'li',
    replacement: (content, node, options) => {
      const text = content.replace(/^\n+/, '').replace(/\n+$/, '\n').replace(/\n/gm, '\n  ');
      const parent = node.parentNode as HTMLElement | null;
      let prefix = `${options.bulletListMarker} `;
      if (parent?.nodeName === 'OL') {
        const start = Number(parent.getAttribute('start') ?? 1);
        prefix = `${start + Array.prototype.indexOf.call(parent.children, node)}. `;
      }
      return prefix + text + (node.nextSibling && !text.endsWith('\n') ? '\n' : '');
    },
  });
  return turndown.turndown(html);
}
