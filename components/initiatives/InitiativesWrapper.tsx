import { getServerTranslation } from '@/i18n';
import { Language } from '@/i18n/settings';
import { getInitiativesQuery } from '@/lib/payload/queries/initiative';
import { HawkStarsSection, PageHero } from '@/components/layout';
import InitiativeCard from './InitiativeCard';

type InitiativesWrapperProps = {
  lng: Language;
};

const InitiativesWrapper = async ({ lng }: InitiativesWrapperProps) => {
  const [{ docs: initiatives }, { t }] = await Promise.all([
    getInitiativesQuery(lng),
    getServerTranslation(lng, 'initiatives'),
  ]);

  return (
    <>
      <PageHero eyebrow={t('eyebrow')} title={t('title')} description={t('description')} />
      <HawkStarsSection spacing='default'>
        {initiatives.length === 0 ? (
          <p className='text-body_regular text-black/70'>{t('empty')}</p>
        ) : (
          <div className='flex flex-col gap-20 lg:gap-28'>
            {initiatives.map((initiative, index) => (
              <InitiativeCard
                key={initiative.id}
                initiative={initiative}
                reverse={index % 2 === 1}
                labels={{
                  visit: t('visit'),
                  newTab: t('a11y.newTab'),
                  imageAlt: t('a11y.imageAlt', { title: initiative.title }),
                }}
              />
            ))}
          </div>
        )}
      </HawkStarsSection>
    </>
  );
};

export default InitiativesWrapper;
