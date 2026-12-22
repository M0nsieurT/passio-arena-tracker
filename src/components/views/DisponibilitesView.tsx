import React from 'react';
import { type MemberRecord } from '../../types/arena';

interface DisponibilitesViewProps {
  members: MemberRecord[];
  onUpdateMember: (id: string, updater: (m: MemberRecord) => MemberRecord) => void;
}

const DISPO_OPTIONS = ['', 'Disponible', 'Partiel', 'Indisponible'];

function getDispoTone(val: string): string {
  if (val === 'Disponible') return 'tone-success';
  if (val === 'Partiel') return 'tone-warning';
  if (val === 'Indisponible') return 'tone-danger';
  return '';
}

export const DisponibilitesView: React.FC<DisponibilitesViewProps> = ({
  members,
  onUpdateMember,
}) => {
  const dayCounts = Array.from({ length: 7 }, (_, dayIdx) => ({
    day: `Jour ${dayIdx + 1}`,
    available: members.filter((m) => m.availability.days[dayIdx] === 'Disponible')
      .length,
    partial: members.filter((m) => m.availability.days[dayIdx] === 'Partiel')
      .length,
  }));

  const setDay = (id: string, dayIdx: number, val: string) => {
    onUpdateMember(id, (m) => {
      const nextDays = [...m.availability.days];
      nextDays[dayIdx] = val;
      return {
        ...m,
        availability: { ...m.availability, days: nextDays },
      };
    });
  };

  return (
    <div className="view-section">
      <div className="kpi-grid">
        {dayCounts.map((d) => (
          <div key={d.day} className="kpi-card">
            <span className="kpi-label">{d.day}</span>
            <strong className="kpi-value">
              {d.available} <span className="kpi-sub">dispo</span>
              {d.partial > 0 && (
                <span className="kpi-sub"> · {d.partial} partiel</span>
              )}
            </strong>
          </div>
        ))}
      </div>

      <div className="table-scroll-container">
        <table className="app-table">
          <thead>
            <tr>
              <th className="sticky-col">Joueur</th>
              {Array.from({ length: 7 }, (_, i) => (
                <th key={i}>Jour {i + 1}</th>
              ))}
              <th>Créneaux / remarques</th>
            </tr>
          </thead>
          <tbody>
            {members.map((m) => (
              <tr key={m.id}>
                <td className="sticky-col font-semibold">{m.pseudo}</td>
                {Array.from({ length: 7 }, (_, dayIdx) => {
                  const val = m.availability.days[dayIdx] ?? '';
                  return (
                    <td key={dayIdx}>
                      <select
                        className={`select-sm ${getDispoTone(val)}`}
                        value={val}
                        onChange={(e) => setDay(m.id, dayIdx, e.target.value)}
                        aria-label={`${m.pseudo} Jour ${dayIdx + 1}`}
                      >
                        {DISPO_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt || '—'}
                          </option>
                        ))}
                      </select>
                    </td>
                  );
                })}
                <td>
                  <input
                    type="text"
                    className="text-input-wide"
                    value={m.availability.notes}
                    placeholder="—"
                    onChange={(e) =>
                      onUpdateMember(m.id, (prev) => ({
                        ...prev,
                        availability: {
                          ...prev.availability,
                          notes: e.target.value,
                        },
                      }))
                    }
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
