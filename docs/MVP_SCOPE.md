# WildLog MVP Scope Contract

## 1. MVP Mission

To provide a secure, privacy-first utility for Indian wildlife enthusiasts to log mammal sightings without compromising the safety of the animals or their habitats. We prioritize scientific data over social engagement.

## 2. In Scope

- **User Authentication**: Simple email/password login or anonymous device-based ID for early testing.
- **Sighting Logging**: Species name, count, timestamp, and location.
- **Location Privacy**: High-precision coordinates stored privately; low-precision/aggregated views for public/shared contexts.
- **Media Support**: Photo uploads with mandatory server-side EXIF/GPS metadata stripping.
- **My Sightings**: A simple, private list view of a user's own logs.
- **Hotspots (Aggregated)**: Coarse-grained density views to see where species are seen without pinpointing precise locations.
- **India Focus**: Pre-defined list of Indian states and protected areas.

## 3. Out of Scope (Prohibited)

- **Social Features**: No "follow" buttons, no user-to-user messaging, no public profile pages.
- **Public Feeds**: No real-time feed of sightings across the platform.
- **Leaderboards/Gamification**: No competitive rankings or badges for "rare" sightings to prevent unethical pressure on wildlife.
- **Social Sharing**: No direct "Share to Instagram/Twitter" integrations with precise location data.
- **Public Precision API**: No public API that exposes raw GPS coordinates.
- **Birds & Reptiles**: Focus is strictly on mammals and terrestrial animals for the MVP.

## 4. Conservation & Privacy Guardrails

- **Mandatory Masking**: Precise coordinates are _never_ returned in list views or search results by default.
- **EXIF Stripping**: All media must be physically stripped of metadata before being served.
- **Buffer Zones**: Public data views must use coarse grids (e.g., 10km cells) or aggregated park/gate labels rather than map pins.

## 5. MVP Definition of Done

- [ ] User can registration/login securely (or identify via device).
- [ ] User can log a mammal sighting with mandatory location permission.
- [ ] Precise location is stored in the database but withheld from public responses.
- [ ] EXIF data is verified as "clean" on all uploaded media.
- [ ] User can view a private list of their own sightings.
- [ ] API CI passes with 0 linting errors (MVP relaxation rules applied).
- [ ] Documentation reflects all current API endpoints.

## 6. Scope Change Process

Changes to this scope are only permitted via a dedicated Pull Request labeled `scope-change`. Such PRs require explicit approval from the project owner and must justify why the change does not violate our conservation-first principles.
