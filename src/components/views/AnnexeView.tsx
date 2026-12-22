import React, { useMemo, useState } from 'react';
import { type ResourceLink } from '../../types/arena';

interface AnnexeViewProps {
  resources: ResourceLink[];
  onUpdateResources: (next: ResourceLink[]) => void;
}

export const AnnexeView: React.FC<AnnexeViewProps> = ({
  resources,
  onUpdateResources,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [newName, setNewName] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newCategory, setNewCategory] = useState('Arène');
  const [newDesc, setNewDesc] = useState('');

  const categories = useMemo(
    () => Array.from(new Set(resources.map((r) => r.category).filter(Boolean))),
    [resources]
  );

  const filtered = useMemo(
    () =>
      categoryFilter === 'all'
        ? resources
        : resources.filter((r) => r.category === categoryFilter),
    [resources, categoryFilter]
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newUrl.trim()) return;
    onUpdateResources([
      ...resources,
      {
        id: `res-${Date.now().toString(36)}`,
        category: newCategory.trim() || 'Autre',
        name: newName.trim(),
        label: 'Ouvrir le site',
        url: newUrl.trim(),
        description: newDesc.trim(),
        language: 'FR',
      },
    ]);
    setNewName('');
    setNewUrl('');
    setNewDesc('');
  };

  return (
    <div className="view-section">
      <div className="filter-bar">
        <div className="type-pills-scroll">
          <button
            type="button"
            className={`type-pill-btn ${categoryFilter === 'all' ? 'is-active' : ''}`}
            onClick={() => setCategoryFilter('all')}
          >
            Toutes ({resources.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`type-pill-btn ${categoryFilter === cat ? 'is-active' : ''}`}
              onClick={() => setCategoryFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="resource-grid">
        {filtered.map((res) => (
          <article key={res.id} className="resource-card">
            <div className="resource-card-top">
              <span className="tone-badge tone-info">{res.category}</span>
              <span className="tone-badge tone-muted">{res.language}</span>
            </div>
            <h3 className="resource-title">{res.name}</h3>
            <p className="resource-desc">{res.description}</p>
            {res.url && (
              <a
                href={res.url}
                target="_blank"
                rel="noopener noreferrer"
                className="resource-link-btn"
              >
                {res.label || 'Ouvrir'} ↗
              </a>
            )}
          </article>
        ))}
      </div>

      <form onSubmit={handleAdd} className="sub-panel add-resource-form">
        <h3 className="sub-panel-title">Ajouter une ressource</h3>
        <div className="inline-flex-gap wrap">
          <input
            type="text"
            className="text-input-sm"
            placeholder="Catégorie (ex. Arène)"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
          />
          <input
            type="text"
            className="text-input-sm"
            placeholder="Nom de la ressource"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <input
            type="url"
            className="text-input-wide"
            placeholder="https://..."
            value={newUrl}
            onChange={(e) => setNewUrl(e.target.value)}
          />
          <input
            type="text"
            className="text-input-wide"
            placeholder="Utilité / description"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
          />
          <button type="submit" className="btn">
            + Ajouter
          </button>
        </div>
      </form>
    </div>
  );
};
