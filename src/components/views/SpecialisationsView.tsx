import React from 'react';
import { type MemberRecord, POKEMON_TYPES } from '../../types/arena';
import { getTypeBadgeColor } from '../../utils/cellStyles';

interface SpecialisationsViewProps {
  members: MemberRecord[];
  onUpdateMember: (id: string, updater: (m: MemberRecord) => MemberRecord) => void;
}

export const SpecialisationsView: React.FC<SpecialisationsViewProps> = ({
  members,
  onUpdateMember,
}) => {
  const typeCounts = POKEMON_TYPES.map((typeName) => ({
    typeName,
    count: members.filter((m) => m.specializations.types.includes(typeName))
      .length,
  }));

  const setSpecType = (id: string, slotIdx: number, val: string) => {
    onUpdateMember(id, (m) => {
      const next = [...m.specializations.types];
      next[slotIdx] = val;
      return {
        ...m,
        specializations: { ...m.specializations, types: next },
      };
    });
  };

  const toggleValidation = (id: string) => {
    onUpdateMember(id, (m) => ({
      ...m,
      specializations: {
        ...m.specializations,
        validation:
          m.specializations.validation === 'Validé' ? 'À compléter' : 'Validé',
      },
    }));
  };

  return (
    <div className="view-section">
      <div className="type-summary-strip">
        {typeCounts.map(({ typeName, count }) => (
          <div key={typeName} className="type-summary-chip">
            <span
              className="type-badge"
              style={{
                backgroundColor: getTypeBadgeColor(typeName) ?? '#64748b',
              }}
            >
              {typeName}
            </span>
            <span className="type-summary-count">{count}</span>
          </div>
        ))}
      </div>

      <div className="table-scroll-container">
        <table className="app-table">
          <thead>
            <tr>
              <th>Joueur</th>
              <th>Type 1</th>
              <th>Type 2</th>
              <th>Type 3</th>
              <th>Type 4</th>
              <th>Validation</th>
            </tr>
          </thead>
          <tbody>
            {members.map((m) => {
              const isValid = m.specializations.validation === 'Validé';
              return (
                <tr key={m.id}>
                  <td className="font-semibold">{m.pseudo}</td>
                  {[0, 1, 2, 3].map((slotIdx) => {
                    const current = m.specializations.types[slotIdx] ?? '';
                    const color = current ? getTypeBadgeColor(current) : null;
                    return (
                      <td key={slotIdx}>
                        <div className="inline-flex-gap">
                          {color && (
                            <span
                              className="type-dot"
                              style={{ backgroundColor: color }}
                            />
                          )}
                          <select
                            className="select-sm"
                            value={current}
                            onChange={(e) =>
                              setSpecType(m.id, slotIdx, e.target.value)
                            }
                            aria-label={`${m.pseudo} Type ${slotIdx + 1}`}
                          >
                            <option value="">—</option>
                            {POKEMON_TYPES.map((t) => (
                              <option key={t} value={t}>
                                {t}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                    );
                  })}
                  <td>
                    <button
                      type="button"
                      className={`tone-badge clickable-badge ${
                        isValid ? 'tone-success' : 'tone-warning'
                      }`}
                      onClick={() => toggleValidation(m.id)}
                    >
                      {m.specializations.validation}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
