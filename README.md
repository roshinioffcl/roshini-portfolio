# Personal Portfolio (Node.js + Express + MongoDB)

## Run locally
1. `npm install`
2. Copy `.env.example` to `.env` and fill in `MONGODB_URI` (free cluster at mongodb.com/atlas) and `ADMIN_KEY`.
3. `npm run seed` (loads sample projects), then `npm run dev`.
4. Open http://localhost:3000

## API
| Method | Route | Auth |
|---|---|---|
| GET | /api/projects | none |
| POST | /api/projects | `x-admin-key` header |
| PUT/DELETE | /api/projects/:id | `x-admin-key` header |
| POST | /api/contact | none |

Add a project:
curl -X POST http://localhost:3000/api/projects -H "Content-Type: application/json" -H "x-admin-key: YOUR_KEY" -d '{"title":"My App","description":"What it does","tech":["React"],"repoUrl":"https://github.com/you/app"}'

## Deploy to Vercel
1. Push this folder to GitHub.
2. In Atlas: Network Access > allow 0.0.0.0/0 (Vercel uses dynamic IPs).
3. On vercel.com: New Project > import the repo > add env vars `MONGODB_URI` and `ADMIN_KEY` > Deploy.
