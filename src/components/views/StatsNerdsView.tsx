import React, { useMemo } from 'react';
import { type ArenaData } from '../../types/arena';
import { computeNerdsStats } from '../../utils/arenaStats';
import { getTypeBadgeColor } from '../../utils/cellStyles';

interface StatsNerdsViewProps {
  data: ArenaData;
}

export const StatsNerdsView: React.FC<StatsNerdsViewProps> = ({ data }) => {
  const stats = useMemo(() => computeNerdsStats(data), [data]);

  return (
    <div className="view-section">
      <div className="kpi-grid">
        <div className="kpi-card">
          <span className="kpi-label">Duos possédés</span>
          <strong className="kpi-value">{stats.ownedCount}</strong>
          <span className="kpi-sub">
            sur {stats.totalSlots} ({stats.activeMembersCount} joueurs ×{' '}
            {stats.duosTrackedCount} duos)
          </span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Couverture de l’arène</span>
          <strong className="kpi-value">{stats.coveragePct.toFixed(1)}%</strong>
          <span className="kpi-sub">
            {stats.absentCount} absents · {stats.unfilledCount} vides
          </span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Doublons cumulés</span>
          <strong className="kpi-value">{stats.totalDupes}</strong>
          <span className="kpi-sub">
            Moyenne {stats.avgDupes.toFixed(2)} / duo
          </span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">5/5 et plus</span>
          <strong className="kpi-value tone-text-success">
            {stats.fivePlusCount}
          </strong>
          <span className="kpi-sub">
            dont {stats.sixPlusCount} transcendés 6/5+ · {stats.tenFiveCount} à
            10/5
          </span>
        </div>
      </div>

      <div className="stats-two-col">
        <section className="sub-panel">
          <h3 className="sub-panel-title">
            01 / Répartition des investissements
          </h3>
          <div className="dist-list">
            {stats.distribution.map((d) => (
              <div key={d.level} className="dist-row">
                <span className="dist-label">{d.label}</span>
                <div className="progress-bar flex-1">
                  <div
                    className="progress-fill"
                    style={{ width: `${Math.min(100, d.pct * 2.5)}%` }}
                  />
                </div>
                <span className="dist-count">
                  {d.count} ({d.pct.toFixed(1)}%)
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="sub-panel">
          <h3 className="sub-panel-title">Indicateurs complémentaires</h3>
          <table className="app-table">
            <tbody>
              <tr>
                <td>Duos 3/5 et plus</td>
                <td className="font-semibold">
                  {stats.threePlusCount} (
                  {stats.ownedCount > 0
                    ? ((stats.threePlusCount / stats.ownedCount) * 100).toFixed(
                        1
                      )
                    : '0.0'}
                  %)
                </td>
              </tr>
              <tr>
                <td>Part des duos à 5/5+</td>
                <td className="font-semibold">
                  {stats.ownedCount > 0
                    ? ((stats.fivePlusCount / stats.ownedCount) * 100).toFixed(
                        1
                      )
                    : '0.0'}
                  %
                </td>
              </tr>
              <tr>
                <td>Doublons manquants vers 5/5</td>
                <td className="font-semibold">{stats.missingTo5}</td>
              </tr>
              <tr>
                <td>Nombre de duos suivis</td>
                <td className="font-semibold">{stats.duosTrackedCount}</td>
              </tr>
              <tr>
                <td>Joueurs avec box renseignée</td>
                <td className="font-semibold">{stats.activeMembersCount}</td>
              </tr>
            </tbody>
          </table>
        </section>
      </div>

      <section className="sub-panel">
        <h3 className="sub-panel-title">
          02 / Classement des membres (par doublons cumulés)
        </h3>
        <div className="table-scroll-container">
          <table className="app-table">
            <thead>
              <tr>
                <th>Rang</th>
                <th>Pseudo</th>
                <th>Duos possédés</th>
                <th>Couverture</th>
                <th>3/5+</th>
                <th>5/5+</th>
                <th>6/5+</th>
                <th>10/5</th>
                <th>Total doublons</th>
                <th>Moyenne</th>
                <th>Reste vers 5/5</th>
              </tr>
            </thead>
            <tbody>
              {stats.memberLeaderboard.map((row, idx) => (
                <tr key={row.id}>
                  <td className="muted-cell">#{idx + 1}</td>
                  <td className="font-semibold">{row.pseudo}</td>
                  <td>{row.owned}</td>
                  <td>{row.coveragePct.toFixed(1)}%</td>
                  <td>{row.threePlus}</td>
                  <td>{row.fivePlus}</td>
                  <td>{row.sixPlus}</td>
                  <td>{row.tenFive}</td>
                  <td className="font-semibold">{row.totalDupes}</td>
                  <td>{row.avgDupes.toFixed(2)}</td>
                  <td>{row.missingTo5}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="sub-panel">
        <h3 className="sub-panel-title">
          03 / Puissance par type (couverture et profondeur du roster)
        </h3>
        <div className="table-scroll-container">
          <table className="app-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Duos suivis</th>
                <th>Possédés</th>
                <th>Couverture</th>
                <th>3/5+</th>
                <th>5/5+</th>
                <th>6/5+</th>
                <th>10/5</th>
                <th>Total doublons</th>
                <th>Moyenne</th>
                <th>Reste vers 5/5</th>
              </tr>
            </thead>
            <tbody>
              {stats.typePower.map((row) => (
                <tr key={row.type}>
                  <td>
                    <span
                      className="type-badge"
                      style={{
                        backgroundColor:
                          getTypeBadgeColor(row.type) ?? '#64748b',
                      }}
                    >
                      {row.type}
                    </span>
                  </td>
                  <td>{row.trackedDuos}</td>
                  <td>{row.owned}</td>
                  <td className="font-semibold">
                    {row.coveragePct.toFixed(1)}%
                  </td>
                  <td>{row.threePlus}</td>
                  <td>{row.fivePlus}</td>
                  <td>{row.sixPlus}</td>
                  <td>{row.tenFive}</td>
                  <td className="font-semibold">{row.totalDupes}</td>
                  <td>{row.avgDupes.toFixed(2)}</td>
                  <td>{row.missingTo5}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
