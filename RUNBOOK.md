# WildLog – Production Runbook

![Ops Hero](./assets/ops/ops-hero.svg)

> **Grounding Line**: This document exists to keep WildLog calm under pressure.

---

## 🧭 Overview

WildLog is a conservation-first utility. Reliability is not measured in "uptime" alone, but in the **integrity and privacy** of the data we hold. When the system fails, we prioritize containment and protection over immediate restoration.

---

## 🌐 Architecture Summary

WildLog operates as a set of containerized services behind a secure perimeter.

- **Public Surface**: Cloudflare Edge + Reverse Proxy (HTTPS Only).
- **Private Surface**: NestJS API, PostgreSQL, Redis, MinIO.
- **Worker Tier**: Dedicated processing for media and hotspot aggregation.

### Traffic Flow

`User (Flutter) -> Cloudflare -> Tunnel -> API -> [DB / Storage / Queue]`

---

## 📦 Deployment & Rollback

### Deployment Checklist

- [ ] Check CI/CD status on `main`.
- [ ] Verify database migration compatibility.
- [ ] Deploy API container.
- [ ] Verify `Health Check` endpoint.
- [ ] Deploy Worker container.

### 🛡️ Rollback Procedure

**Rollback first. Investigate second.**

1. Identify the last stable container tag.
2. Revert the container image in `docker-compose.yml`.
3. Restart services: `docker-compose up -d`.
4. Verify data integrity.
5. Notify the maintenance log.

---

## 🚨 Incident Response

![Incident Response](./assets/ops/incident-response.svg)

### Triage Protocol

1. **Calm Containment**: If data leak is suspected, kill the tunnel immediately.
2. **Impact Assessment**: Is it a service outage or a security breach?
3. **Recovery**: Follow the specific incident checklist.

#### Case: API Performance Degradation

- **Symptoms**: High latency, timeouts.
- **Action**: Check Redis queue depth and Postgres connection count.
- **Stop Condition**: Stop restarting if DB locks are detected.

#### Case: Media Processing Failure

- **Symptoms**: "Pending" status on sightings for > 15 minutes.
- **Action**: Restart Worker container. Verify MinIO accessibility.

---

## 🌿 Privacy & Conservation Guardrails

![Privacy Guardrails](./assets/ops/privacy-guardrails.svg)

These rules are **non-negotiable** and enforced by the response team:

1. **NO RAW COORDINATES**: Never attempt to debug a location issue by displaying raw `Point` data in a log or UI.
2. **NO EXIF LEAKS**: If the worker fails to strip EXIF, all downloads must be blocked until the service is restored.
3. **GRID MASKING**: Public sighting queries must always return grid IDs, never lat/lng.

---

## 💾 Backup & Recovery

### Regular Backups

- **PostgreSQL**: Automated nightly dumps.
- **Volume Storage**: Periodic snapshots of MinIO data.

### Recovery Checklist

- [ ] Pull latest database dump.
- [ ] Initialize new Postgres container.
- [ ] Apply PostGIS extensions.
- [ ] Import data.
- [ ] Verify `Species` and `ProtectedArea` tables are populated.

---

## ⚖️ Operating Philosophy

WildLog is built for the wild, not for the market. We value **continuity** over **velocity**. If a feature compromises the safety of any terrestrial mammal, that feature is disabled regardless of user demand.

**Conservation before convenience.**
