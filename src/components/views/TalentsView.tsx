import React from 'react';
import { type MemberRecord, POKEMON_TYPES } from '../../types/arena';
import { getTypeBadgeColor } from '../../utils/cellStyles';

interface TalentsViewProps {
  members: MemberRecord[];
  onUpdateMember: (id: string, updater: (m: MemberRecord) => MemberRecord) => void;
}

export const TalentsView: React.FC<TalentsViewProps> = ({
  members,
  onUpdateMember,
}) => {
  const toggleType = (id: string, typeName: string) => {
    onUpdateMember(id, (m) => ({
      ...m,
      talents: {
        ...m.talents,
        types: {
          ...m.talents.types,
          [typeName]: !m.talents.types[typeName],
        },
      },
    }));
  };

  return (
    <div className="view-section">
      <div className="table-scroll-container">
        <table className="app-table">
          <thead>
            <tr>
              <th className="sticky-col">Joueur</th>
              {POKEMON_TYPES.map((t) => (
                <th key={t} className="type-th">
                  <span
                    className="type-badge-xs"
                    style={{
                      backgroundColor: getTypeBadgeColor(t) ?? '#64748b',
                    }}
                  >
                    {t}
                  </span>
                </th>
              ))}
              <th>Équipés /18</th>
              <th>Terminé</th>
              <th>Remarques</th>
            </tr>
          </thead>
          <tbody>
            {members.map((m) => {
              const count = POKEMON_TYPES.filter(
                (t) => m.talents.types[t]
              ).length;
              return (
                <tr key={m.id}>
                  <td className="sticky-col font-semibold">{m.pseudo}</td>
                  {POKEMON_TYPES.map((t) => (
                    <td key={t} className="center-cell">
                      <input
                        type="checkbox"
                        checked={Boolean(m.talents.types[t])}
                        onChange={() => toggleType(m.id, t)}
                        aria-label={`${m.pseudo} équipement ${t}`}
                      />
                    </td>
                  ))}
                  <td className="font-semibold center-cell">{count}/18</td>
                  <td className="center-cell">
                    <input
                      type="checkbox"
                      checked={m.talents.completed}
                      onChange={(e) =>
                        onUpdateMember(m.id, (prev) => ({
                          ...prev,
                          talents: {
                            ...prev.talents,
                            completed: e.target.checked,
                          },
                        }))
                      }
                      aria-label={`${m.pseudo} déclaration terminée`}
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      className="text-input-sm"
                      value={m.talents.notes}
                      placeholder="—"
                      onChange={(e) =>
                        onUpdateMember(m.id, (prev) => ({
                          ...prev,
                          talents: { ...prev.talents, notes: e.target.value },
                        }))
                      }
                    />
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
