import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import SupportersHero from './SupportersHero';
import SupportersWall from './SupportersWall';
import type { WallLabels, WallSupporter } from './types';

const labels: WallLabels = {
  eyebrow: 'Wall of Stars',
  titlePrefix: 'Every star here is',
  titleHighlight: 'a brick',
  titleSuffix: 'of the Global Village.',
  description:
    'The people, companies and institutions who have backed the campaign. Each one lit a star — together they are turning an empty building in Pinhel into an international centre for training, culture and technology.',
  statsTotal: 'Supporters',
  statsEntities: 'Organisations',
  statsPeople: 'People',
  cta: 'Add your star',
  back: 'Back to the campaign',
  spotlightLabel: 'In the spotlight',
  spotlightPosition: 'Star %current% of %total%',
  typeEntity: 'Organisation',
  typePerson: 'Person',
  filterLabel: 'Filter supporters',
  filterAll: 'All',
  filterEntities: 'Organisations',
  filterPeople: 'People',
  searchLabel: 'Search supporters',
  searchPlaceholder: 'Search by name…',
  shuffle: 'Shuffle',
  pause: 'Pause the spotlight',
  play: 'Play the spotlight',
  previous: 'Previous supporter',
  next: 'Next supporter',
  ghost: 'Your name here',
  ghostCta: 'Become a supporter',
  noResults: 'No supporter matches “%query%”.',
  empty: 'The wall is waiting for its first star. Will it be yours?',
  gridLabel: 'Wall of supporters',
  showing: 'Stars on the wall: %count%',
};

const supporters: WallSupporter[] = [
  { id: '0', name: 'Câmara Municipal de Pinhel', type: 'entity', logo: null },
  { id: '1', name: 'Maria Silva', type: 'person', logo: null },
  { id: '2', name: 'TechCorp Lda', type: 'entity', logo: null },
  { id: '3', name: 'João Costa', type: 'person', logo: null },
  { id: '4', name: 'Fundação Beira Interior', type: 'entity', logo: null },
  { id: '5', name: 'Ana Rodrigues', type: 'person', logo: null },
  { id: '6', name: 'Erasmus Alumni Network', type: 'entity', logo: null },
  { id: '7', name: 'Pedro Almeida', type: 'person', logo: null },
  { id: '8', name: 'Cooperativa Agrícola', type: 'entity', logo: null },
  { id: '9', name: 'Sofia Martins', type: 'person', logo: null },
  { id: '10', name: 'Rui Fernandes', type: 'person', logo: null },
  { id: '11', name: 'Hotel Falcão', type: 'entity', logo: null },
  { id: '12', name: 'Inês Carvalho', type: 'person', logo: null },
  { id: '13', name: 'Tiago Sousa', type: 'person', logo: null },
];

const WallPage = ({ supporters }: { supporters: WallSupporter[] }) => (
  <div className='bg-crowdfunding-bg min-h-screen'>
    <SupportersHero
      supporters={supporters}
      labels={labels}
      lng='en'
      joinHref='#rewards'
      campaignHref='#'
    />
    <SupportersWall supporters={supporters} labels={labels} joinHref='#rewards' />
  </div>
);

const meta = {
  title: 'Crowdfunding/Pages/Wall of Stars',
  component: WallPage,
  parameters: { layout: 'fullscreen', nextjs: { appDirectory: true } },
  tags: ['autodocs'],
} satisfies Meta<typeof WallPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { supporters } };

export const Empty: Story = { args: { supporters: [] } };
