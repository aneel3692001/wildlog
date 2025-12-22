# WildLog

WildLog is an **India-first, conservation-focused community application** for logging mammal and terrestrial animal sightings.

It functions as a **data-driven field logbook** for wildlife enthusiasts, naturalists, photographers, guides, and researchers who want to document sightings responsibly within the Indian subcontinent.

WildLog is inspired by the rigor and trust of platforms like eBird, but it is **strictly limited to mammals and animals**.  
It does **not** support birds, insects, or reptiles.

----

## What WildLog Is

WildLog allows **verified users** to:

- Log mammal and animal sightings
- Upload supporting photographs
- Record sightings with conservation-aware location handling
- Maintain a personal log of observations
- View **aggregated wildlife hotspots**, not precise locations

WildLog is designed as a **shared field notebook**, not a social network.

---

## What WildLog Is Not

- Not a social media platform
- Not a tourism or safari promotion app
- Not a real-time wildlife tracking tool
- Not an influencer or engagement-driven product

If a feature compromises conservation, it does not belong in WildLog.

---

## Conservation & Privacy (Non-Negotiable)

Exact location data is intentionally masked to protect wildlife from poaching, disturbance, and unregulated tourism.

### Inside Protected Areas

( National Parks, Wildlife Sanctuaries, Tiger Reserves, Conservation Reserves )

- Sightings are logged by:
  - Park
  - Safari Gate / Zone
  - Safari Session (Morning / Evening)
- Precise GPS coordinates are **never shown publicly**
- No exact map pins are rendered inside protected areas

### Outside Protected Areas

- GPS coordinates are captured but **never exposed directly**
- Public location data is:
  - Rounded or
  - Aggregated into grid-based cells
- Raw latitude/longitude is not visible to users

### Media Safety

- EXIF metadata is stripped from all uploads
- Thumbnails are used by default
- Original media is never auto-loaded

These safeguards are core to the product and cannot be bypassed.

---

## Scope (MVP)

- India-only
- Mammals and terrestrial animals only
- Email-verified users
- Aggregated hotspots (7-day and 30-day views)
- Admin-moderated species and protected-area data
- No paid APIs or services

---

## Tech Stack

- **Mobile**: Flutter (Android & iOS)
- **Backend**: NestJS (Node.js + TypeScript)
- **Database**: PostgreSQL with PostGIS
- **Storage**: MinIO (S3-compatible)
- **Cache / Jobs**: Redis + BullMQ
- **Maps**: MapLibre + OpenStreetMap (Free & Open Source)

---

## Architecture

WildLog uses a **hybrid hosting model**:

- **API, Database, Storage, Workers**  
  Self-hosted infrastructure (Home Server or VPS) using Docker Compose

- **Access Layer**  
  Securely exposed using Cloudflare Tunnels (TLS, WAF, rate limiting)

- **Static Website / App Shell**  
  Hosted separately on shared hosting

This approach keeps costs low while maintaining control over data and privacy.

---

## Local Setup (High Level)

1. **Infrastructure**  
   Navigate to `/infra` and run:

## Docker Compose

2. **Backend API**  
   Navigate to `/services/api`, install dependencies, and start the dev server.

3. **Mobile App**  
   Open `/apps/mobile` in your Flutter environment and run the app.

For **full setup instructions, environment variables, API contracts, data models, and deployment details**, refer to:

📄 `COMPLETE_DOCUMENTATION.md`

---

## Documentation & Governance

WildLog uses a **single source of truth** for all technical and product documentation:

📄 **`COMPLETE_DOCUMENTATION.md`**

Every feature, fix, architectural change, and deployment decision is recorded there.  
If something is not documented, it does not exist.

---

## Contributing

Contributions are welcome from developers who respect WildLog’s conservation-first principles.

Please read **`CONTRIBUTING.md`** before opening issues or pull requests.  
Pull requests that do not update `COMPLETE_DOCUMENTATION.md` will not be accepted.

---

_WildLog is built for the conservation of India’s wildlife.  
Responsibility comes first._
