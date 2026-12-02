/**
 * The block picker's groups. One list, so every block lands in a group named after what
 * an editor is trying to do — not after how the block is built ("Layout", "Content
 * Cards"…), which used to scatter similar blocks across eleven near-duplicate groups.
 */
export const BLOCK_GROUPS = {
  header: { en: '1 · Page headers', pt: '1 · Cabeçalhos de página' },
  text: { en: '2 · Text & headings', pt: '2 · Texto e títulos' },
  cards: { en: '3 · Cards, steps & timelines', pt: '3 · Cartões, passos e cronologias' },
  proof: { en: '4 · Numbers & testimonials', pt: '4 · Números e testemunhos' },
  media: { en: '5 · Images & video', pt: '5 · Imagens e vídeo' },
  action: { en: '6 · Calls to action & contact', pt: '6 · Chamadas para ação e contacto' },
  fundraising: { en: '7 · Fundraising', pt: '7 · Angariação de fundos' },
  news: { en: '8 · News & events', pt: '8 · Notícias e eventos' },
  globalVillage: { en: '9 · Global Village', pt: '9 · Global Village' },
} as const;
