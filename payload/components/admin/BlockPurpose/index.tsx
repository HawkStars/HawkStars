'use client';

import { useTranslation } from '@payloadcms/ui';
import { toDashboardLang } from '../dashboardLang';

export type BlockPurposeText = { en: string; pt: string };

type BlockPurposeProps = {
  /** What the block is for — one sentence an editor reads before filling it in. */
  useFor: BlockPurposeText;
  /** Optional pointer to a better-suited block for a near miss. */
  insteadUse?: BlockPurposeText;
};

/**
 * Short "use this for…" note at the top of a block's form, so editors can tell
 * similar blocks apart without opening Storybook. Added by `blockPurpose()`.
 */
export default function BlockPurpose({ useFor, insteadUse }: BlockPurposeProps) {
  const { i18n } = useTranslation();
  const lang = toDashboardLang(i18n.language);

  return (
    <div
      style={{
        marginBottom: 'var(--base)',
        padding: 'calc(var(--base) * 0.6) var(--base)',
        borderLeft: '3px solid var(--theme-success-500)',
        borderRadius: 'var(--style-radius-s)',
        background: 'var(--theme-elevation-50)',
        color: 'var(--theme-elevation-800)',
        fontSize: '13px',
        lineHeight: 1.5,
      }}
    >
      <strong>{lang === 'pt' ? 'Para que serve: ' : 'Use this for: '}</strong>
      {useFor[lang]}
      {insteadUse && (
        <div style={{ marginTop: 4, color: 'var(--theme-elevation-600)' }}>{insteadUse[lang]}</div>
      )}
    </div>
  );
}
