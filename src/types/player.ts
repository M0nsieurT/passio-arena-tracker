export type PlayerRole = 'player' | 'leader';

export interface GuildPlayer {
  id: string;
  name: string;
  role: PlayerRole;
  specialization?: string;
  assignment?: string;
  notes?: string;
}

export function createAnonymizedRoster(size = 20): GuildPlayer[] {
  const safeSize = Math.max(1, Math.min(100, Math.floor(size)));

  return Array.from({ length: safeSize }, (_, index) => {
    const num = String(index + 1).padStart(2, '0');
    return {
      id: `player-${num}`,
      name: `Joueur ${num}`,
      role: index === 0 ? 'leader' : 'player',
    };
  });
}

export const INITIAL_PLAYERS: GuildPlayer[] = createAnonymizedRoster(20);