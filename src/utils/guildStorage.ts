import { type GuildPlayer, createAnonymizedRoster } from '../types/player';

export const GUILD_STORAGE_KEY = 'passio_arena_tracker:guild_state:v1';
export const DEFAULT_GUILD_NAME = 'Ma Guilde';

export interface GuildLocalState {
  guildName: string;
  players: GuildPlayer[];
}

export interface GuildExportPayload extends GuildLocalState {
  schemaVersion: 1;
  exportedAt: string;
}

export function normalizePlayerList(
  rawList: unknown,
  fallbackSize = 20
): GuildPlayer[] {
  if (!Array.isArray(rawList) || rawList.length === 0) {
    return createAnonymizedRoster(fallbackSize);
  }

  return rawList.map((item, idx) => {
    const p = (item && typeof item === 'object' ? item : {}) as Partial<GuildPlayer>;
    const fallbackNum = String(idx + 1).padStart(2, '0');
    const name =
      typeof p.name === 'string' && p.name.trim()
        ? p.name.trim()
        : `Joueur ${fallbackNum}`;
    const id =
      typeof p.id === 'string' && p.id.trim()
        ? p.id.trim()
        : name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || `player-${fallbackNum}`;

    return {
      id,
      name,
      role: p.role === 'leader' ? 'leader' : 'player',
      specialization:
        typeof p.specialization === 'string' && p.specialization.trim()
          ? p.specialization.trim()
          : undefined,
      assignment:
        typeof p.assignment === 'string' && p.assignment.trim()
          ? p.assignment.trim()
          : undefined,
      notes:
        typeof p.notes === 'string' && p.notes.trim()
          ? p.notes.trim()
          : undefined,
    };
  });
}

export function loadGuildStateFromStorage(
  fallbackSize = 20,
  defaultGuildName = DEFAULT_GUILD_NAME
): GuildLocalState {
  try {
    const raw = localStorage.getItem(GUILD_STORAGE_KEY);
    if (!raw) {
      return {
        guildName: defaultGuildName,
        players: createAnonymizedRoster(fallbackSize),
      };
    }

    const parsed = JSON.parse(raw) as Partial<GuildExportPayload>;
    const guildName =
      typeof parsed.guildName === 'string' && parsed.guildName.trim()
        ? parsed.guildName.trim()
        : defaultGuildName;

    return {
      guildName,
      players: normalizePlayerList(parsed.players, fallbackSize),
    };
  } catch {
    return {
      guildName: defaultGuildName,
      players: createAnonymizedRoster(fallbackSize),
    };
  }
}

export function saveGuildStateToStorage(state: GuildLocalState): void {
  const payload: GuildExportPayload = {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    guildName: state.guildName.trim() || DEFAULT_GUILD_NAME,
    players: state.players,
  };
  localStorage.setItem(GUILD_STORAGE_KEY, JSON.stringify(payload, null, 2));
}

export function downloadGuildJson(state: GuildLocalState): void {
  const cleanGuildName = state.guildName.trim() || DEFAULT_GUILD_NAME;
  const payload: GuildExportPayload = {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    guildName: cleanGuildName,
    players: state.players,
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const slug =
    cleanGuildName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'guilde';

  const link = document.createElement('a');
  link.href = url;
  link.download = `${slug}-guilde.json`;
  link.click();

  URL.revokeObjectURL(url);
}

export async function parseGuildJsonFile(
  file: File
): Promise<Partial<GuildLocalState>> {
  const text = await file.text();
  const parsed = JSON.parse(text) as
    | Partial<GuildExportPayload>
    | GuildPlayer[];

  if (Array.isArray(parsed)) {
    if (parsed.length === 0) {
      throw new Error('Le fichier JSON ne contient aucun joueur.');
    }
    return { players: normalizePlayerList(parsed) };
  }

  if (!Array.isArray(parsed.players) || parsed.players.length === 0) {
    throw new Error(
      'Le fichier JSON ne contient aucune liste de joueurs valide.'
    );
  }

  return {
    ...(typeof parsed.guildName === 'string' && parsed.guildName.trim()
      ? { guildName: parsed.guildName.trim() }
      : {}),
    players: normalizePlayerList(parsed.players),
  };
}