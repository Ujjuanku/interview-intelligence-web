# Interview Intelligence Platform (Frontend)

This is the Next.js frontend for the Interview Intelligence workflow, built with React, TailwindCSS, Framer Motion, and Zustand for state management. It provides a cinematic, locked-step interview experience.

## Deployment on Vercel

This repository is completely configured for zero-downtime deployment on Vercel.

1. Connect your GitHub repository to a new Vercel project.
2. Vercel will automatically detect `Next.js` and apply the correct build commands (`npm run build`).

### Required Environment Variables

You must configure the following environment variable in the Vercel dashboard:

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | The production URL of your deployed Railway/Render backend (e.g., `https://interview-intelligence-api.up.railway.app`). This is exactly what the frontend uses to communicate securely with the backend. |

## Local Development Setup

To run this frontend locally:

1. Install Dependencies:
```bash
npm install
```

2. Configure Environment:
Duplicate or create a `.env.local` file in the root directory:
```bash
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

3. Run the Dev Server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser.
