import React, { useEffect, useRef, useState } from 'react';
import './App.css';
import { AffectationsView } from './components/views/AffectationsView';
import { AnnexeView } from './components/views/AnnexeView';
import { BonbonsView } from './components/views/BonbonsView';
import { DisponibilitesView } from './components/views/DisponibilitesView';
import { DuosView } from './components/views/DuosView';
import { MembresView } from './components/views/MembresView';
import { MercatoView } from './components/views/MercatoView';
import { SpecialisationsView } from './components/views/SpecialisationsView';
import { StatsNerdsView } from './components/views/StatsNerdsView';
import { StrategiesView } from './components/views/StrategiesView';
import { TalentsView } from './components/views/TalentsView';
import { TicketsView } from './components/views/TicketsView';
import { ToursView } from './components/views/ToursView';
import {
  type ArenaData,
  type DuoDefinition,
  type MemberRecord,
  type ResourceLink,
  type StrategyEntry,
  type TypeAssignment,
} from './types/arena';
import {
  downloadArenaJson,
  loadArenaData,
  parseArenaJsonFile,
  resetArenaData,
  saveArenaData,
} from './utils/arenaStorage';

type TabId =
  | 'tickets'
  | 'membres'
  | 'disponibilites'
  | 'specialisations'
  | 'affectations'
  | 'strategies'
  | 'duos'
  | 'bonbons'
  | 'talents'
  | 'tours'
  | 'stats'
  | 'mercato'
  | 'annexe';

const TABS: Array<{ id: TabId; label: string; icon: string }> = [
  { id: 'tickets', label: 'Tickets', icon: '🎟️' },
  { id: 'membres', label: 'Membres', icon: '👥' },
  { id: 'disponibilites', label: 'Disponibilités', icon: '📅' },
  { id: 'specialisations', label: 'Spécialisations', icon: '🎯' },
  { id: 'affectations', label: 'Affectations', icon: '🛡️' },
  { id: 'strategies', label: 'Stratégies', icon: '📚' },
  { id: 'duos', label: 'Duos importants', icon: '⚔️' },
  { id: 'bonbons', label: 'Bonbons', icon: '🍬' },
  { id: 'talents', label: 'Équipements talent', icon: '💎' },
  { id: 'tours', label: 'Tours de Passio', icon: '🗼' },
  { id: 'stats', label: 'Stats pour les nerds', icon: '📊' },
  { id: 'mercato', label: 'Mercato & Scouting', icon: '🔍' },
  { id: 'annexe', label: 'Annexe', icon: '🔗' },
];

