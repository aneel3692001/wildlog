# WildLog – Security Overview

![Ops Hero](./assets/ops/ops-hero.svg)

> **Core Intent**: Security exists to protect wildlife data, not to chase perfection.

---

## 🛡️ Threat Model

WildLog protects **Trust and Wildlife**. Our primary adversaries are:

1. **Bad Actors**: Seeking precise location data for poaching or exploitation.
2. **Over-Tourists**: Seeking "exact spots" for photography, causing safari pressure.
3. **Automated Scrapers**: Attempting to harvest sightings data.

---

## ⚖️ Security Principles

- **Least Privilege**: Services only have access to the buckets and tables they require.
- **Minimize Exposure**: Internal database and infrastructure are NEVER exposed to the public internet.
- **Defense at the Edge**: Cloudflare filters and rate-limits traffic before it hits our servers.
- **Data over Uptime**: We will take the service offline rather than risk a data leak.

---

## 🧱 Boundaries & Controls

![Security Boundary](./assets/ops/security-boundary.svg)

1. **The Perimeter**: Cloudflare Tunnels provide a secure connection without open inbound ports.
2. **Reverse Proxy**: All traffic is authenticated and validated at the edge.
3. **Application Control**: JWT-based auth with mandatory email verification for all logging activity.
4. **Spatial Privacy**: Mandatory PostGIS grid-masking for public APIs. No public queries can return raw coordinates.

---

## 📢 Vulnerability Handling

We appreciate responsible disclosure. If you find a security or privacy vulnerability:

1. **Email us directly** (refer to the project owner's contact info).
2. **Do not open public GitHub issues** for security vulnerabilities.
3. Provide a clear description and steps to reproduce.

_Note: We do not offer bug bounties. We protect wildlife out of conviction._

---

## 🚨 Incident Security Response

![Incident Response](./assets/ops/incident-response.svg)

### Immediate Shutdown Triggers

The service will be set to `Maintenance Mode` or taken offline if:

- Unauthorized access to the `sightings` table is detected.
- The `Media Processor` (EXIF stripper) is bypassed.
- An unprotected API endpoint returns raw GPS coordinates.

---

## 🚫 What We Will Not Do

- **No Public APIs**: We do not provide an open API for third-party apps.
- **No Social Graphs**: We do not track who knows whom.
- **No Third-party Tracking**: No Google Analytics, no Facebook Pixels, no trackers.

---

## 🌿 Closing Statement

WildLog is a vault, not a gallery. We secure data because accurate information is a tool for conservation, but leaked information is a tool for destruction.

**Firm. Quiet. Secure.**
