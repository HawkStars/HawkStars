'use client';

import { useTranslation } from '@/i18n/client';
import { useMainAppContext } from '@/utils/contexts/AppProvider';

/**
 * Texts of the walkthrough in the page's language (i18n/locales/{pt,en}/sede-walkthrough.json).
 * Floor tags (extras `piso`) and room names (extras `sala`) come from the model in Portuguese,
 * so they are translated by key; a name missing from the file shows as the model has it.
 */
export const useWalkText = () => {
  const { lng } = useMainAppContext();
  const { t } = useTranslation(lng, 'sede-walkthrough');
  const floor = (f: string | null | undefined) => (f ? t(`floors.${f}`, { defaultValue: f }) : '');
  const room = (name: string) => t(`rooms.${name}`, { defaultValue: name });
  return { t, floor, room };
};
