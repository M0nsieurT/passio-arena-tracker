import React, { useMemo, useState } from 'react';
import syncPairsCatalog from '../../data/syncpairs-catalog.json';
import {
  type DuoDefinition,
  type MemberRecord,
  POKEMON_TYPES,
} from '../../types/arena';
import { getCellTone, getTypeBadgeColor } from '../../utils/cellStyles';

interface DuosViewProps {
  members: MemberRecord[];
  duosCatalog: DuoDefinition[];
  onUpdateMember: (id: string, updater: (m: MemberRecord) => MemberRecord) => void;
  onAddDuo: (duo: Omit<DuoDefinition, 'index'>) => void;
  onUpdateDuo: (
    index: number,
    patch: Partial<Omit<DuoDefinition, 'index'>>
  ) => void;
  onRemoveDuo: (index: number) => void;
}

const MOVE_LEVELS = [
  '',
  '∅',
  '1/5',
  '2/5',
  '3/5',
  '4/5',
  '5/5',
  '6/5',
  '7/5',
  '8/5',
  '9/5',
  '10/5',
];

const SPT_BASE = 'https://pomasters.github.io/SyncPairsTracker/';

const TYPE_EN_TO_FR: Record<string, string> = {
  Steel: 'Acier',
  Fighting: 'Combat',
  Dragon: 'Dragon',
  Water: 'Eau',
  Electric: 'Électrik',
  Fairy: 'Fée',
  Fire: 'Feu',
  Ice: 'Glace',
  Bug: 'Insecte',
  Normal: 'Normal',
  Grass: 'Plante',
  Poison: 'Poison',
  Psychic: 'Psy',
  Rock: 'Roche',
  Ground: 'Sol',
  Ghost: 'Spectre',
  Dark: 'Ténèbres',
  Flying: 'Vol',
};

const SPT_BY_NAME = new Map(
  syncPairsCatalog.map((item) => [item.name.toLowerCase(), item])
);

