import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { http, HttpResponse } from 'msw';
import { expect, userEvent, within } from 'storybook/test';
import AgendaCalendar from './AgendaCalendar';

// Note: AgendaCalendar fetches its events client-side via a Payload query.
// Without a mocked response that fetch resolves to no events, so the first two stories
// show the empty state. `WithActivities` mocks both endpoints.

const enTranslations = {
  title: 'Agenda',
  subtitle: 'Browse our upcoming and past events. Select a day to see what is happening.',
  noEvents: 'No events on this day.',
  today: 'Today',
  viewProject: 'View event',
  multiDay: 'Multi-day',
  monthNames: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
  dayNames: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
};

const ptTranslations = {
  title: 'Agenda',
  subtitle: 'Veja os nossos eventos futuros e passados. Selecione um dia para ver o que acontece.',
  noEvents: 'Sem eventos neste dia.',
  today: 'Hoje',
  viewProject: 'Ver evento',
  multiDay: 'Vários dias',
  monthNames: [
    'Janeiro',
    'Fevereiro',
    'Março',
    'Abril',
    'Maio',
    'Junho',
    'Julho',
    'Agosto',
    'Setembro',
    'Outubro',
    'Novembro',
    'Dezembro',
  ],
  dayNames: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
};

const meta = {
  title: 'Pages/Agenda/Agenda Calendar',
  component: AgendaCalendar,
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div className='bg-bege-light px-4 py-8'>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AgendaCalendar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    lng: 'en',
    translations: enTranslations,
  },
};

export const Portuguese: Story = {
  args: {
    lng: 'pt',
    translations: ptTranslations,
  },
};

// The calendar opens on the current month, so the mocked activities have to be in it.
const now = new Date();
const dayOfThisMonth = (day: number) =>
  new Date(Date.UTC(now.getFullYear(), now.getMonth(), day, 12)).toISOString();

export const WithActivities: Story = {
  args: {
    lng: 'en',
    translations: enTranslations,
  },
  parameters: {
    msw: {
      handlers: [
        http.get('/api/hawk_events', () =>
          HttpResponse.json({
            docs: [
              {
                id: 'event-1',
                slug: 'europe-day',
                heading: 'Europe Day in Pinhel',
                description: 'Music and talks at our headquarters.',
                type_event: 'local_event',
                date: dayOfThisMonth(12),
                isDateRange: false,
              },
            ],
          })
        ),
        http.get('/api/hawk_projects', () =>
          HttpResponse.json({
            docs: [
              {
                id: 'project-1',
                slug: 'ai4youth',
                heading: 'AI4YOU(th)',
                project_type: 'youth_exchange',
                startDate: dayOfThisMonth(10),
                endDate: dayOfThisMonth(14),
                details: { text: 'Young people from six countries debate AI.' },
              },
            ],
          })
        ),
      ],
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(await canvas.findByRole('button', { name: /12.*, 2 events/ }));

    const event = await canvas.findByRole('link', { name: /Europe Day in Pinhel/ });
    await expect(event).toHaveAttribute('href', '/en/events/europe-day');
    await expect(within(event).getByText('Local Event')).toBeInTheDocument();

    // A project opens its own page, not an event page that doesn't exist.
    const project = canvas.getByRole('link', { name: /AI4YOU\(th\)/ });
    await expect(project).toHaveAttribute('href', '/en/projects/ai4youth');
    await expect(within(project).getByText('Youth Exchange')).toBeInTheDocument();
  },
};
