import React, { useMemo, useRef, useState } from 'react';
import {
  type GuildPlayer,
  type PlayerRole,
  createAnonymizedRoster,
} from '../types/player';
import {
  type GuildLocalState,
  downloadGuildJson,
  parseGuildJsonFile,
} from '../utils/guildStorage';

interface PlayersTabProps {
  guildName: string;
  players: GuildPlayer[];
  onChangePlayers: (players: GuildPlayer[]) => void;
  onImportState: (imported: Partial<GuildLocalState>) => void;
}

export const PlayersTab: React.FC<PlayersTabProps> = ({
  guildName,
  players,
  onChangePlayers,
  onImportState,
}) => {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | PlayerRole>('all');
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<PlayerRole>('player');
  const [feedback, setFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filteredPlayers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return players.filter((player) => {
      const matchesRole = roleFilter === 'all' || player.role === roleFilter;
      const matchesQuery =
        !query ||
        player.name.toLowerCase().includes(query) ||
        (player.specialization?.toLowerCase().includes(query) ?? false) ||
        (player.assignment?.toLowerCase().includes(query) ?? false);
      return matchesRole && matchesQuery;
    });
  }, [players, search, roleFilter]);

  const leaderCount = useMemo(
    () => players.filter((p) => p.role === 'leader').length,
    [players]
  );

  const handleAddPlayer = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;

    const baseSlug =
      trimmed.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'joueur';
    const uniqueId = players.some((p) => p.id === baseSlug)
      ? `${baseSlug}-${Date.now().toString(36)}`
      : baseSlug;

    onChangePlayers([
      ...players,
      {
        id: uniqueId,
        name: trimmed,
        role: newRole,
      },
    ]);
    setNewName('');
    setNewRole('player');
    setFeedback(`Ajouté : ${trimmed}`);
  };

  const handleUpdatePlayer = (
    id: string,
    patch: Partial<Omit<GuildPlayer, 'id'>>
  ) => {
    onChangePlayers(
      players.map((player) =>
        player.id === id ? { ...player, ...patch } : player
      )
    );
  };

  const handleRemovePlayer = (id: string) => {
    onChangePlayers(players.filter((player) => player.id !== id));
  };

  const handleAnonymizeReset = () => {
    const targetSize = players.length > 0 ? players.length : 20;
    onChangePlayers(createAnonymizedRoster(targetSize));
    setFeedback(`Roster réinitialisé en mode anonymisé (${targetSize} places).`);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const imported = await parseGuildJsonFile(file);
      onImportState(imported);
      setFeedback(
        `Import réussi : ${imported.players?.length ?? 0} joueur(s) chargé(s).`
      );
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : 'Erreur lors de l’import JSON.'
      );
    } finally {
      e.target.value = '';
    }
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold">Gestion des joueurs</h2>
          <p className="text-sm opacity-80">
            Effectif : <strong>{players.length}</strong> membre(s) dont{' '}
            <strong>{leaderCount}</strong> leader — sauvegarde locale
            automatique.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => downloadGuildJson({ guildName, players })}
            className="rounded border px-3 py-1.5 text-sm"
          >
            Exporter JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="rounded border px-3 py-1.5 text-sm"
          >
            Importer JSON
          </button>
          <button
            type="button"
            onClick={handleAnonymizeReset}
            className="rounded border px-3 py-1.5 text-sm"
          >
            Anonymiser (reset)
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>
      </div>

      {feedback && (
        <div className="rounded border px-3 py-2 text-sm" role="status">
          {feedback}
        </div>
      )}

      <form onSubmit={handleAddPlayer} className="flex flex-wrap gap-2">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Nouveau joueur (ex. Joueur 21)"
          className="rounded border px-3 py-1.5 text-sm"
        />
        <select
          value={newRole}
          onChange={(e) => setNewRole(e.target.value as PlayerRole)}
          className="rounded border px-3 py-1.5 text-sm"
        >
          <option value="player">player</option>
          <option value="leader">leader</option>
        </select>
        <button type="submit" className="rounded border px-3 py-1.5 text-sm">
          Ajouter
        </button>
      </form>

      <div className="flex flex-wrap gap-2">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher un joueur, type, affectation..."
          className="rounded border px-3 py-1.5 text-sm"
        />
        <select
          value={roleFilter}
          onChange={(e) =>
            setRoleFilter(e.target.value as 'all' | PlayerRole)
          }
          className="rounded border px-3 py-1.5 text-sm"
        >
          <option value="all">Tous les rôles</option>
          <option value="leader">leader</option>
          <option value="player">player</option>
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b">
              <th className="py-2 pr-3">Nom</th>
              <th className="py-2 pr-3">Rôle</th>
              <th className="py-2 pr-3">Spécialisation</th>
              <th className="py-2 pr-3">Affectation</th>
              <th className="py-2 pr-3">Notes</th>
              <th className="py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredPlayers.map((player) => (
              <tr key={player.id} className="border-b">
                <td className="py-1.5 pr-3">
                  <input
                    type="text"
                    value={player.name}
                    onChange={(e) =>
                      handleUpdatePlayer(player.id, { name: e.target.value })
                    }
                    aria-label={`Nom de ${player.name}`}
                    className="w-full rounded border px-2 py-1"
                  />
                </td>
                <td className="py-1.5 pr-3">
                  <select
                    value={player.role}
                    onChange={(e) =>
                      handleUpdatePlayer(player.id, {
                        role: e.target.value as PlayerRole,
                      })
                    }
                    aria-label={`Rôle de ${player.name}`}
                    className="rounded border px-2 py-1"
                  >
                    <option value="player">player</option>
                    <option value="leader">leader</option>
                  </select>
                </td>
                <td className="py-1.5 pr-3">
                  <input
                    type="text"
                    value={player.specialization ?? ''}
                    onChange={(e) =>
                      handleUpdatePlayer(player.id, {
                        specialization: e.target.value || undefined,
                      })
                    }
                    placeholder="—"
                    className="w-full rounded border px-2 py-1"
                  />
                </td>
                <td className="py-1.5 pr-3">
                  <input
                    type="text"
                    value={player.assignment ?? ''}
                    onChange={(e) =>
                      handleUpdatePlayer(player.id, {
                        assignment: e.target.value || undefined,
                      })
                    }
                    placeholder="—"
                    className="w-full rounded border px-2 py-1"
                  />
                </td>
                <td className="py-1.5 pr-3">
                  <input
                    type="text"
                    value={player.notes ?? ''}
                    onChange={(e) =>
                      handleUpdatePlayer(player.id, {
                        notes: e.target.value || undefined,
                      })
                    }
                    placeholder="—"
                    className="w-full rounded border px-2 py-1"
                  />
                </td>
                <td className="py-1.5">
                  <button
                    type="button"
                    onClick={() => handleRemovePlayer(player.id)}
                    className="rounded border px-2 py-1 text-xs"
                  >
                    Retirer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};