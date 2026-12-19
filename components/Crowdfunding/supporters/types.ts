/**
 * What the Wall of Stars receives from the server. Deliberately narrower than
 * `CrowdfundingSupporter`: the contributed `value` is internal and must never be
 * serialised into the client bundle, so it is dropped before this crosses the boundary.
 */
export type WallSupporter = {
  id: string;
  name: string;
  type: 'person' | 'entity';
  /** Resolved logo/photo URL, or null to show initials. */
  logo: string | null;
};

export type WallLabels = {
  eyebrow: string;
  titlePrefix: string;
  titleHighlight: string;
  titleSuffix: string;
  description: string;
  statsTotal: string;
  statsEntities: string;
  statsPeople: string;
  cta: string;
  back: string;
  spotlightLabel: string;
  /** Contains `%current%` and `%total%` placeholders. */
  spotlightPosition: string;
  typeEntity: string;
  typePerson: string;
  filterLabel: string;
  filterAll: string;
  filterEntities: string;
  filterPeople: string;
  searchLabel: string;
  searchPlaceholder: string;
  shuffle: string;
  pause: string;
  previous: string;
  next: string;
  play: string;
  ghost: string;
  ghostCta: string;
  /** Contains a `%query%` placeholder. */
  noResults: string;
  empty: string;
  gridLabel: string;
  /** Contains a `%count%` placeholder. */
  showing: string;
};
