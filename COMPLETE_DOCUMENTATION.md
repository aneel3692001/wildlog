# WildLog - Complete Documentation

> **SINGLE SOURCE OF TRUTH**: This file is the absolute source of truth for the WildLog project. Every code change, config change, infra change, schema change, or behavior change MUST update this file in the same commit/PR.

## 🔄 Changelog (Append-Only)

<!-- NEW ENTRIES GO HERE. DO NOT EDIT BELOW THIS LINE -->

### [0.2.5] — 2025-12-23 {#v0-2-5}

**Summary**: Milestone 5 — Protected Area Logic (Park → Gate → Session) Implementation.

**Backend Changes**:

- **Places Read APIs**:
  - `GET /api/v1/places/protected-areas`: Returns authenticated list of parks.
  - `GET /api/v1/places/protected-areas/:id/gates`: Returns gates for a specific area.
  - Added field filtering to ensure no geometry/boundary data is leaked.
- **Sighting Enforcement**:
  - **Protected Area Rules**: Mandatory `protectedAreaId`, `gateId`, and `safariSession` for PA sightings.
  - **Outside Rules**: Mandatory `latitude`/`longitude` for outside sightings.
  - **Boundary Safety Check**: Rejects outside sightings if coordinates fall inside any Protected Area boundary.
  - **Labeling**: Implemented automatic generation of `publicAreaLabel` (e.g., "Kanha • Mukki • Morning") for PA sightings.
  - **Grid Privacy**: Implemented 10km deterministic grid SNAP for outside sightings (`publicGridId`).
- **Privacy Hardening**:
  - Expanded `PrivacyInterceptor` to strip `boundary`, `location`, and `geometry` fields globally.

**Mobile Changes**:

- **Location Type Selector**: Added toggle between "Inside Protected Area" and "Outside Protected Area".
- **Conditional UI**:
  - Inside: Dropdowns for Park, Gate, and Safari Session.
  - Outside: "Get My Location" button with real GPS fetching (via `geolocator`).
- **Response Handling**: Updated `MySightingsScreen` to display the new coarse `publicAreaLabel`.

**Files touched**:

- `services/api/src/places/places.controller.ts`
- `services/api/src/places/places.service.ts`
- `services/api/src/sightings/sightings.service.ts`
- `services/api/src/sightings/entities/sighting.entity.ts`
- `services/api/src/sightings/dto/sighting.dto.ts`
- `services/api/src/common/interceptors/privacy.interceptor.ts`
- `apps/mobile/lib/screens/add_sighting_screen.dart`
- `apps/mobile/lib/screens/my_sightings_screen.dart`
- `COMPLETE_DOCUMENTATION.md`