export const DuosView: React.FC<DuosViewProps> = ({
  members,
  duosCatalog,
  onUpdateMember,
  onAddDuo,
  onUpdateDuo,
  onRemoveDuo,
}) => {
  const [selectedType, setSelectedType] = useState<string>('Acier');
  const [searchMember, setSearchMember] = useState<string>('');
  const [manageMode, setManageMode] = useState<boolean>(false);

  // Add form state
  const [newDuoName, setNewDuoName] = useState<string>('');
  const [newDuoType, setNewDuoType] = useState<string>('Acier');

  // Edit modal/inline state
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editName, setEditName] = useState<string>('');
  const [editType, setEditType] = useState<string>('Acier');

  const visibleDuos = useMemo(() => {
    if (selectedType === 'all') return duosCatalog;
    return duosCatalog.filter((d) => d.type === selectedType);
  }, [duosCatalog, selectedType]);

  const visibleMembers = useMemo(() => {
    const q = searchMember.trim().toLowerCase();
    if (!q) return members;
    return members.filter((m) => m.pseudo.toLowerCase().includes(q));
  }, [members, searchMember]);

  const setDuoLevel = (memberId: string, duoIndex: number, val: string) => {
    onUpdateMember(memberId, (m) => ({
      ...m,
      duos: {
        ...m.duos,
        [String(duoIndex)]: val,
      },
    }));
  };

  const handleSelectType = (type: string) => {
    setSelectedType(type);
    if (type !== 'all') {
      setNewDuoType(type);
    }
  };

  const handleNewDuoNameChange = (value: string) => {
    setNewDuoName(value);
    const match = SPT_BY_NAME.get(value.trim().toLowerCase());
    if (match) {
      const frType = TYPE_EN_TO_FR[match.type];
      if (frType) setNewDuoType(frType);
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newDuoName.trim();
    if (!trimmed) return;

    const match = SPT_BY_NAME.get(trimmed.toLowerCase());
    onAddDuo({
      type: newDuoType,
      alt: match?.name ?? trimmed,
      ...(match?.img ? { sptImg: `${SPT_BASE}${match.img}` } : {}),
      ...(match?.role ? { role: match.role } : {}),
      ...(match?.exRole ? { exRole: match.exRole } : {}),
    });
    setNewDuoName('');
  };

  const startEdit = (duo: DuoDefinition) => {
    setEditingIndex(duo.index);
    setEditName(duo.alt);
    setEditType(duo.type);
  };

  const saveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingIndex === null) return;
    const trimmed = editName.trim();
    if (!trimmed) return;

    const match = SPT_BY_NAME.get(trimmed.toLowerCase());
    onUpdateDuo(editingIndex, {
      type: editType,
      alt: match?.name ?? trimmed,
      ...(match?.img
        ? {
            sptImg: `${SPT_BASE}${match.img}`,
            role: match.role || undefined,
            exRole: match.exRole || undefined,
          }
        : {}),
    });
    setEditingIndex(null);
  };

  return (
    <div className="view-section">
      <div className="filter-bar">
        <div className="type-pills-scroll">
          <button
            type="button"
            className={`type-pill-btn ${selectedType === 'all' ? 'is-active' : ''}`}
            onClick={() => handleSelectType('all')}
          >
            Tous ({duosCatalog.length})
          </button>
          {POKEMON_TYPES.map((t) => {
            const count = duosCatalog.filter((d) => d.type === t).length;
            const active = selectedType === t;
            return (
              <button
                key={t}
                type="button"
                className={`type-pill-btn ${active ? 'is-active' : ''}`}
                style={
                  active
                    ? {
                        backgroundColor: getTypeBadgeColor(t) ?? undefined,
                        borderColor: getTypeBadgeColor(t) ?? undefined,
                        color: '#fff',
                      }
                    : undefined
                }
                onClick={() => handleSelectType(t)}
              >
                {t} ({count})
              </button>
            );
          })}
        </div>

        <div className="inline-flex-gap wrap">
          <input
            type="search"
            className="search-input"
            value={searchMember}
            onChange={(e) => setSearchMember(e.target.value)}
            placeholder="Filtrer un joueur..."
          />
          <button
            type="button"
            className={`btn ${manageMode ? 'btn-active' : ''}`}
            onClick={() => {
              setManageMode((v) => !v);
              setEditingIndex(null);
            }}
            aria-pressed={manageMode}
          >
            ⚙️ Gérer les duos
          </button>
        </div>
      </div>

      {manageMode && (
        <div className="sub-panel">
          <form onSubmit={handleAddSubmit} className="inline-flex-gap wrap">
            <strong className="field-label">Ajouter un duo :</strong>
            <input
              type="text"
              list="spt-duos-catalog"
              className="text-input-wide"
              value={newDuoName}
              onChange={(e) => handleNewDuoNameChange(e.target.value)}
              placeholder="Rechercher un duo SyncPairsTracker (ex. Cynthia & Garchomp)..."
            />
            <select
              className="select-sm"
              value={newDuoType}
              onChange={(e) => setNewDuoType(e.target.value)}
              aria-label="Type du nouveau duo"
            >
              {POKEMON_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <button type="submit" className="btn">
              + Ajouter
            </button>
          </form>

          {editingIndex !== null && (
            <form onSubmit={saveEdit} className="inline-flex-gap wrap">
              <strong className="field-label">
                Modifier le duo #{editingIndex + 1} :
              </strong>
              <input
                type="text"
                list="spt-duos-catalog"
                className="text-input-wide"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="Nom du duo..."
              />
              <select
                className="select-sm"
                value={editType}
                onChange={(e) => setEditType(e.target.value)}
                aria-label="Type du duo modifié"
              >
                {POKEMON_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <button type="submit" className="btn">
                ✓ Enregistrer
              </button>
              <button
                type="button"
                className="btn btn-subtle"
                onClick={() => setEditingIndex(null)}
              >
                Annuler
              </button>
            </form>
          )}
        </div>
      )}

      <div className="table-scroll-container">
        <table className="app-table duos-table">
          <thead>
            <tr>
              <th className="sticky-col">Membres</th>
              {visibleDuos.map((duo) => (
                <th key={duo.index} className="duo-col-th">
                  <div className="duo-th-inner">
                    {selectedType === 'all' && (
                      <span
                        className="type-badge-xs"
                        style={{
                          backgroundColor:
                            getTypeBadgeColor(duo.type) ?? '#64748b',
                        }}
                      >
                        {duo.type}
                      </span>
                    )}
                    {duo.sptImg || duo.img ? (
                      <img
                        src={
                          duo.sptImg ??
                          `${import.meta.env.BASE_URL}${duo.img ?? ''}`
                        }
                        alt={duo.alt}
                        title={`${duo.type} — ${duo.alt}${duo.role ? ` (${duo.role})` : ''}`}
                        className="duo-icon"
                        loading="lazy"
                      />
                    ) : (
                      <span className="duo-fallback-label" title={duo.alt}>
                        {duo.alt}
                      </span>
                    )}
                    {manageMode && (
                      <div className="duo-manage-actions">
                        <button
                          type="button"
                          className="btn-icon-xs"
                          onClick={() => startEdit(duo)}
                          title={`Modifier ${duo.alt}`}
                          aria-label={`Modifier ${duo.alt}`}
                        >
                          ✏️
                        </button>
                        <button
                          type="button"
                          className="btn-icon-xs"
                          onClick={() => onRemoveDuo(duo.index)}
                          title={`Supprimer ${duo.alt}`}
                          aria-label={`Supprimer ${duo.alt}`}
                        >
                          🗑️
                        </button>
                      </div>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visibleMembers.map((m) => (
              <tr key={m.id}>
                <td className="sticky-col font-semibold">{m.pseudo}</td>
                {visibleDuos.map((duo) => {
                  const val = m.duos[String(duo.index)] ?? '';
                  const tone = getCellTone('Duos importants', val);
                  return (
                    <td key={duo.index} className="duo-cell">
                      <select
                        className={`duo-select ${tone ? `tone-${tone}` : ''}`}
                        value={val}
                        onChange={(e) =>
                          setDuoLevel(m.id, duo.index, e.target.value)
                        }
                        aria-label={`${m.pseudo} ${duo.alt}`}
                      >
                        {MOVE_LEVELS.map((lvl) => (
                          <option key={lvl} value={lvl}>
                            {lvl || '—'}
                          </option>
                        ))}
                      </select>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <datalist id="spt-duos-catalog">
        {syncPairsCatalog.map((pair) => (
          <option key={pair.id} value={pair.name} />
        ))}
      </datalist>
    </div>
  );
};
