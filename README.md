# SkyPulse Platform Engineer Assignment

This repository contains a Node.js rewrite of the original SkyPulse
Python backend, along with Dockerization and Terraform infrastructure
for deployment on DigitalOcean.

The original Python implementation is preserved under `/original` as
requested.

------------------------------------------------------------------------

## Project Structure

    original/           # Original Python backend (unchanged)
    /src/               # Node.js implementation
    /terraform/         # Terraform DigitalOcean configuration
    Dockerfile
    docker-compose.yml
    README.md
    skypulse.db         # SQLite database (generated locally)

------------------------------------------------------------------------

## Local Development

### Prerequisites

-   Node.js 20+
-   Python 3.10+
-   Docker + Docker Compose

------------------------------------------------------------------------

### 1. Generate the SQLite database (once)

``` bash
python original/seed_db.py
```

This creates:

    skypulse.db

------------------------------------------------------------------------

### 2. Run with Docker

``` bash
docker compose up --build
```

Service:

    http://localhost:3000

------------------------------------------------------------------------

### Example Requests

``` bash
curl "http://localhost:3000/api/v1/activity-score?lat=40.71&lon=-74.01"
```

``` bash
curl "http://localhost:3000/api/v1/locations"
```

------------------------------------------------------------------------

## Deployment (DigitalOcean)

``` bash
cd terraform
terraform init
terraform validate
terraform plan
terraform apply
```

After apply:

``` bash
git clone <repo>
cd repo
docker compose up -d
```

------------------------------------------------------------------------

## Improvements

-   Migrated Python Flask to Node.js + Express
-   Parallel weather + air quality API calls
-   better-sqlite3 for fast local DB access
-   Removed unused preference query
-   Analytics failures no longer block API responses
-   Dockerized service
-   Terraform infrastructure

------------------------------------------------------------------------

## Production Considerations

-   Secrets via environment variables
-   API timeouts + retries
-   Healthcheck endpoint
-   Observability
-   Database migrations
