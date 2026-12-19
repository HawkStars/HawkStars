import type { UIField } from 'payload';
import type { BlockPurposeText } from '@/payload/components/admin/BlockPurpose';

/**
 * Admin-only note shown at the top of a block's form explaining what the block is
 * for (and, where two blocks are easy to confuse, which one to pick instead).
 *
 * Payload blocks have no description of their own, so this is a `ui` field: it
 * renders in the editor only and stores nothing, so adding it changes no schema,
 * no data and no generated types. Put it first in the block's `fields`.
 */
export const blockPurpose = (useFor: BlockPurposeText, insteadUse?: BlockPurposeText): UIField => ({
  name: 'blockPurpose',
  type: 'ui',
  admin: {
    components: {
      Field: {
        path: '@/payload/components/admin/BlockPurpose',
        clientProps: { useFor, insteadUse },
      },
    },
  },
});

export default blockPurpose;
