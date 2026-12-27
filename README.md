# Stage-Connect (frontend React + backend Django/PostgreSQL) — Sprints 1 et 2

```
frontend/   React 19 + Vite (interface des 3 espaces : étudiant, RH, administrateur)
backend/    Django REST + PostgreSQL (voir backend/README.md pour la correspondance avec les diagrammes)
```

## Démarrage rapide
```bash
# Terminal 1 — backend
cd backend
psql -U postgres -f setup_postgres.sql     # une seule fois
./setup.sh                                  # venv, dépendances, migrations, données de démo
source .venv/bin/activate && python manage.py runserver

# Terminal 2 — frontend
cd frontend
npm install
npm run dev                                 # http://localhost:5173 (les appels /api sont proxifiés vers Django)
```

Comptes : `ines.simon@example.com` / `Password123!` (étudiant), `maelle.durand@example.com` / `Password123!` (RH),
`admin@stage-connect.fr` / `AdminPassword123!` (admin).

## Ce qui a changé dans le frontend
Les pages et composants (`src/presentation`) et les règles métier (`src/domain/rules`) sont **inchangés**.
Seule la couche d'accès aux données a été branchée sur l'API :
- `src/services/api/*.ts` : mêmes fonctions et signatures, mais appels HTTP au lieu de `localStorage`
- `src/services/http/apiClient.ts` (nouveau) : client HTTP + gestion du jeton
- `src/services/storage/storageAdapter.ts` : ne garde plus que la session (jeton)
- `src/domain/context/AuthContext.tsx`, `AppDataContext.tsx` : chargement des données depuis l'API au lieu du faux stockage local
- `vite.config.ts` : proxy `/api` → `http://127.0.0.1:8000`
- Sprint 2 : suppression d'un étudiant (`userService.deleteStudent`) branchée sur `DELETE /api/users/<id>/`
- `src/services/mocks/` supprimé (remplacé par `backend/apps/core/fixtures/demo_data.json`)
