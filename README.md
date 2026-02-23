# Hacker News Solution

This workspace contains a backend Express API and a React frontend that fetches the newest Hacker News stories.

Backend: e/backend
Frontend: e/frontend-react

Quick start (backend):

```bash
cd backend
npm install
npm test
npm start
```

Quick start (frontend):

```bash
cd frontend-react
npm install
npm run dev
```

The backend exposes `GET /api/stories` with query params `page` and `search`.
