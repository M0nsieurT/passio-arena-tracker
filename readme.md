# Passio Arena Tracker

Application web **React + TypeScript + Vite** dédiée au suivi et à l'analyse des paires de duos (*Sync Pairs*) et des box des membres, avec déploiement automatisé sur **GitHub Pages** via la branche `deploy`.

## Stack & environnement

- **Frontend** : React, TypeScript, Vite (`base: '/passio-arena-tracker/'`)
- **Qualité de code** : ESLint
- **Gestion d'environnement** : `proto` (`node = "~24"`, `npm = "~11"` via `.prototools`)
- **CI / CD** : GitHub Actions (`.github/workflows/deploy.yml`) publiant le build sur la branche `deploy`

## Installation et développement

```bash
# Installer les versions d'outils configurées avec proto (si nécessaire)
proto install

# Installer les dépendances
npm ci

# Lancer le serveur de développement
npm run dev
```

## Build et prévisualisation

```bash
# Vérifier TypeScript et générer le bundle de production dans dist/
npm run build

# Prévisualiser le build localement
npm run preview
```

## Données SyncPairsTracker

L'application exploite deux sources principales :

* **Catalogue HTML (`.syncPair`)** : parsé côté client avec `DOMParser` pour extraire les métadonnées des duos (numéro de dex/Pokémon, nom du dresseur et du Pokémon, type, faiblesse, rôle, rôle EX, région, étoiles, niveau de capacité, tags, etc.).
* **Export JSON de box** : correspondance des entrées du type `"012|0241": "4|1|0|000|0|0"` avec le catalogue parsé pour reconstituer l'état de la box d'un membre.