**PR Link**: [https://github.com/aneel3692001/wildlog/pull/43](https://github.com/aneel3692001/wildlog/pull/43)

### [0.2.4] — 2025-12-23 {#v0-2-4}

**Summary**: Stabilization and Hardening of MVP Slice.

**Changes**:

- **Auth Hardening**:
  - Integrated `@nestjs/throttler` for rate-limiting on registration (5/min) and login (5/min).
  - Added security logging for failed login attempts and registration rejections.
- **Sighting API Hardening**:
  - Added strict validation for `speciesId` existence before record creation.
  - Implemented checks for future-dated sightings and coordinate range validation.
  - Added logging for rejected sighting attempts.
- **Privacy Assurance**:
  - Created `PrivacyInterceptor` (Global) as a last-line of defense to strip `raw_lat`, `raw_lng`, and `raw_point` from all outgoing responses.
- **Error Handling & Observability**:
  - Implemented a unified `AllExceptionsFilter` for clean, non-leaky error responses.
  - Added `LoggingInterceptor` for standardized request/response duration monitoring.
- **Testing**:
  - Added unit and stabilization tests for `PrivacyInterceptor`, `AuthService`, and `SightingsService`.

**Files touched**:

- `services/api/src/common/*`
- `services/api/src/auth/auth.service.ts`
- `services/api/src/auth/auth.controller.ts`
- `services/api/src/sightings/sightings.service.ts`
- `services/api/src/main.ts`
- `services/api/src/app.module.ts`
- `COMPLETE_DOCUMENTATION.md`

**PR Link**: [https://github.com/aneel3692001/wildlog/pull/42](https://github.com/aneel3692001/wildlog/pull/42)

### [0.2.3] — 2025-12-22 {#v0-2-3}

**Summary**: Full Vertical Slice Implementation (Auth, Verification, Create Sighting, My Sightings).

**Changes**:

- **Authentication**: Added email/password registration with automatic profile creation and 8-char verification tokens.
- **Verification**: Implemented `VerifiedGuard` requiring email verification for sightings and media actions.
- **User Profiles**: Added `user_profiles` entity with consolidated `social_links` JSONB and India-only state validation.
- **Metadata APIs**: Created `SpeciesModule` and `PlacesModule` to hydrate mobile forms with real species, parks, and gates.
- **Sighting Logic**: Enhanced POST `/sightings` to handle PA/Gate/Session logic and private PostGIS storage.
- **Privacy**: Enforced global stripping of `raw_lat`, `raw_lng`, and `raw_point` from all public/owner API responses.
- **Mobile**: Implemented functional `RegisterScreen`, `LoginScreen`, `VerifyScreen`, and enhanced `AddSightingScreen`.
- **Mobile CI**: Added placeholder tests and updated assets directory to pass GitHub Actions.

**Files touched**:

- `services/api/src/auth/*`
- `services/api/src/users/*`
- `services/api/src/sightings/*`
- `services/api/src/species/*`
- `services/api/src/places/*`
- `apps/mobile/lib/*`
- `COMPLETE_DOCUMENTATION.md`

**PR Link**: [https://github.com/aneel3692001/wildlog/pull/41](https://github.com/aneel3692001/wildlog/pull/41)

### [0.2.2] — 2025-12-22 {#v0-2-2}

**Summary**: Routine dependency maintenance.

**Changes**:

- Bumped `nodemailer` from 7.0.11 to 7.0.12 in API service.
- Bumped `build_runner` from 2.4.13 to 2.5.4 in Mobile app.
- Bumped `intl` from 0.18.1 to 0.20.2 in Mobile app.

**PR Links**:

- [https://github.com/aneel3692001/wildlog/pull/28](https://github.com/aneel3692001/wildlog/pull/28)
- [https://github.com/aneel3692001/wildlog/pull/29](https://github.com/aneel3692001/wildlog/pull/29)
- [https://github.com/aneel3692001/wildlog/pull/30](https://github.com/aneel3692001/wildlog/pull/30)

### [0.2.1] — 2025-12-22 {#v0-2-1}

**Summary**: Finalized MVP Database Schema with PostGIS support and conservation rules.

**Changes**:

- Updated `users`, `species`, `sightings`, `protected_areas`, `gates`, and `media` entities to match MVP specifications.
- Implemented snake_case mapping for all database columns.
- Added PostGIS geometry support for `protected_areas` and `sightings`.
- Added location masking fields (`public_grid_id`, `safari_session`) to `Sighting`.
- Provided SQL migration script for manual indexes and extensions.

**Files touched**:

- `services/api/src/users/entities/user.entity.ts`
- `services/api/src/species/entities/species.entity.ts`
- `services/api/src/places/entities/protected-area.entity.ts`
- `services/api/src/places/entities/gate.entity.ts`
- `services/api/src/sightings/entities/sighting.entity.ts`
- `services/api/src/sightings/entities/media.entity.ts`
- `services/worker/src/media/entities/media.entity.ts`
- `COMPLETE_DOCUMENTATION.md`

**PR Link**: [https://github.com/aneel3692001/wildlog/pull/31](https://github.com/aneel3692001/wildlog/pull/31)

### [0.2.0] — 2025-12-22 {#v0-2-0}

**Summary**: Implemented secure MinIO presigned upload flow with server-side sanitization.

**Changes**:

- Added `S3/MinIO` integration to `StorageService` using new env vars.
- Added `/presign` and `/confirm` endpoints for sightings media.
- Implemented `MediaController` for secure, proxied media streaming.
- Updated `MediaProcessor` in worker to perform EXIF stripping and derivative generation.
- Added `MediaStatus` tracking and size verification.

**Files touched**:

- `services/api/src/storage/storage.service.ts`
- `services/api/src/sightings/sightings.controller.ts`
- `services/api/src/sightings/sightings.service.ts`
- `services/api/src/media/media.controller.ts`
- `services/worker/src/media/media.processor.ts`
- `COMPLETE_DOCUMENTATION.md`

**PR Link**: [https://github.com/aneel3692001/wildlog/pull/27](https://github.com/aneel3692001/wildlog/pull/27)

### [0.1.4] — 2025-12-22 {#v0-1-4}

**Summary**: Locked MVP scope and defined build milestones.

**Changes**:

- Added Section 20: "MVP Scope Lock (Non-Negotiable)".
- Added Section 21: "MVP Build Plan" with 8 milestones.
- Formalized product principles (India-first, No social, Conservation-first).

**Files touched**:

- `COMPLETE_DOCUMENTATION.md`

**PR Link**: [https://github.com/aneel3692001/wildlog/pull/26](https://github.com/aneel3692001/wildlog/pull/26)

### [0.1.3] — 2025-12-22 {#v0-1-3}

**Summary**: Fixed CODEOWNERS and tightened release discipline.

**Changes**:

- Moved `CODEOWNERS` to `.github/CODEOWNERS` for proper GitHub recognition.
- Updated Section 17.1 to enforce stricter release note rules (no "TBD", entries added only after PR).
- Removed legacy `CODEOWNERS.md` or root-level `CODEOWNERS` files.

**Files touched**:

- `.github/CODEOWNERS`
- `COMPLETE_DOCUMENTATION.md`

**PR Link**: [https://github.com/aneel3692001/wildlog/pull/24](https://github.com/aneel3692001/wildlog/pull/24)

### [0.1.2] — 2025-12-22 {#v0-1-2}

**Summary**: Added Auto-merge guidance to governance.

**Changes**:

- Added Section 17.4 with recommendations for GitHub Auto-merge.
- Updated repository governance documentation.

**Files touched**:

- `COMPLETE_DOCUMENTATION.md`

**PR Link**: [https://github.com/aneel3692001/wildlog/pull/23](https://github.com/aneel3692001/wildlog/pull/23)

### [0.1.1] — 2025-12-22 {#v0-1-1}

**Summary**: Initialized CI/CD and repository hygiene.

**Changes**:

- Added GitHub Actions for API, Worker, and Mobile CI.
- Configured Dependabot for weekly updates.
- Added `.editorconfig` and `.gitattributes`.
- Consolidated release notes into `COMPLETE_DOCUMENTATION.md`.
- Fixed Postgres port mapping in `docker-compose.yml`.

**Files touched**:

- `.github/workflows/*.yml`
- `.github/dependabot.yml`
- `.editorconfig`
- `.gitattributes`
- `infra/docker-compose.yml`
- `COMPLETE_DOCUMENTATION.md`

**PR Link**: [https://github.com/aneel3692001/wildlog/pull/1](https://github.com/aneel3692001/wildlog/pull/1)

### [0.1.0] — 2025-12-22 {#v0-1-0}

**Summary**: Initial Project Scaffolding.

**Changes**:

- Created repository structure and core documentation.
- Infrastructure setup (PostGIS, Redis, MinIO).
- Backend core (Auth, Sightings, Media Pipeline).
- Mobile scaffold (Conservation Dark theme).
- Seed data for Indian mammals and Parks.

**Files touched**: Root files, `services/*`, `apps/*`, `infra/*`.

**PR Link**: [N/A - Initial commit]

<!-- DO NOT MOVE OR EDIT ENTRIES BELOW -->

---

## 1. Product Overview

**WildLog** is an India-first, conservation-focused community application for logging mammal and animal sightings. Inspired by tools like eBird, WildLog is strictly for mammals (no birds, no insects) and prioritizes conservation and data privacy over social media engagement.

## 2. MVP Scope

- **Authentication**: Email + Password with mandatory email verification (JWT-based).
- **User Profile**: Display name, India-only City/State, Bio, validated Social Links.
- **Sightings**: Log species (India mammals), count, behavior, optional notes, 1-5 photos, and location.
- **Hotspots**: Aggregated sighting data (last 7/30 days). Masks exact locations in protected areas.
- **Admin**: NocoDB over Postgres for managing species, protected areas, and moderation.

## 3. Conservation & Privacy Rules

### Protected Areas (India)

- **Inside Protected Areas**: NEVER show GPS coordinates publicly. Users select Park > Gate > Session. NO precise pins.
- **Outside Protected Areas**: Automatic GPS capture, but coordinates are rounded or geohashed (H3/Grid) for public view.
- **Sensitive Species**: Mask coordinates regardless of location.
- **Media**: Mandatory EXIF stripping on upload.

## 4. Architecture (Hybrid Option A)

- **Static Content**: Unified via Hostinger (Shared Hosting).
- **API & Services**: Home Server / VPS running NestJS, PostgreSQL, Redis, MinIO via Docker.
- **Network**: Cloudflare Tunnel for secure exposure of home-server services.

## 5. Tech Stack

- **Mobile**: Flutter
- **Backend**: NestJS (TypeScript)
- **Database**: PostgreSQL + PostGIS
- **Object Storage**: MinIO (S3 Compatible)
- **Cache/Queue**: Redis + BullMQ
- **Maps**: MapLibre / OpenStreetMap (Free/Open Source components only)

## 6. Repository Structure

```text
/COMPLETE_DOCUMENTATION.md
/README.md
/CONTRIBUTING.md
/apps/mobile        (Flutter)
/services/api       (NestJS)
/services/worker    (Image + Hotspot jobs)
/infra              (Docker compose, Proxy)
/docs-assets        (Diagrams)
```

## 7. Local Setup (Docker)

The following infrastructure is managed via Docker Compose in the `/infra` directory:

- **PostgreSQL (PostGIS)**: Port `5443` (mapped from `5432`)
- **Redis**: Port `6379`
- **MinIO**: Port `9000` (API), `9001` (Console)

**Steps to start:**

1. Copy `.env.example` to `.env`.
2. Navigate to `infra/`.
3. Run `docker-compose up -d`.

## 8. Environment Variables

Stored in `.env` at the root. Key variables:

- `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`: Database credentials.
- `REDIS_HOST`, `REDIS_PORT`: Cache configuration.
- `MINIO_ROOT_USER`, `MINIO_ROOT_PASSWORD`: Object storage root credentials.
- `JWT_SECRET`: Authentication secret.

## 9. Database Schema

### Core Tables (PostgreSQL + PostGIS)

- **users**: Authentication data.
- **user_profiles**: User descriptive data (city, state, bio, social links).
- **species**: Indian mammal list (includes `isSensitive` flag).
- **protected_areas**: Boundaries and metadata for NPs/Sanctuaries.
- **protected_area_gates**: Safari gates belonging to areas.
- **sightings**: Primary log entries (raw GPS, park/gate/session, animal count).
- **sighting_media**: Links to photos in MinIO with processing status.
- **hotspot_aggregates**: Precomputed data for map/hotspot display.

## 10. Seed Data (India parks, gates, species)

The system automatically seeds a list of major Indian mammals (Tiger, Elephant, etc.) and major National Parks (Kanha, Bandhavgarh, Corbett, etc.) on application bootstrap if the tables are empty.

## 11. API Reference

### Auth

- `POST /auth/register`: Register with email, password, and profile data.
- `POST /auth/login`: Login to receive JWT.
- `POST /auth/verify-email`: Verify email using the token received.

### Sightings

- `POST /sightings`: Log a new sighting (protected area or outside).
- `GET /sightings/my`: List sightings for the current user.
- `POST /sightings/:id/media`: Upload photo for a sighting (multipart).
- `GET /sightings/:id`: Detail view of a sighting.

### Hotspots

- `GET /sightings/hotspots`: Get aggregated hotspots (7d/30d windows).

## 12. Hotspot Aggregation Logic

- **Worker Cron**: Runs every hour.
- **Inside Protected Areas**: Aggregated by `(species, protectedArea, gate, window)`.
- **Outside Protected Areas**: Aggregated by `(species, geog_grid, window)`. Uses PostGIS `ST_SnapToGrid` (approx. 10km grid).
- **Masking**: Exact locations are NEVER returned in public hotspot APIs.

## 13. Media Pipeline (Presigned MinIO)

To ensure security and scalability, media uploads use a presigned URL flow. Flutter NEVER stores S3 credentials.

### 13.1 Upload Flow Sequence

1. **Request Upload**: Flutter calls `POST /api/v1/sightings/:id/media/presign` with filename, type, and size.
2. **Generate URL**: Backend validates sighting ownership and user verification, generates a unique `objectKey`, and returns a 300s presigned `PUT` URL.
3. **Direct Upload**: Flutter `PUT` uploads the file directly to MinIO using the presigned URL.
4. **Confirm Upload**: Flutter calls `POST /api/v1/sightings/:id/media/confirm` with `objectKey`, `etag`, and metadata.
5. **Verify & Process**:
   - Backend `HEAD`s the object in MinIO to verify existence and size.
   - Permanent DB record is created (`status: PENDING`).
   - Job is queued for processing.
   - Worker downloads object from `wildlog-media` (uploads), strips ALL EXIF data (including GPS), generates a 1200px `medium` and 300px `thumb` WebP derivative.
   - Derivatives are stored in `wildlog-derivatives`.
   - DB record is updated (`status: PROCESSED`).

### 13.2 Security Constraints

- **No S3 Keys in Mobile**: Mobile only receives short-lived presigned URLs for specific keys.
- **EXIF Stripping**: Mandatory server-side sanitization before any image is served.
- **Proxying**: All media reads go through `GET /api/v1/media/:mediaId`. Internal storage paths are never exposed.

### 13.3 API Contracts

#### POST /api/v1/sightings/:id/media/presign

- **Request**: `{ "filename": string, "contentType": "image/jpeg"|"image/png", "sizeBytes": number }`
- **Response**: `{ "objectKey": string, "uploadUrl": string, "headers": { "Content-Type": string }, "expiresInSeconds": 300 }`

#### POST /api/v1/sightings/:id/media/confirm

- **Request**: `{ "objectKey": string, "contentType": string, "sizeBytes": number, "etag": string }`
- **Response**: `{ "mediaId": string, "thumbStatus": "pending", "readUrl": string, "createdAt": string }`

#### GET /api/v1/media/:mediaId

- **Behavior**: Streams the processed image securely. Requires authentication.

## 14. MVP Database Schema (Postgres + PostGIS)

The schema is designed for Indian wildlife conservation, prioritizing metadata accuracy and location privacy.

### 14.1 Tables & Key Columns

- **users**: ID, email, password_hash, is_verified, role.
- **species**: Common name, scientific name, taxon_group (mammals/terrestrial), is_active. Unique on `scientific_name`.
- **protected_areas**: Name, type (Park/Sanctuary), state, boundary (MultiPolygon).
- **gates**: Name, protected_area_id, location (Point).
- **sightings**:
  - **Metadata**: Species, count, sex, age_class, behavior_tags.
  - **Location (Private)**: raw_lat, raw_lng, raw_point (GIST indexed).
  - **Location (Public)**: location_type, protected_area_id, gate_id, safari_session, public_grid_id, public_area_label.
- **media**: Sighting reference, bucket, object_key, content_type, size_bytes, etag. Status: sanitize_status, thumb_status.

### 14.2 Conservation Rationale

- **Location Masking**: Precision coordinates (`raw_point`) are stored but never exposed in public APIs. Public views use `gate_id` or `public_grid_id` (10km grid) to prevent poaching and over-tourism.
- **Verified Sources**: Only `is_verified` users can upload media, ensuring higher data quality.
- **EXIF Sanitization**: Guaranteed server-side stripping of GPS metadata from photos before storage in the derivatives bucket.

## 15. Flutter App Screens & Navigation

- **Login/Register**: Auth flow.
- **Home**: View Hotspots and latest sightings.
- **Add Sighting**: Multi-step flow (Location Selection > Species > Media).
- **My Profile**: View user details and sightings history.

## 15. Admin & Moderation

- **UI**: NocoDB connected directly to Postgres.
- **Roles**: User, Moderator, Admin.

## 16. CI/CD

### Workflows

Managed via GitHub Actions in `.github/workflows/`:

- **api-ci.yml**: Runs `npm ci`, `npm run lint`, and `npm test` for `services/api`.
- **worker-ci.yml**: Runs `npm ci`, `npm run lint`, and `npm test` for `services/worker`.
- **mobile-ci.yml**: Runs `flutter pub get`, `flutter analyze`, and `flutter test` for `apps/mobile`.

### Local Execution

To run checks locally:

- **API/Worker**: `npm run lint && npm test` inside the respective service directory.
- **Mobile**: `flutter analyze && flutter test` inside the `apps/mobile` directory.

### Repository Hygiene

- **Dependabot**: Configured for weekly dependency updates (Node + Pub).
- **EditorConfig**: Standardized indentation (2 spaces) and line endings.
- **Git Attributes**: Forced LF line endings for all text files.

## 17. Repository Governance

### 17.1 Version History Discipline

- Every PR MUST include release notes in `COMPLETE_DOCUMENTATION.md`.
- A Version entry is added ONLY AFTER the Pull Request has been created on GitHub.
- The "PR Link" field MUST contain the actual GitHub PR URL (no "TBD").
- Entries in "## 19. Version History / Changelog" must be chronological, with the LATEST entries appearing at the top.

### 17.2 PR Hygiene Rules

1. One feature per PR.
2. No mixed API + Mobile + Docs in the same PR unless explicitly requested.
3. Every PR must update `COMPLETE_DOCUMENTATION.md` + a changelog entry in the same file.
4. If scope drifts, stop and open a new PR.

### 17.3 Changelog Format (COMPLETE_DOCUMENTATION.md only)

- The changelog lives only in `COMPLETE_DOCUMENTATION.md`.
- Each entry must include:
  - Version
  - Date (YYYY-MM-DD)
  - Summary bullets
  - PR link

### 17.4 Push & Release Workflow (MANDATORY)

For EVERY change (code, infra, docs):

1. Create a branch: `feature/<short-scope>`
2. Commit changes with clear conventional messages.
3. Push branch to GitHub.
4. Open a Pull Request.
5. **ONLY THEN**:
   - Append a new version entry in `COMPLETE_DOCUMENTATION.md`.
   - Include: Version (SemVer), Date, Summary, Bullet list of changes, Files touched, and PR link.

### 17.5 Version Ownership

- Contributors may propose changes.
- Version numbers are controlled by the project owner.
- **Default rule**:
  - **Patch bump** (0.1.x) for infra, CI, docs, refactors.
  - **Minor bump** (0.x.0) only when new user-facing capability is added.

## 18. Deployment

- **API/DB/Storage**: Home Server via Docker + Cloudflare Tunnel.
- **App**: Flutter builds (Android/iOS).

## 20. MVP Scope Lock (Non-Negotiable)

### 20.1 Core Principles

- **India-first**: Data, terminology, and UI copy are India-specific.
- **Mammals Only**: No birds, insects, reptiles, or amphibians.
- **Conservation-first**:
  - No precise public coordinates in Protected Areas.
  - Grid-based masking for outside Protected Areas.
- **No Social**: No feeds, likes, comments, or DMs.
- **Self-Hosted**: Use FOSS (PostGIS, MinIO, Redis, MapLibre).

### 20.2 Feature Checklist

- [ ] **Auth**: Email/Password + Verification + Simple RBAC.
- [ ] **Logging**: Species, Count, Sex/Age (optional), Behavior, Date/Time.
- [ ] **Location**: Auto-GPS + Park/Gate/Session selection for PAs.
- [ ] **Media**: 1-5 photos with mandatory EXIF/GPS stripping.
- [ ] **User View**: "My Sightings" + Detail view (safe metadata only).
- [ ] **Hotspots**: Aggregated counts by Park/Gate or 10km Grid.
- [ ] **Admin**: CRUD for species/areas + Flagging/Moderation.

### 20.3 Non-Features (Do Not Build)

- No Explore/Community feed.
- No AI Species ID.
- No Offline-first sync (MVP relies on connectivity).
- No multi-country or non-mammal support.

## 21. MVP Build Plan

- **Milestone 1**: Core Infra (API + Worker + DB + MinIO) - **Done**.
- **Milestone 2**: Auth & Profile System (Verification + Roles) - **In Progress**.
- **Milestone 3**: Static Content & Seed Data (Mammals + Parks) - **Done**.
- **Milestone 4**: Sighting Logging Pipeline (GPS capture + Media stripping).
- **Milestone 5**: Protected Area Logic (Park/Gate/Session associations).
- **Milestone 6**: My Sightings & Detail Views.
- **Milestone 7**: Hotspot Aggregation Engine (Grid + PA stats).
- **Milestone 8**: Admin Moderation UI (NocoDB/Simple CRUD).
