import React from 'react';
import {
  type MemberRecord,
  POKEMON_TYPES,
  type TypeAssignment,
} from '../../types/arena';
import { getTypeBadgeColor } from '../../utils/cellStyles';

interface AffectationsViewProps {
  members: MemberRecord[];
  assignments: Record<string, TypeAssignment>;
  onUpdateAssignment: (typeName: string, next: TypeAssignment) => void;
}

export const AffectationsView: React.FC<AffectationsViewProps> = ({
  members,
  assignments,
  onUpdateAssignment,
}) => {
  const activePseudos = members
    .map((m) => m.pseudo.trim())
    .filter((p) => p && p !== '?');

  return (
    <div className="view-section">
      <div className="table-scroll-container">
        <table className="app-table">
          <thead>
            <tr>
              <th>Type</th>
              <th>Spécialistes déclarés</th>
              <th>Membre soutien</th>
              <th>Membre attaquant 1</th>
              <th>Membre attaquant 2</th>
            </tr>
          </thead>
          <tbody>
            {POKEMON_TYPES.map((typeName) => {
              const current = assignments[typeName] ?? {
                support: '',
                attacker1: '',
                attacker2: '',
              };
              const specialists = members
                .filter((m) => m.specializations.types.includes(typeName))
                .map((m) => m.pseudo);

              return (
                <tr key={typeName}>
                  <td>
                    <span
                      className="type-badge"
                      style={{
                        backgroundColor:
                          getTypeBadgeColor(typeName) ?? '#64748b',
                      }}
                    >
                      {typeName}
                    </span>
                  </td>
                  <td className="muted-cell">
                    {specialists.length > 0 ? specialists.join(', ') : '—'}
                  </td>
                  {(['support', 'attacker1', 'attacker2'] as const).map(
                    (roleKey) => (
                      <td key={roleKey}>
                        <select
                          className="select-sm"
                          value={current[roleKey]}
                          onChange={(e) =>
                            onUpdateAssignment(typeName, {
                              ...current,
                              [roleKey]: e.target.value,
                            })
                          }
                          aria-label={`${typeName} ${roleKey}`}
                        >
                          <option value="">— Non assigné —</option>
                          {activePseudos.map((pseudo) => {
                            const isSpec = specialists.includes(pseudo);
                            return (
                              <option key={pseudo} value={pseudo}>
                                {isSpec ? `★ ${pseudo}` : pseudo}
                              </option>
                            );
                          })}
                        </select>
                      </td>
                    )
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
