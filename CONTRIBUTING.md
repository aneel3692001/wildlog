# Contributing to WildLog

Thank you for your interest in contributing to **WildLog**.

WildLog is a conservation-first, India-focused project dedicated to the responsible documentation of mammal and terrestrial animal sightings.  
We welcome contributors who value **data integrity, privacy, and long-term impact** over feature velocity.

Please read this document carefully before contributing.

---

## Core Principles

By contributing to WildLog, you agree to uphold the following principles:

- **Conservation comes first**  
  Wildlife safety and data privacy always take priority over features or convenience.

- **Accuracy over novelty**  
  This is a research-aligned logging tool, not an experimentation playground.

- **No social-media behavior**  
  WildLog is not a feed, not a community leaderboard, and not an engagement product.

If a contribution weakens conservation safeguards, it will not be accepted.

---

## Code of Conduct

- Be respectful and professional in all interactions.
- Assume good intent and communicate clearly.
- Keep discussions factual and solution-oriented.
- Maintain neutrality and accuracy in species and location data.

Harassment, dismissive behavior, or casual handling of sensitive data will not be tolerated.

---

## Repository & Branch Rules

WildLog follows a strict branching model:

- `main`  
  Production-ready, stable, deployable code only.

- `develop`  
  Integration branch for upcoming releases.

- `feature/*`  
  Short-lived branches for specific features or bug fixes.

Never commit directly to `main`.

---

## Mandatory Documentation Rule (Non-Negotiable)

WildLog follows a **Single Source of Truth** policy.

📄 **`COMPLETE_DOCUMENTATION.md`**

Every pull request **MUST** update this file in the **same PR**.

Your documentation update must clearly state:

- What changed
- Why it changed
- Files or paths affected
- New or modified environment variables (if any)
- API changes (if any)
- Database schema or migration change
