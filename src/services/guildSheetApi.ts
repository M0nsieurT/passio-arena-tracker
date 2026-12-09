export const GUILD_SPREADSHEET_ID =
  '1nLExStLT7r0ad0Eg-aWe3yM1xPCiplUbFQX1BR0tlO8';

export const GUILD_SHEETS = [
  'ticket',
  'Spécialisation',
  'affectation',
  'Duos important',
  'Bibliothèque des stratégies',
  'Bonbons',
  'Disponibilités',
  'Tours de Passio',
  'Stats pour les nerds',
  'Mercato & Scouting',
  'Annexe',
] as const;

export type GuildSheetName = (typeof GUILD_SHEETS)[number];

export type SheetRow = Record<string, string | number | boolean | null>;

export interface SheetReadResponse {
  ok: boolean;
  action?: string;
  sheet?: GuildSheetName;
  updatedAt?: string;
  headers?: string[];
  rows?: SheetRow[];
  error?: string;
}

export interface SheetWritePayload {
  action: 'upsertRows' | 'appendRow' | 'replaceSheet';
  sheet: GuildSheetName;
  keyColumn?: string;
  rows: SheetRow[];
  token?: string;
}

export interface SheetWriteResponse {
  ok: boolean;
  sheet?: GuildSheetName;
  updatedCount?: number;
  updatedAt?: string;
  error?: string;
}

const CACHE_TTL_MS = 60_000;

export class GuildSheetClient {
  private readonly baseUrl: string;
  private readonly token?: string;

  constructor(baseUrl: string, token?: string) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.token = token;
  }

  private getCacheKey(sheet: GuildSheetName): string {
    return `passio_sheet_cache:${GUILD_SPREADSHEET_ID}:${sheet}`;
  }

  getCachedSheet(sheet: GuildSheetName): SheetReadResponse | null {
    try {
      const raw = localStorage.getItem(this.getCacheKey(sheet));
      if (!raw) return null;
      const parsed = JSON.parse(raw) as {
        savedAt: number;
        data: SheetReadResponse;
      };
      if (Date.now() - parsed.savedAt > CACHE_TTL_MS) return null;
      return parsed.data;
    } catch {
      return null;
    }
  }

  setCachedSheet(sheet: GuildSheetName, data: SheetReadResponse): void {
    try {
      localStorage.setItem(
        this.getCacheKey(sheet),
        JSON.stringify({ savedAt: Date.now(), data })
      );
    } catch {
      // Ignore storage quota errors
    }
  }

  async getSheet(
    sheet: GuildSheetName,
    options: { forceRefresh?: boolean } = {}
  ): Promise<SheetReadResponse> {
    if (!this.baseUrl) {
      return { ok: false, error: 'URL Apps Script non configurée.' };
    }

    if (!options.forceRefresh) {
      const cached = this.getCachedSheet(sheet);
      if (cached) return cached;
    }

    const url = new URL(this.baseUrl);
    url.searchParams.set('action', 'sheet');
    url.searchParams.set('sheet', sheet);

    const res = await fetch(url.toString(), {
      method: 'GET',
      redirect: 'follow',
    });

    if (!res.ok) {
      return { ok: false, error: `HTTP ${res.status} lors de la lecture.` };
    }

    const data = (await res.json()) as SheetReadResponse;
    if (data.ok) {
      this.setCachedSheet(sheet, data);
    }
    return data;
  }

  async writeSheet(
    payload: Omit<SheetWritePayload, 'token'>
  ): Promise<SheetWriteResponse> {
    if (!this.baseUrl) {
      return { ok: false, error: 'URL Apps Script non configurée.' };
    }

    const body: SheetWritePayload = {
      ...payload,
      ...(this.token ? { token: this.token } : {}),
    };

    const res = await fetch(this.baseUrl, {
      method: 'POST',
      redirect: 'follow',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      return { ok: false, error: `HTTP ${res.status} lors de l'écriture.` };
    }

    const data = (await res.json()) as SheetWriteResponse;
    if (data.ok) {
      localStorage.removeItem(this.getCacheKey(payload.sheet));
    }
    return data;
  }
}