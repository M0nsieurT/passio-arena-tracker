import React, { useEffect, useState } from 'react';
import { PlayersTab } from './components/PlayersTab';
import { type GuildPlayer } from './types/player';
import {
  DEFAULT_GUILD_NAME,
  type GuildLocalState,
  loadGuildStateFromStorage,
  saveGuildStateToStorage,
} from './utils/guildStorage';

type TabId = 'players' | 'assignments' | 'strategies';

export const App: React.FC = () => {
  const initialState = loadGuildStateFromStorage(20, DEFAULT_GUILD_NAME);
  const [guildName, setGuildName] = useState<string>(initialState.guildName);
  const [players, setPlayers] = useState<GuildPlayer[]>(initialState.players);
  const [activeTab, setActiveTab] = useState<TabId>('players');

  useEffect(() => {
    saveGuildStateToStorage({ guildName, players });
  }, [guildName, players]);

  const handleImportState = (imported: Partial<GuildLocalState>) => {
    if (imported.guildName) {
      setGuildName(imported.guildName);
    }
    if (imported.players) {
      setPlayers(imported.players);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold">Passio Arena Tracker</h1>
          <p className="text-sm opacity-75">
            Mode local-first + export/import JSON (prêt pour toute guilde)
          </p>
        </div>

        <label className="flex items-center gap-2 text-sm">
          <span>Guilde :</span>
          <input
            type="text"
            value={guildName}
            onChange={(e) => setGuildName(e.target.value)}
            placeholder={DEFAULT_GUILD_NAME}
            className="rounded border px-2.5 py-1"
          />
        </label>
      </header>

      <nav className="flex flex-wrap gap-2" aria-label="Navigation principale">
        <button
          type="button"
          onClick={() => setActiveTab('players')}
          aria-current={activeTab === 'players' ? 'page' : undefined}
          className={`rounded border px-3 py-1.5 text-sm ${
            activeTab === 'players' ? 'font-semibold' : 'opacity-75'
          }`}
        >
          Gestion des joueurs ({players.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('assignments')}
          aria-current={activeTab === 'assignments' ? 'page' : undefined}
          className={`rounded border px-3 py-1.5 text-sm ${
            activeTab === 'assignments' ? 'font-semibold' : 'opacity-75'
          }`}
        >
          Affectations
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('strategies')}
          aria-current={activeTab === 'strategies' ? 'page' : undefined}
          className={`rounded border px-3 py-1.5 text-sm ${
            activeTab === 'strategies' ? 'font-semibold' : 'opacity-75'
          }`}
        >
          Stratégies
        </button>
      </nav>

      <main>
        {activeTab === 'players' && (
          <PlayersTab
            guildName={guildName}
            players={players}
            onChangePlayers={setPlayers}
            onImportState={handleImportState}
          />
        )}

        {activeTab === 'assignments' && (
          <section className="rounded border p-4 text-sm opacity-80">
            Onglet <strong>Affectations</strong> à brancher sur la liste des{' '}
            {players.length} joueurs.
          </section>
        )}

        {activeTab === 'strategies' && (
          <section className="rounded border p-4 text-sm opacity-80">
            Onglet <strong>Stratégies</strong> à venir.
          </section>
        )}
      </main>
    </div>
  );
};

export default App;