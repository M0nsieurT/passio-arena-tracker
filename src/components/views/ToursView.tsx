import React from 'react';
import { type MemberRecord, POKEMON_TYPES } from '../../types/arena';
import { getTypeBadgeColor } from '../../utils/cellStyles';

interface ToursViewProps {
  members: MemberRecord[];
  onUpdateMember: (id: string, updater: (m: MemberRecord) => MemberRecord) => void;
}

export const ToursView: React.FC<ToursViewProps> = ({
  members,
  onUpdateMember,
}) => {
  const setFloor = (id: string, typeName: string, val: number | null) => {
    onUpdateMember(id, (m) => ({
      ...m,
      towers: {
        ...m.towers,
        [typeName]: val === null ? null : Math.max(0, val),
      },
    }));
  };

  const leaderboard = members
    .map((m) => {
      const total = POKEMON_TYPES.reduce(
        (sum, t) => sum + (m.towers[t] ?? 0),
        0
      );
      const filled = POKEMON_TYPES.filter(
        (t) => typeof m.towers[t] === 'number'
      ).length;
      return { id: m.id, pseudo: m.pseudo, total, filled };
    })
    .filter((x) => x.filled > 0)
    .sort((a, b) => b.total - a.total);

  return (
    <div className="view-section">
      <div className="info-note">
        Dernier étage validé pour chaque type (0 = aucun étage validé ; vide =
        non renseigné).
      </div>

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
              <th>Total étages</th>
            </tr>
          </thead>
          <tbody>
            {members.map((m) => {
              const total = POKEMON_TYPES.reduce(
                (sum, t) => sum + (m.towers[t] ?? 0),
                0
              );
              const anyFilled = POKEMON_TYPES.some(
                (t) => typeof m.towers[t] === 'number'
              );
              return (
                <tr key={m.id}>
                  <td className="sticky-col font-semibold">{m.pseudo}</td>
                  {POKEMON_TYPES.map((t) => {
                    const val = m.towers[t];
                    return (
                      <td key={t}>
                        <input
                          type="number"
                          min={0}
                          max={60}
                          className="num-input-xs"
                          value={val ?? ''}
                          placeholder="—"
                          onChange={(e) =>
                            setFloor(
                              m.id,
                              t,
                              e.target.value === ''
                                ? null
                                : Number(e.target.value)
                            )
                          }
                          aria-label={`${m.pseudo} Tour ${t}`}
                        />
                      </td>
                    );
                  })}
                  <td className="font-semibold">
                    {anyFilled ? total : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {leaderboard.length > 0 && (
        <div className="sub-panel">
          <h3 className="sub-panel-title">Classement Tours de Passio</h3>
          <div className="leaderboard-chips">
            {leaderboard.map((row, idx) => (
              <div key={row.id} className="leader-chip">
                <span className="leader-rank">#{idx + 1}</span>
                <span className="leader-name">{row.pseudo}</span>
                <span className="leader-score">{row.total} étages</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
