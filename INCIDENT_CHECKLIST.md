# WildLog – Incident Checklist

> **Read top to bottom. Do not improvise.**

---

## ⚡ Immediate Triage (First 2 Minutes)

- [ ] **Is data at risk?** (Privacy leak/Unauthorized access)
  - **YES**: Disable Cloudflare Tunnel immediately. Take app offline.
- [ ] **Is the app down?**
  - **YES**: Run `docker-compose restart api worker`.
- [ ] **Is the Database impacted?**
  - **YES**: Do **NOT** restart the DB container blindly. Check logs first (`docker-compose logs db`).

---

## 📋 Common Scenarios

### App Down / 502 Bad Gateway

- [ ] Verify `Cloudflared` service status.
- [ ] Check API container logs: `docker logs wildlog-api`.
- [ ] Check memory usage: `docker stats`.

### Sighting Uploads Failing

- [ ] Check MinIO health: Visit Console on port `9001`.
- [ ] Check Redis connection: `redis-cli ping`.
- [ ] Verify Worker is running: `docker logs wildlog-worker`.

### Suspected Privacy/GPS Leak

- [ ] Kill the tunnel.
- [ ] Audit the latest API responses via local curl.
- [ ] Verify `publicAreaLabel` is being sent instead of `rawLat/Lng`.

---

## 🛑 Absolute Stops

- **DO NOT** expose raw location data in any logs or public reports.
- **DO NOT** wipe the Database without a verified backup on disk.
- **DO NOT** push a hotfix commit directly to `main` without a rollback plan.

---

## ✅ Recovery Confirmation

- [ ] API responds with `200 OK` on health checks.
- [ ] Sighting list returns masked locations for non-owners.
- [ ] Worker processes a test image and strips EXIF.
- [ ] Incident logged in the operational diary.

---

**Stay calm. Think of the data. Protect the wild.**
