# System Architecture

## Objective

Identify and display infrastructure-related social media posts, prioritized for Pakistan, by running an ingestion and enrichment pipeline over open-source content.

## High-Level Components

### Frontend

- Next.js dashboard
- Search and filter UI
- Cards for processed posts and detection metadata
- Stats overview for monitoring ingestion quality

### Backend

- Express REST API
- Ingestion orchestrator
- Vision classification service
- Geographic normalization and Pakistan filter
- SQL-backed repository

### Data Storage

- SQLite-style relational schema stored locally with `sql.js`
- Optimized for post metadata, inferred categories, labels, and location filtering

## Flow

```mermaid
flowchart LR
    A["Public source provider"] --> B["Ingestion service"]
    B --> C["Vision analyzer"]
    C --> D["Location normalizer"]
    D --> E["Post repository"]
    E --> F["Express API"]
    F --> G["Next.js dashboard"]
```

## Backend Modules

### `src/config`

- Environment loading and defaults

### `src/db`

- SQL database bootstrap
- Schema initialization
- File persistence

### `src/providers`

- Source providers like seed dataset and public Flickr feed
- Vision providers like heuristic analysis and Google Cloud Vision

### `src/services`

- Enrichment pipeline
- Post filtering/search
- Stats aggregation

### `src/routes`

- REST endpoints

## Data Model

### `posts`

- Source identity and URLs
- Author/caption metadata
- Geographic fields: country, region, city, coordinates
- Detection fields: category, confidence, labels, infrastructure flag
- JSON metadata payload

## Scaling Path

- Move ingestion to background workers
- Store raw media and thumbnails in object storage
- Replace heuristic analyzer with managed cloud vision or domain-specific models
- Add Redis queue and scheduled re-ingestion
- Add full-text search index and geospatial indexing

## Production Considerations

- Enforce per-provider rate limiting
- Add audit logs for ingestion runs
- Add S3-compatible image cache
- Add auth if the dashboard is not public
- Add retries and dead-letter handling for failed analyses

