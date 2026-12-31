type LexicalNode = { text?: string; children?: LexicalNode[] };

/** Cuts at a word boundary and adds an ellipsis. */
const truncate = (text: string, maxLength: number) => {
  if (text.length <= maxLength) return text;
  const cut = text.lastIndexOf(' ', maxLength);
  return `${text.slice(0, cut > 0 ? cut : maxLength)}…`;
};

/** Flattens Payload/Lexical rich text into plain text, for short excerpts. */
export function richTextToPlain(data: unknown, maxLength?: number): string {
  const root = (data as { root?: LexicalNode } | null | undefined)?.root;
  if (!root) return '';

  const blocks: string[] = [];
  const collect = (node: LexicalNode): string =>
    node.text ?? (node.children ?? []).map(collect).join('');
  for (const child of root.children ?? []) blocks.push(collect(child));

  const text = blocks.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
  return maxLength ? truncate(text, maxLength) : text;
}

/** Google cuts descriptions at about this length. */
export const META_DESCRIPTION_LENGTH = 155;

/**
 * A page description for search results: the editor's own SEO text when there is one,
 * otherwise the start of the first source with content. Sources can be plain or rich text.
 */
export const metaDescription = (
  seoDescription: string | null | undefined,
  ...sources: unknown[]
): string | undefined => {
  if (seoDescription?.trim()) return seoDescription.trim();
  for (const source of sources) {
    const text =
      typeof source === 'string'
        ? truncate(source.replace(/\s+/g, ' ').trim(), META_DESCRIPTION_LENGTH)
        : richTextToPlain(source, META_DESCRIPTION_LENGTH);
    if (text) return text;
  }
  return undefined;
};
