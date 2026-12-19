import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import type { DefaultTypedEditorState } from '@payloadcms/richtext-lexical';
import RichText from '@/payload/components/RichText';
import { ArtRichText } from '@/components/art/ui/ArtRichText';

/* Minimal Lexical node builders — just the fields the converters read. */
const BOLD = 1;
const ITALIC = 2;
const CODE = 16;

const text = (value: string, format = 0) => ({
  type: 'text',
  text: value,
  format,
  detail: 0,
  mode: 'normal',
  style: '',
  version: 1,
});
const base = { direction: 'ltr', format: '', indent: 0, version: 1 };
const p = (...children: unknown[]) => ({ ...base, type: 'paragraph', textFormat: 0, children });
const h = (tag: string, value: string) => ({
  ...base,
  type: 'heading',
  tag,
  children: [text(value)],
});
const link = (url: string, label: string, newTab = false) => ({
  ...base,
  type: 'link',
  fields: { linkType: 'custom', url, newTab },
  children: [text(label)],
});
const li = (value: number, children: unknown[], checked?: boolean) => ({
  ...base,
  type: 'listitem',
  value,
  checked,
  children,
});
const list = (
  listType: 'bullet' | 'number' | 'check',
  items: unknown[][],
  checked?: boolean[]
) => ({
  ...base,
  type: 'list',
  listType,
  tag: listType === 'number' ? 'ol' : 'ul',
  start: 1,
  children: items.map((children, i) => li(i + 1, children, checked?.[i])),
});
const quote = (value: string) => ({ ...base, type: 'quote', children: [text(value)] });
const hr = { type: 'horizontalrule', version: 1 };
const upload = {
  ...base,
  type: 'upload',
  relationTo: 'media',
  value: { url: '/images/hero.png', alt: 'Pinhel, vista da cidade', width: 1600, height: 900 },
};

const doc = (...children: unknown[]) =>
  ({ root: { ...base, type: 'root', children } }) as unknown as DefaultTypedEditorState;

const kitchenSink = doc(
  p(
    text(
      'A Associação HawkStars nasceu em Pinhel com uma ideia simples: a cultura e a solidariedade crescem melhor quando são feitas em comunidade. Desde então, juntámos voluntários, artistas e parceiros de toda a Europa.'
    )
  ),
  p(
    text('Este parágrafo tem '),
    text('texto em negrito', BOLD),
    text(', '),
    text('texto em itálico', ITALIC),
    text(', um '),
    link('/pt/projects', 'link interno'),
    text(', um '),
    link('https://europa.eu', 'link externo', true),
    text(' e um pedaço de '),
    text('código', CODE),
    text('. O objetivo é que a leitura seja confortável em qualquer ecrã.')
  ),
  h('h2', 'Os nossos projetos'),
  p(
    text(
      'Trabalhamos em três frentes: educação, cultura e inclusão. Cada projeto é desenhado com as pessoas que dele beneficiam, e não apenas para elas.'
    )
  ),
  list('bullet', [
    [text('Intercâmbios Erasmus+ para jovens e adultos')],
    [
      text('Oficinas de arte e património'),
      list('bullet', [[text('Pintura e cerâmica')], [text('Visitas guiadas ao centro histórico')]]),
    ],
    [text('Recolha e doação de equipamento informático a famílias e escolas da região')],
  ]),
  h('h3', 'Como participar'),
  list('number', [
    [text('Preencha o formulário de voluntariado.')],
    [
      text('Receba o contacto da nossa equipa em até cinco dias úteis.'),
      list('number', [[text('Por email')], [text('Por telefone')]]),
    ],
    [text('Escolha o projeto que mais combina consigo.')],
  ]),
  h('h4', 'Checklist do voluntário'),
  list(
    'check',
    [[text('Formulário enviado')], [text('Reunião de acolhimento')], [text('Primeira atividade')]],
    [true, true, false]
  ),
  quote('A cultura não é um luxo — é aquilo que nos mantém juntos quando tudo o resto muda.'),
  p(
    text(
      'Depois da citação, o texto continua normalmente. Este parágrafo serve para verificar o ritmo vertical entre blocos de diferentes tipos.'
    )
  ),
  upload,
  h('h2', 'Transparência'),
  p(
    text(
      'Publicamos anualmente o relatório de contas e o plano de atividades. Todas as doações são registadas e podem ser consultadas na página de transparência.'
    )
  ),
  p(
    text('Documento completo: '),
    link(
      'https://hawkstars.org/pt/transparency',
      'https://hawkstars.org/pt/transparency/relatorio-de-contas-e-plano-de-atividades-2026',
      true
    )
  ),
  hr,
  // Headings step down one level at a time (axe heading-order), still covering h3–h6.
  h('h3', 'Notas finais'),
  h('h4', 'Rodapé'),
  h('h5', 'Nota de rodapé (h5)'),
  p(text('Texto curto depois de um separador.')),
  h('h6', 'Detalhe menor (h6)')
);

const meta: Meta<typeof RichText> = {
  title: 'Utils/Rich Text',
  component: RichText,
  parameters: { layout: 'fullscreen' },
  args: { data: kitchenSink, lng: 'pt' },
  decorators: [
    (Story) => (
      <div className='bg-white py-12'>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof RichText>;

export const Default: Story = {};

export const Article: Story = { args: { variant: 'article' } };

export const Embedded: Story = {
  args: { embedded: true },
  decorators: [
    (Story) => (
      <div className='mx-auto max-w-xl px-4'>
        <div className='card p-6 lg:p-8'>
          <Story />
        </div>
      </div>
    ),
  ],
};

export const Gallery: Story = {
  render: (args) => (
    <div className='bg-art-ebony -my-12 py-12'>
      <div className='mx-auto max-w-2xl px-4'>
        <ArtRichText data={args.data} lng='pt' />
      </div>
    </div>
  ),
};
