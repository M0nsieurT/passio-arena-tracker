import React from 'react';
import { type MemberRecord } from '../../types/arena';
import { getTicketBadge } from '../../utils/arenaStats';

interface TicketsViewProps {
  members: MemberRecord[];
  onUpdateMember: (id: string, updater: (m: MemberRecord) => MemberRecord) => void;
}

export const TicketsView: React.FC<TicketsViewProps> = ({
  members,
  onUpdateMember,
}) => {
  const activeMembers = members.filter(
    (m) => m.pseudo.trim() && m.pseudo.trim() !== '?'
  );

  const totalTickets = activeMembers.reduce(
    (sum, m) => sum + (m.tickets.remaining ?? 0),
    0
  );
  const priorityCount = activeMembers.filter(
    (m) => (m.tickets.remaining ?? -1) >= 10
  ).length;
  const emptyCount = activeMembers.filter(
    (m) => m.tickets.remaining === 0
  ).length;

  const setTickets = (id: string, nextValue: number | null) => {
    const nowStr = new Date().toLocaleString('fr-FR');
    const clamped =
      nextValue === null ? null : Math.max(0, Math.min(99, nextValue));
    onUpdateMember(id, (m) => ({
      ...m,
      tickets: {
        remaining: clamped,
        lastUpdated: nowStr,
      },
    }));
  };

  return (
    <div className="view-section">
      <div className="kpi-grid">
        <div className="kpi-card">
          <span className="kpi-label">Total tickets guilde</span>
          <strong className="kpi-value">{totalTickets}</strong>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Prioritaires (10+)</span>
          <strong className="kpi-value tone-text-success">{priorityCount}</strong>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Épuisés (0)</span>
          <strong className="kpi-value tone-text-danger">{emptyCount}</strong>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Joueurs actifs</span>
          <strong className="kpi-value">{activeMembers.length}</strong>
        </div>
      </div>

      <div className="legend-row">
        <span className="legend-title">Code couleur :</span>
        <span className="tone-badge tone-danger">0 : Épuisés</span>
        <span className="tone-badge tone-warning">1–3 : Faible</span>
        <span className="tone-badge tone-info">4–6 : À utiliser</span>
        <span className="tone-badge tone-purple">7–9 : Élevé</span>
        <span className="tone-badge tone-success">10+ : Prioritaire</span>
      </div>

      <div className="table-scroll-container">
        <table className="app-table">
          <thead>
            <tr>
              <th>Joueur</th>
              <th>Tickets restants</th>
              <th>Statut</th>
              <th>Actions rapides</th>
              <th>Dernière modification</th>
            </tr>
          </thead>
          <tbody>
            {members.map((m) => {
              const badge = getTicketBadge(m.tickets.remaining);
              const val = m.tickets.remaining;
              return (
                <tr key={m.id}>
                  <td className="font-semibold">{m.pseudo}</td>
                  <td>
                    <input
                      type="number"
                      min={0}
                      max={99}
                      className="num-input"
                      value={val ?? ''}
                      placeholder="—"
                      onChange={(e) => {
                        const raw = e.target.value;
                        setTickets(m.id, raw === '' ? null : Number(raw));
                      }}
                    />
                  </td>
                  <td>
                    <span className={`tone-badge tone-${badge.tone}`}>
                      {badge.label}
                    </span>
                  </td>
                  <td>
                    <div className="inline-actions">
                      <button
                        type="button"
                        className="btn-xs"
                        onClick={() => setTickets(m.id, (val ?? 0) - 1)}
                        disabled={val !== null && val <= 0}
                      >
                        -1
                      </button>
                      <button
                        type="button"
                        className="btn-xs"
                        onClick={() => setTickets(m.id, (val ?? 0) + 1)}
                      >
                        +1
                      </button>
                      <button
                        type="button"
                        className="btn-xs"
                        onClick={() => setTickets(m.id, 12)}
                      >
                        Reset 12
                      </button>
                    </div>
                  </td>
                  <td className="muted-cell">
                    {m.tickets.lastUpdated || '—'}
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
