import React, { useMemo, useState } from 'react';
import syncPairsCatalog from '../../data/syncpairs-catalog.json';
import {
  POKEMON_TYPES,
  type StrategyEntry,
  type StrategyRestriction,
} from '../../types/arena';
import { getTypeBadgeColor } from '../../utils/cellStyles';

const SPT_BASE = 'https://pomasters.github.io/SyncPairsTracker/';
const SPT_BY_NAME = new Map(
  syncPairsCatalog.map((item) => [item.name.toLowerCase(), item])
);

interface StrategiesViewProps {
  strategies: StrategyEntry[];
  onUpdateStrategy: (id: string, next: StrategyEntry) => void;
}

const RESTRICTIONS: StrategyRestriction[] = ['Physique', 'Spécial', 'Statut'];

export const StrategiesView: React.FC<StrategiesViewProps> = ({
  strategies,
  onUpdateStrategy,
}) => {
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [restrictionFilter, setRestrictionFilter] = useState<string>('all');
  const [onlyValidated, setOnlyValidated] = useState<boolean>(false);

  const filtered = useMemo(() => {
    return strategies.filter((s) => {
      if (typeFilter !== 'all' && s.type !== typeFilter) return false;
      if (restrictionFilter !== 'all' && s.restriction !== restrictionFilter)
        return false;
      if (onlyValidated && !s.validated) return false;
      return true;
    });
  }, [strategies, typeFilter, restrictionFilter, onlyValidated]);

  const validatedCount = strategies.filter((s) => s.validated).length;

  const updateSlot = (
    entry: StrategyEntry,
    kind: 'duos' | 'grids',
    idx: number,
    text: string
  ) => {
    const match =
      kind === 'duos' ? SPT_BY_NAME.get(text.trim().toLowerCase()) : undefined;
    const nextArr = entry[kind].map((item, i) =>
      i === idx
        ? {
            ...item,
            text,
            ...(match?.img ? { img: `${SPT_BASE}${match.img}` } : {}),
          }
        : item
    );
    onUpdateStrategy(entry.id, { ...entry, [kind]: nextArr });
  };

  return (
    <div className="view-section">
      <div className="filter-bar">
        <select
          className="select-sm"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="all">Tous les types (18)</option>
          {POKEMON_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <select
          className="select-sm"
          value={restrictionFilter}
          onChange={(e) => setRestrictionFilter(e.target.value)}
        >
          <option value="all">Toutes restrictions</option>
          {RESTRICTIONS.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>

        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={onlyValidated}
            onChange={(e) => setOnlyValidated(e.target.checked)}
          />
          <span>Validées uniquement ({validatedCount}/{strategies.length})</span>
        </label>
      </div>

      <div className="strategy-grid">
        {filtered.map((entry) => (
          <article key={entry.id} className="strategy-card">
            <header className="strategy-card-header">
              <div className="inline-flex-gap">
                <span
                  className="type-badge"
                  style={{
                    backgroundColor:
                      getTypeBadgeColor(entry.type) ?? '#64748b',
                  }}
                >
                  {entry.type}
                </span>
                <span className="tone-badge tone-info">
                  {entry.restriction}
                </span>
              </div>

              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={entry.validated}
                  onChange={(e) =>
                    onUpdateStrategy(entry.id, {
                      ...entry,
                      validated: e.target.checked,
                    })
                  }
                />
                <span>{entry.validated ? 'Validée' : 'À valider'}</span>
              </label>
            </header>

            <div className="strategy-duos-row">
              {[0, 1, 2].map((idx) => {
                const duo = entry.duos[idx];
                const grid = entry.grids[idx];
                return (
                  <div key={idx} className="strategy-slot">
                    <div className="slot-label">Duo {idx + 1}</div>
                    {duo?.img && (
                      <img
                        src={
                          duo.img.startsWith('http')
                            ? duo.img
                            : `${import.meta.env.BASE_URL}${duo.img}`
                        }
                        alt={duo.text || `Duo ${idx + 1}`}
                        className="slot-img"
                        loading="lazy"
                      />
                    )}
                    <input
                      type="text"
                      list="spt-duos-list"
                      className="text-input-sm"
                      value={duo?.text ?? ''}
                      placeholder={`Duo ${idx + 1} (SyncPairsTracker)`}
                      onChange={(e) =>
                        updateSlot(entry, 'duos', idx, e.target.value)
                      }
                    />
                    <div className="slot-sub">
                      {grid?.img && (
                        <img
                          src={`${import.meta.env.BASE_URL}${grid.img}`}
                          alt="Plateau"
                          className="slot-img-sm"
                          loading="lazy"
                        />
                      )}
                      <input
                        type="text"
                        className="text-input-sm"
                        value={grid?.text ?? ''}
                        placeholder="Plateau Duo-Gemme"
                        onChange={(e) =>
                          updateSlot(entry, 'grids', idx, e.target.value)
                        }
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="strategy-meta-fields">
              <div className="field-row">
                <label className="field-label">Vidéo / lien :</label>
                <div className="inline-flex-gap flex-1">
                  <input
                    type="text"
                    className="text-input-wide"
                    value={entry.videoUrl || entry.videoLabel}
                    placeholder="URL ou titre vidéo..."
                    onChange={(e) =>
                      onUpdateStrategy(entry.id, {
                        ...entry,
                        videoUrl: e.target.value.startsWith('http')
                          ? e.target.value
                          : entry.videoUrl,
                        videoLabel: e.target.value,
                      })
                    }
                  />
                  {entry.videoUrl && (
                    <a
                      href={entry.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-xs link-btn"
                    >
                      Ouvrir ↗
                    </a>
                  )}
                </div>
              </div>

              <div className="field-row">
                <label className="field-label">Instructions setup :</label>
                <textarea
                  className="textarea-sm"
                  rows={2}
                  value={entry.instructions}
                  placeholder="Setup demandé, ordre des capacités, timing..."
                  onChange={(e) =>
                    onUpdateStrategy(entry.id, {
                      ...entry,
                      instructions: e.target.value,
                    })
                  }
                />
              </div>
            </div>
          </article>
        ))}
      </div>

      <datalist id="spt-duos-list">
        {syncPairsCatalog.map((pair) => (
          <option key={pair.id} value={pair.name} />
        ))}
      </datalist>
    </div>
  );
};
