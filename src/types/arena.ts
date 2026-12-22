export const POKEMON_TYPES = [
  'Acier',
  'Combat',
  'Dragon',
  'Eau',
  'Électrik',
  'Fée',
  'Feu',
  'Glace',
  'Insecte',
  'Normal',
  'Plante',
  'Poison',
  'Psy',
  'Roche',
  'Sol',
  'Spectre',
  'Ténèbres',
  'Vol',
] as const;

export type PokemonType = (typeof POKEMON_TYPES)[number];

export type StrategyRestriction = 'Physique' | 'Spécial' | 'Statut';

export interface DuoDefinition {
  index: number;
  type: string;
  img?: string;
  sptImg?: string;
  alt: string;
  role?: string;
  exRole?: string;
}

export interface CandyDefinition {
  index: number;
  img?: string;
  sptImg?: string;
  alt: string;
}

export interface MemberRecord {
  id: string;
  pseudo: string;
  tickets: {
    remaining: number | null;
    lastUpdated: string;
  };
  availability: {
    days: string[]; // 7 entries: Jour 1..Jour 7
    notes: string;
  };
  specializations: {
    types: string[]; // 4 slots
    validation: 'Validé' | 'À compléter';
  };
  duos: Record<string, string>; // key = String(duo.index), value = '∅' | '1/5'..'10/5' | ''
  candies: Array<number | null>; // 12 slots
  talents: {
    types: Record<string, boolean>; // key = PokemonType
    completed: boolean;
    notes: string;
  };
  towers: Record<string, number | null>; // key = PokemonType
}

export interface TypeAssignment {
  support: string;
  attacker1: string;
  attacker2: string;
}

export interface StrategySlot {
  text: string;
  img?: string;
}

export interface StrategyEntry {
  id: string;
  type: string;
  restriction: StrategyRestriction;
  duos: StrategySlot[]; // 3 slots
  grids: StrategySlot[]; // 3 slots
  videoUrl: string;
  videoLabel: string;
  validated: boolean;
  instructions: string;
}

export interface MercatoCandidate {
  id: string;
  pseudo: string;
  accountLevel: string;
  types: string[];
  boxQuality: string;
  arenaExp: string;
  availability: string;
  implication: string;
  recommendation: string;
  status: string;
  notes: string;
}

export interface MercatoNeed {
  label: string;
  description: string;
}

export interface DepartureImpactRow {
  type: string;
  lost3_5: number;
  lost4_5: number;
  lost5_5: number;
  lost6_5_plus: number;
  totalLost: number;
  shareLost: string;
}

export interface ResourceLink {
  id: string;
  category: string;
  name: string;
  label: string;
  url: string;
  description: string;
  language: string;
}

export interface ArenaData {
  meta: {
    guildName: string;
    sourceFile: string;
    extractedAt: string;
  };
  pokemonTypes: string[];
  duosCatalog: DuoDefinition[];
  candyTypes: CandyDefinition[];
  members: MemberRecord[];
  assignments: Record<string, TypeAssignment>;
  strategies: StrategyEntry[];
  mercato: {
    candidates: MercatoCandidate[];
    needs: MercatoNeed[];
    departureImpact: {
      title: string;
      rows: DepartureImpactRow[];
      notes: string[];
    };
  };
  resources: ResourceLink[];
}
