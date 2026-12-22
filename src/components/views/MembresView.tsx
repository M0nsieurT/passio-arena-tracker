import React from 'react';
import { type MemberRecord } from '../../types/arena';
import { computeMemberProgress } from '../../utils/arenaStats';

interface MembresViewProps {
  members: MemberRecord[];
  totalDuosCount: number;
  onUpdateMember: (id: string, updater: (m: MemberRecord) => MemberRecord) => void;
}

const StatusPill: React.FC<{ ok: boolean }> = ({ ok }) => (
  <span className={`tone-badge ${ok ? 'tone-success' : 'tone-warning'}`}>
    {ok ? 'OK' : 'À compléter'}
  </span>
);

export const MembresView: React.FC<MembresViewProps> = ({
  members,
  totalDuosCount,
  onUpdateMember,
}) => {
  const progresses = members.map((m) =>
    computeMemberProgress(m, totalDuosCount)
  );
  const completeCount = progresses.filter((p) => p.status === 'Complet').length;
  const avgPct = Math.round(
    progresses.reduce((sum, p) => sum + p.percent, 0) /
      Math.max(1, progresses.length)
  );

  return (
    <div className="view-section">
      <div className="kpi-grid">
        <div className="kpi-card">
          <span className="kpi-label">Effectif total</span>
          <strong className="kpi-value">{members.length}</strong>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Dossiers complets</span>
          <strong className="kpi-value tone-text-success">
            {completeCount} / {members.length}
          </strong>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Avancement moyen</span>
          <strong className="kpi-value">{avgPct}%</strong>
        </div>
      </div>

      <div className="table-scroll-container">
        <table className="app-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Pseudo</th>
              <th>Spécialisations</th>
              <th>Disponibilités</th>
              <th>Duos importants</th>
              <th>Bonbons</th>
              <th>Tours de Passio</th>
              <th>Équipements talent</th>
              <th>État du dossier</th>
              <th>Avancement</th>
            </tr>
          </thead>
          <tbody>
            {members.map((m, idx) => {
              const p = progresses[idx];
              const isRecruit = p.status === 'À recruter';
              return (
                <tr key={m.id}>
                  <td className="muted-cell">{m.id}</td>
                  <td>
                    <input
                      type="text"
                      className="text-input-sm"
                      value={m.pseudo}
                      onChange={(e) =>
                        onUpdateMember(m.id, (prev) => ({
                          ...prev,
                          pseudo: e.target.value,
                        }))
                      }
                      aria-label={`Pseudo de ${m.id}`}
                    />
                  </td>
                  <td>{isRecruit ? '—' : <StatusPill ok={p.specOk} />}</td>
                  <td>{isRecruit ? '—' : <StatusPill ok={p.dispoOk} />}</td>
                  <td>{isRecruit ? '—' : <StatusPill ok={p.duosOk} />}</td>
                  <td>{isRecruit ? '—' : <StatusPill ok={p.candiesOk} />}</td>
                  <td>{isRecruit ? '—' : <StatusPill ok={p.towersOk} />}</td>
                  <td>{isRecruit ? '—' : <StatusPill ok={p.talentsOk} />}</td>
                  <td>
                    <span
                      className={`tone-badge ${
                        p.status === 'Complet'
                          ? 'tone-success'
                          : p.status === 'À recruter'
                            ? 'tone-danger'
                            : 'tone-warning'
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td>
                    <div className="progress-cell">
                      <div className="progress-bar">
                        <div
                          className="progress-fill"
                          style={{ width: `${p.percent}%` }}
                        />
                      </div>
                      <span className="progress-text">{p.percent}%</span>
                    </div>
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