export const App: React.FC = () => {
  const [data, setData] = useState<ArenaData>(() => loadArenaData());
  const [activeTab, setActiveTab] = useState<TabId>('tickets');
  const [feedback, setFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    saveArenaData(data);
  }, [data]);

  const updateMember = (
    id: string,
    updater: (m: MemberRecord) => MemberRecord
  ) => {
    setData((prev) => ({
      ...prev,
      members: prev.members.map((m) => (m.id === id ? updater(m) : m)),
    }));
  };

  const updateAssignment = (typeName: string, next: TypeAssignment) => {
    setData((prev) => ({
      ...prev,
      assignments: {
        ...prev.assignments,
        [typeName]: next,
      },
    }));
  };

  const updateStrategy = (id: string, next: StrategyEntry) => {
    setData((prev) => ({
      ...prev,
      strategies: prev.strategies.map((s) => (s.id === id ? next : s)),
    }));
  };

  const updateMercato = (next: ArenaData['mercato']) => {
    setData((prev) => ({ ...prev, mercato: next }));
  };

  const updateResources = (next: ResourceLink[]) => {
    setData((prev) => ({ ...prev, resources: next }));
  };

  const addDuo = (duo: Omit<DuoDefinition, 'index'>) => {
    setData((prev) => {
      const maxIndex = prev.duosCatalog.reduce(
        (max, d) => Math.max(max, d.index),
        -1
      );
      const nextDuo: DuoDefinition = {
        ...duo,
        index: maxIndex + 1,
      };
      return {
        ...prev,
        duosCatalog: [...prev.duosCatalog, nextDuo],
      };
    });
  };

  const updateDuo = (index: number, patch: Partial<Omit<DuoDefinition, 'index'>>) => {
    setData((prev) => ({
      ...prev,
      duosCatalog: prev.duosCatalog.map((d) =>
        d.index === index ? { ...d, ...patch } : d
      ),
    }));
  };

  const removeDuo = (index: number) => {
    const key = String(index);
    setData((prev) => ({
      ...prev,
      duosCatalog: prev.duosCatalog.filter((d) => d.index !== index),
      members: prev.members.map((m) => {
        if (!(key in m.duos)) return m;
        const nextDuos = { ...m.duos };
        delete nextDuos[key];
        return { ...m, duos: nextDuos };
      }),
    }));
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const imported = await parseArenaJsonFile(file);
      setData(imported);
      setFeedback(
        `Import JSON réussi (${imported.members.length} membres, ${imported.duosCatalog.length} duos).`
      );
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : 'Erreur lors de l’import JSON.'
      );
    } finally {
      e.target.value = '';
    }
  };

  const handleReset = () => {
    setData(resetArenaData());
    setFeedback('Données réinitialisées depuis le JSON de référence.');
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-title-block">
          <h1>{data.meta.guildName} — Organisation de l’arène</h1>
          <p className="app-subtitle">
            Application one-page · Données JSON locales & sauvegarde automatique
          </p>
        </div>

        <div className="app-actions">
          <button
            type="button"
            className="btn"
            onClick={() => downloadArenaJson(data)}
          >
            ⬇️ Exporter JSON
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => fileInputRef.current?.click()}
          >
            ⬆️ Importer JSON
          </button>
          <button
            type="button"
            className="btn btn-subtle"
            onClick={handleReset}
            title="Revenir aux données initiales"
          >
            ↺ Réinitialiser
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImport}
            className="hidden-input"
          />
        </div>
      </header>

      {feedback && (
        <div className="feedback-banner" role="status">
          <span>{feedback}</span>
          <button
            type="button"
            className="feedback-close"
            onClick={() => setFeedback(null)}
            aria-label="Fermer"
          >
            ✕
          </button>
        </div>
      )}

      <nav className="sheet-tabs" aria-label="Modules de l’arène">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`sheet-tab ${isActive ? 'is-active' : ''}`}
            >
              <span className="sheet-tab-icon">{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      <main className="app-main">
        {activeTab === 'tickets' && (
          <TicketsView members={data.members} onUpdateMember={updateMember} />
        )}
        {activeTab === 'membres' && (
          <MembresView
            members={data.members}
            totalDuosCount={data.duosCatalog.length}
            onUpdateMember={updateMember}
          />
        )}
        {activeTab === 'disponibilites' && (
          <DisponibilitesView
            members={data.members}
            onUpdateMember={updateMember}
          />
        )}
        {activeTab === 'specialisations' && (
          <SpecialisationsView
            members={data.members}
            onUpdateMember={updateMember}
          />
        )}
        {activeTab === 'affectations' && (
          <AffectationsView
            members={data.members}
            assignments={data.assignments}
            onUpdateAssignment={updateAssignment}
          />
        )}
        {activeTab === 'strategies' && (
          <StrategiesView
            strategies={data.strategies}
            onUpdateStrategy={updateStrategy}
          />
        )}
        {activeTab === 'duos' && (
          <DuosView
            members={data.members}
            duosCatalog={data.duosCatalog}
            onUpdateMember={updateMember}
            onAddDuo={addDuo}
            onUpdateDuo={updateDuo}
            onRemoveDuo={removeDuo}
          />
        )}
        {activeTab === 'bonbons' && (
          <BonbonsView
            members={data.members}
            candyTypes={data.candyTypes}
            onUpdateMember={updateMember}
          />
        )}
        {activeTab === 'talents' && (
          <TalentsView members={data.members} onUpdateMember={updateMember} />
        )}
        {activeTab === 'tours' && (
          <ToursView members={data.members} onUpdateMember={updateMember} />
        )}
        {activeTab === 'stats' && <StatsNerdsView data={data} />}
        {activeTab === 'mercato' && (
          <MercatoView
            mercato={data.mercato}
            onUpdateMercato={updateMercato}
          />
        )}
        {activeTab === 'annexe' && (
          <AnnexeView
            resources={data.resources}
            onUpdateResources={updateResources}
          />
        )}
      </main>
    </div>
  );
};

export default App;
