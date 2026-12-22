const TYPE_COLORS: Record<string, string> = {
  acier: '#5a8ea1',
  combat: '#ce4069',
  dragon: '#096dc4',
  eau: '#4d90d5',
  électrik: '#f3d23b',
  electrik: '#f3d23b',
  fée: '#ec8fe6',
  fee: '#ec8fe6',
  feu: '#ff9c54',
  glace: '#74cec0',
  insecte: '#90c12c',
  normal: '#9099a1',
  plante: '#63bb5b',
  poison: '#ab6ac8',
  psy: '#f97176',
  roche: '#c7b78b',
  sol: '#d97746',
  spectre: '#5269ac',
  ténèbres: '#5a5366',
  tenebres: '#5a5366',
  vol: '#92aade',
};

export function getTypeBadgeColor(value: string): string | null {
  const normalized = value.trim().toLowerCase().replace(/^type\s+/, '');
  return TYPE_COLORS[normalized] ?? null;
}

export type SemanticTone =
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'purple'
  | 'gold'
  | 'muted';

export function getCellTone(
  sheetName: string,
  value: string
): SemanticTone | null {
  const v = value.trim();
  if (!v) return null;

  if (v === '∅') return 'muted';
  if (v === 'OK' || v === 'Validé' || v === 'Disponible' || v === 'TRUE') {
    return 'success';
  }
  if (v === 'À compléter' || v === 'Partiel' || v === 'En attente') {
    return 'warning';
  }
  if (v === 'FALSE' || v === 'Épuisés' || v === 'Indisponible') {
    return 'danger';
  }

  if (sheetName === 'Duos importants') {
    if (v === '10/5') return 'gold';
    if (/^[6-9]\/5$/.test(v)) return 'purple';
    if (v === '5/5') return 'success';
    if (v === '4/5' || v === '3/5') return 'info';
    if (v === '1/5' || v === '2/5') return 'warning';
  }

  return null;
}
