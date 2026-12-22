import React, { useState } from 'react';
import { type ArenaData, type MercatoCandidate } from '../../types/arena';
import { getTypeBadgeColor } from '../../utils/cellStyles';

interface MercatoViewProps {
  mercato: ArenaData['mercato'];
  onUpdateMercato: (next: ArenaData['mercato']) => void;
}

export const MercatoView: React.FC<MercatoViewProps> = ({
  mercato,
  onUpdateMercato,
}) => {
  const [newPseudo, setNewPseudo] = useState('');

  const addCandidate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newPseudo.trim();
    if (!trimmed) return;
    const candidate: MercatoCandidate = {
      id: `cand-${Date.now().toString(36)}`,
      pseudo: trimmed,
      accountLevel: '',
      types: ['', '', '', ''],
      boxQuality: '',
      arenaExp: '',
      availability: '',
      implication: '',
      recommendation: '',
      status: 'À évaluer',
      notes: '',
    };
    onUpdateMercato({
      ...mercato,
      candidates: [...mercato.candidates, candidate],
    });
    setNewPseudo('');
  };

  const updateCandidate = (
    id: string,
    patch: Partial<MercatoCandidate>
  ) => {
    onUpdateMercato({
      ...mercato,
      candidates: mercato.candidates.map((c) =>
        c.id === id ? { ...c, ...patch } : c
      ),
    });
  };

  const removeCandidate = (id: string) => {
    onUpdateMercato({
      ...mercato,
      candidates: mercato.candidates.filter((c) => c.id !== id),
    });
  };

  return (
    <div className="view-section">
      <section className="sub-panel">
        <h3 className="sub-panel-title">Besoins du mercato</h3>
        <div className="needs-grid">
          {mercato.needs.map((need, idx) => (
            <div key={idx} className="need-card">
              <div className="need-label">{need.label}</div>
              <p className="need-desc">{need.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="sub-panel">
        <div className="sub-panel-header">
          <h3 className="sub-panel-title">
            Candidats & Scouting ({mercato.candidates.length})
          </h3>
          <form onSubmit={addCandidate} className="inline-flex-gap">
            <input
              type="text"
              className="text-input-sm"
              value={newPseudo}
              onChange={(e) => setNewPseudo(e.target.value)}
              placeholder="Pseudo du candidat..."
            />
            <button type="submit" className="btn-xs">
              + Ajouter
            </button>
          </form>
        </div>

        <div className="table-scroll-container">
          <table className="app-table">
            <thead>
              <tr>
                <th>Pseudo</th>
                <th>Niveau</th>
                <th>Types</th>
                <th>Box</th>
                <th>Expérience</th>
                <th>Dispo</th>
                <th>Implication</th>
                <th>Statut</th>
                <th>Notes</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {mercato.candidates.length === 0 ? (
                <tr>
                  <td colSpan={10} className="empty-state">
                    Aucun candidat enregistré pour le moment.
                  </td>
                </tr>
              ) : (
                mercato.candidates.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <input
                        type="text"
                        className="text-input-sm"
                        value={c.pseudo}
                        onChange={(e) =>
                          updateCandidate(c.id, { pseudo: e.target.value })
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        className="text-input-xs"
                        value={c.accountLevel}
                        onChange={(e) =>
                          updateCandidate(c.id, {
                            accountLevel: e.target.value,
                          })
                        }
                      />
                    </td>
                    <td>{c.types.filter(Boolean).join(', ') || '—'}</td>
                    <td>
                      <input
                        type="text"
                        className="text-input-xs"
                        value={c.boxQuality}
                        onChange={(e) =>
                          updateCandidate(c.id, { boxQuality: e.target.value })
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        className="text-input-xs"
                        value={c.arenaExp}
                        onChange={(e) =>
                          updateCandidate(c.id, { arenaExp: e.target.value })
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        className="text-input-xs"
                        value={c.availability}
                        onChange={(e) =>
                          updateCandidate(c.id, {
                            availability: e.target.value,
                          })
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        className="text-input-xs"
                        value={c.implication}
                        onChange={(e) =>
                          updateCandidate(c.id, { implication: e.target.value })
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        className="text-input-xs"
                        value={c.status}
                        onChange={(e) =>
                          updateCandidate(c.id, { status: e.target.value })
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        className="text-input-sm"
                        value={c.notes}
                        onChange={(e) =>
                          updateCandidate(c.id, { notes: e.target.value })
                        }
                      />
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn-xs"
                        onClick={() => removeCandidate(c.id)}
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="sub-panel">
        <h3 className="sub-panel-title">
          Impact des départs — {mercato.departureImpact.title}
        </h3>
        <div className="table-scroll-container">
          <table className="app-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>3/5 perdus</th>
                <th>4/5 perdus</th>
                <th>5/5 perdus</th>
                <th>6/5+ perdus</th>
                <th>Total 3/5+ perdus</th>
                <th>Part perdue</th>
              </tr>
            </thead>
            <tbody>
              {mercato.departureImpact.rows.map((row) => (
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
                  <td>{row.lost3_5}</td>
                  <td>{row.lost4_5}</td>
                  <td>{row.lost5_5}</td>
                  <td>{row.lost6_5_plus}</td>
                  <td className="font-semibold">{row.totalLost}</td>
                  <td>{row.shareLost}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {mercato.departureImpact.notes.length > 0 && (
          <div className="notes-list">
            {mercato.departureImpact.notes.map((n, i) => (
              <p key={i} className="info-note">
                {n}
              </p>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
