# React To-Do

Next.js 15 + React 19 To-Do app for the TalTech backend.

**Live app:** https://grvare-react-to-do.proxy.itcollege.ee/

## Local Development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Production Build

```bash
npm run build
npm start
```

## VPS Deployment

The app is deployed by GitLab CI from `main` using Docker Compose:

```bash
docker compose -p react-to-do up --build --remove-orphans --detach
```

The container listens on port `3000`; the VPS maps host port `86` to the container.
