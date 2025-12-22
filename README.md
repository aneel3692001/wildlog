# wildlog-hero.svg

```xml
<svg width="800" height="200" viewBox="0 0 800 200" xmlns="http://www.w3.org/2000/svg">
  <rect width="800" height="200" fill="#0a1f16"/>
  <path d="M0 160 L150 120 L300 150 L450 110 L600 140 L800 100 L800 200 L0 200 Z" fill="#1b4332"/>
  <path d="M0 180 L200 160 L400 190 L600 150 L800 180 L800 200 L0 200 Z" fill="#6d4c41"/>
  <text x="40" y="80" font-family="Arial, sans-serif" font-size="56" font-weight="800" fill="#f5f5f5">WildLog</text>
  <text x="42" y="115" font-family="Arial, sans-serif" font-size="20" font-weight="400" fill="#f5f5f5" opacity="0.8">Log wildlife. Protect what matters.</text>
</svg>
```

# conservation-first.svg

```xml
<svg width="800" height="60" viewBox="0 0 800 60" xmlns="http://www.w3.org/2000/svg">
  <rect width="800" height="60" fill="#0a1f16"/>
  <path d="M50 30 H360 M440 30 H750" stroke="#1b4332" stroke-width="1.5" stroke-dasharray="8 4"/>
  <path d="M400 15 L415 22.5 V37.5 L400 45 L385 37.5 V22.5 Z" fill="none" stroke="#6d4c41" stroke-width="2"/>
  <path d="M400 22 L408 26 V34 L400 38 L392 34 V26 Z" fill="#6d4c41"/>
</svg>
```

# architecture-overview.svg

```xml
<svg width="800" height="60" viewBox="0 0 800 60" xmlns="http://www.w3.org/2000/svg">
  <rect width="800" height="60" fill="#0a1f16"/>
  <circle cx="200" cy="30" r="4" fill="#6d4c41"/>
  <circle cx="400" cy="30" r="4" fill="#6d4c41"/>
  <circle cx="600" cy="30" r="4" fill="#6d4c41"/>
  <path d="M204 30 H396 M404 30 H596" stroke="#1b4332" stroke-width="1" opacity="0.5"/>
</svg>
```

# README.md

![WildLog Hero](./assets/readme/wildlog-hero.svg)

[![MVP Status](https://img.shields.io/badge/MVP-Active-1b4332?style=flat-square)](https://github.com/aneel3692001/wildlog)
[![License](https://img.shields.io/badge/License-Apache%202.0-6d4c41?style=flat-square)](https://github.com/aneel3692001/wildlog/blob/main/LICENSE)
[![Platform](https://img.shields.io/badge/Platform-Flutter%20%7C%20Node.js%20%7C%20PostgreSQL-2b4d3e?style=flat-square)](https://github.com/aneel3692001/wildlog)
[![Conservation First](https://img.shields.io/badge/Conservation-First-a67c52?style=flat-square)](https://github.com/aneel3692001/wildlog#conservation--privacy-non-negotiable)
[![API CI](https://img.shields.io/github/actions/workflow/status/aneel3692001/wildlog/api-ci.yml?style=flat-square&label=API%20CI)](https://github.com/aneel3692001/wildlog/actions)

**Log wildlife. Protect what matters.**

WildLog is an India-first, conservation-focused utility for logging mammal sightings. Built for serious wildlife enthusiasts and conservationists, it prioritizes the protection of animal locations over social engagement.

---

## 📜 MVP Contract

All development in this repository is strictly governed by the **[MVP Scope Contract](docs/MVP_SCOPE.md)**. Contributions that deviate from this scope (social features, gamification, etc.) will be rejected to preserve project focus and conservation ethics.

---

## What is WildLog?

- 🌿 **Responsible Logging**: A structured way to record sightings with scientific rigor.
- 🇮🇳 **India-First**: Curated data for Indian mammals and protected areas.
- 🐘 **Mammal Focused**: Targeted logging for terrestrial species (no birds/reptiles).
- ⚖️ **Serious Utility**: A tool for data, not for dopamine.

---

## What WildLog is NOT

> **WildLog is strictly a utility. It is not a social network.**

- ❌ **No Public Feeds**: There are no scrolling feeds of imagery.
- ❌ **No Social Loops**: No likes, comments, follows, or public user profiles.
- ❌ **No Precision Exposure**: Precise coordinates are never public.
- ❌ **No AI Shortcuts**: Focus on human observation and manual verification.

---

![Conservation First](./assets/readme/conservation-first.svg)

## Conservation & Privacy (Non-Negotiable)

WildLog is built on the principle that open data should not lead to exploitation or poaching.

### 🛡️ Inside Protected Areas

Sightings within Parks and Sansctuaries are never shown with coordinates. They are aggregated by **Park + Gate + Session**, ensuring that safari pressure is managed and sensitive locations remain private.

### 🌐 Outside Protected Areas

Locations are stored privately in full resolution but exposed publicly only as **10km coarse grid cells**. This allows for scientific aggregation without compromising the exact whereabouts of wildlife.

### 📷 Media Safety

All uploaded media undergoes mandatory **server-side EXIF stripping**. GPS metadata is physically removed before any derivative is stored or served, ensuring no accidental location leakage through photos.

---

## MVP Scope

WildLog is currently in an active MVP build phase with a constrained India-only, mammal-only scope.

| Feature Area       | Boundaries                                           |
| :----------------- | :--------------------------------------------------- |
| **Taxonomy**       | Mammals & Terrestrial animals only.                  |
| **Geography**      | India only (States, Parks, Reserves).                |
| **Privacy**        | Mandatory location masking and EXIF stripping.       |
| **Interactions**   | Private sightings list and aggregated hotspots only. |
| **Infrastructure** | Self-hosted (MinIO, PostGIS, Redis).                 |

---

![Architecture Overview](./assets/readme/architecture-overview.svg)

## Architecture Overview

WildLog follows a decentralized architecture designed for self-hosting and maximum privacy control.

```mermaid
graph TD
    A[Flutter Mobile App] -->|Presigned Upload| B[NestJS API]
    B -->|PostGIS| C[(PostgreSQL)]
    B -->|Command| D[Worker Service]
    D -->|Media Processing| E[(MinIO Storage)]
    D -->|Cache/Queue| F[(Redis)]
```

---

## Tech Stack

| Component    | Technology               |
| :----------- | :----------------------- |
| **Mobile**   | Flutter (Dart)           |
| **Backend**  | NestJS (TypeScript)      |
| **Database** | PostgreSQL + PostGIS     |
| **Storage**  | MinIO (S3 Compatible)    |
| **Queue**    | Redis + BullMQ           |
| **Maps**     | MapLibre + OpenStreetMap |

---

## Local Setup

Detailed instructions are kept in the single source of truth for the project.

1.  Clone the repository.
2.  Review the [Local Setup Guide](COMPLETE_DOCUMENTATION.md#9-local-setup--deployment).
3.  Run `docker-compose up -d` in the `infra` directory.

---

## Documentation & Governance

The **[COMPLETE_DOCUMENTATION.md](COMPLETE_DOCUMENTATION.md)** file is the absolute source of truth. Every code change must be reflected in the documentation. We follow strict SemVer and conventional commit disciplines.

---

## Contributing

We welcome contributions from those who align with our conservation-first philosophy. Please read our **[CONTRIBUTING.md](CONTRIBUTING.md)** before opening a PR.

---

## Closing Statement

Wildlife belongs to the wild. WildLog exists to ensure that our observations serve their protection, not their exploitation.

**Log with care.**
