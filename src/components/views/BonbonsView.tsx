import React from 'react';
import { type CandyDefinition, type MemberRecord } from '../../types/arena';

interface BonbonsViewProps {
  members: MemberRecord[];
  candyTypes: CandyDefinition[];
  onUpdateMember: (id: string, updater: (m: MemberRecord) => MemberRecord) => void;
}

export const BonbonsView: React.FC<BonbonsViewProps> = ({
  members,
  candyTypes,
  onUpdateMember,
}) => {
  const setCandy = (memberId: string, idx: number, val: number | null) => {
    onUpdateMember(memberId, (m) => {
      const next = [...m.candies];
      while (next.length < 12) next.push(null);
      next[idx] = val === null ? null : Math.max(0, val);
      return { ...m, candies: next };
    });
  };

  return (
    <div className="view-section">
      <div className="table-scroll-container">
        <table className="app-table">
          <thead>
            <tr>
              <th className="sticky-col">Joueur</th>
              {candyTypes.map((candy) => (
                <th key={candy.index} className="candy-th">
                  {candy.sptImg || candy.img ? (
                    <img
                      src={
                        candy.sptImg ??
                        `${import.meta.env.BASE_URL}${candy.img ?? ''}`
                      }
                      alt={candy.alt}
                      title={candy.alt}
                      className="candy-icon"
                    />
                  ) : (
                    <span>Bonbon {candy.index + 1}</span>
                  )}
                </th>
              ))}
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {members.map((m) => {
              const total = m.candies.reduce<number>(
                (sum, v) => sum + (typeof v === 'number' ? v : 0),
                0
              );
              return (
                <tr key={m.id}>
                  <td className="sticky-col font-semibold">{m.pseudo}</td>
                  {candyTypes.map((candy) => {
                    const val = m.candies[candy.index];
                    return (
                      <td key={candy.index}>
                        <input
                          type="number"
                          min={0}
                          max={999}
                          className="num-input-xs"
                          value={val ?? ''}
                          placeholder="—"
                          onChange={(e) =>
                            setCandy(
                              m.id,
                              candy.index,
                              e.target.value === ''
                                ? null
                                : Number(e.target.value)
                            )
                          }
                          aria-label={`${m.pseudo} bonbon ${candy.index + 1}`}
                        />
                      </td>
                    );
                  })}
                  <td className="font-semibold">{total}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
