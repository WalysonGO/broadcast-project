# Broadcast Project

Sistema de transmissão com Firebase (Firestore + Functions + Hosting).

## Estrutura

- `web/` — Frontend React + Vite + MUI + Tailwind
- `functions/` — Cloud Functions (Node 22 + TypeScript)
- Firebase: Firestore, Auth, Hosting

## Setup

```bash
# Instalar dependências
cd web && npm install
cd ../functions && npm install

# Rodar local (emuladores)
firebase emulators:start

# Dev web
cd web && npm run dev
```

## Scripts úteis

```bash
# Lint/format (Biome)
npm run lint       # web ou functions
npm run format     # web ou functions

# Build
npm run build      # web ou functions

# Deploy
firebase deploy
```

## Configuração

Projeto Firebase: `broadcast-da8b4`

URL: `https://broadcast-da8b4.web.app/`

Emuladores:
- Auth: `localhost:9099`
- Functions: `localhost:5001`
- Firestore: `localhost:8080`
