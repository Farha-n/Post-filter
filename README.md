# Infrastructure Social Media Filter

An end-to-end full-stack system that ingests open-source social media-style posts, detects infrastructure content, filters by geography with Pakistan as the primary region, stores enriched metadata, and exposes the results through a Next.js dashboard.

## Architecture Summary

- `backend/`: Express API, ingestion pipeline, heuristic/cloud computer vision analysis, SQLite-compatible persistence via `sql.js`
- `frontend/`: Next.js dashboard for browsing, searching, and filtering processed posts
- `backend/data/seed-posts.json`: Public sample dataset so the system works locally without private API credentials

Detailed architecture lives in [docs/ARCHITECTURE.md](/C:/Users/farha/OneDrive/Desktop/Cyberjoar/docs/ARCHITECTURE.md).

## Why This Design

- Clean frontend/backend separation
- Pluggable ingestion providers so public APIs or datasets can be added without changing the UI
- Pluggable vision providers so you can start with local heuristics and upgrade to cloud vision
- File-backed SQL storage with structured filtering for production-style API behavior

## Tech Stack

- Frontend: Next.js 15, React 19
- Backend: Node.js, Express
- Vision: Local heuristic analyzer built with `jimp`, plus optional Google Cloud Vision integration
- Storage: SQLite semantics powered by `sql.js`

## Folder Layout

```text
.
├── backend
│   ├── data
│   ├── src
│   └── storage
├── docs
└── frontend
    └── src
```

## Local Setup

### 1. Install dependencies

PowerShell may block `npm.ps1` on some systems. If that happens, use `npm.cmd` instead:

```powershell
npm.cmd install
```

If you prefer workspace-by-workspace:

```powershell
npm.cmd install --workspace backend
npm.cmd install --workspace frontend
```

### 2. Configure environment variables

Backend:

```powershell
Copy-Item backend/.env.example backend/.env
```

Frontend:

```powershell
Copy-Item frontend/.env.example frontend/.env.local
```

Optional vision/API environment variables are documented in the example files.

### 3. Start the backend

```powershell
npm.cmd run dev:backend
```

The API starts on `http://localhost:4000`.

### 4. Ingest public posts

Open a second terminal:

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:4000/api/ingest -ContentType "application/json" -Body '{"sources":["seed","flickr-public","wikimedia-commons"],"limit":32,"country":"Pakistan"}'
```

### 5. Start the frontend

```powershell
npm.cmd run dev:frontend
```

The UI starts on `http://localhost:3000`.

## API Overview

- `GET /health`: service health check
- `POST /api/ingest`: ingest posts from one or more sources
- `GET /api/posts`: browse filtered posts
- `GET /api/posts/:id`: fetch one processed post
- `GET /api/stats`: dashboard summary metrics
- `GET /api/pipeline/report`: pipeline-level counts for filtered-in vs filtered-out posts

## Supported Ingestion Sources

- `seed`: bundled public sample dataset for local testing
- `mock-expanded`: larger mixed mock dataset with both relevant and irrelevant posts for model validation
- `flickr-public`: live public-media ingestion from Flickr's public feed using Pakistan + infrastructure tags
- `wikimedia-commons`: live public-media ingestion from Wikimedia Commons search

## Vision Modes

- Default: local heuristic classifier using caption keywords, location parsing, and light image signal analysis
- Optional: Google Cloud Vision via `GOOGLE_CLOUD_VISION_API_KEY`

## Notes

- This project avoids scraping private or restricted social platforms.
- For production, add queueing, retries, worker processes, and stronger geocoding/vision providers.

## Backend-Only Model Run

You can run the filtering pipeline without the frontend:

```powershell
npm.cmd --workspace backend run pipeline Pakistan 40 0.2
```

Or through the API with a clean reset:

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:4000/api/ingest -ContentType "application/json" -Body '{"sources":["seed","mock-expanded"],"limit":40,"country":"Pakistan","minConfidence":0.2,"reset":true}'
```
