import { Metadata } from 'next';
import { Suspense } from 'react';
import { LanguagePageProps } from '../types';
import { getMetadataPageInfo } from '@/utils/metadata';
import { Language } from '@/i18n/settings';
import InitiativesWrapper from '@/components/initiatives/InitiativesWrapper';
import { PageLoading } from '@/components/layout';

export async function generateMetadata(props: LanguagePageProps): Promise<Metadata> {
  const { lng } = await props.params;
  return getMetadataPageInfo(lng as Language, 'initiatives');
}

const InitiativesPage = async (props: { params: Promise<{ lng: Language }> }) => {
  const { lng } = await props.params;

  return (
    <Suspense fallback={<PageLoading />}>
      <InitiativesWrapper lng={lng} />
    </Suspense>
  );
};

export default InitiativesPage;
