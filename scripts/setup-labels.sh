#!/usr/bin/env bash
set -euo pipefail

# Usage:
#   ./scripts/setup-labels.sh
# Or for a different repo:
#   REPO="owner/repo" ./scripts/setup-labels.sh
#
# Requires:
#   - GitHub CLI: gh
#   - Authenticated: gh auth login

REPO="${REPO:-}"

# If REPO not provided, use the current repo
if [[ -z "$REPO" ]]; then
  # gh can infer repo if you're in a cloned repo with an origin remote
  REPO_ARG=()
else
  REPO_ARG=(--repo "$REPO")
fi

upsert_label () {
  local name="$1"
  local color="$2"
  local description="$3"

  # Try to edit first; if it fails, create.
  if gh label edit "$name" "${REPO_ARG[@]}" --color "$color" --description "$description" >/dev/null 2>&1; then
    echo "Updated: $name"
  else
    gh label create "$name" "${REPO_ARG[@]}" --color "$color" --description "$description" >/dev/null
    echo "Created: $name"
  fi
}

echo "Setting up WildLog labels..."

# Core Workflow
upsert_label "bug"                 "D73A4A" "Something is broken"
upsert_label "enhancement"         "0075CA" "Feature or improvement"
upsert_label "documentation"       "0E8A16" "Docs-only changes"
upsert_label "data"                "5319E7" "Species, park, gate, or reference data issues"
upsert_label "question"            "D876E3" "Clarification or discussion"

# Scope & Priority
upsert_label "mvp"                 "1D76DB" "Required for MVP"
upsert_label "post-mvp"            "BFD4F2" "Explicitly out of MVP scope"
upsert_label "blocked"             "B60205" "Blocked by dependency or decision"
upsert_label "needs-review"        "FBCA04" "Awaiting maintainer review"
upsert_label "ready-to-merge"      "0E8A16" "Approved, awaiting merge"

# Technical Area
upsert_label "mobile"              "0052CC" "Flutter app"
upsert_label "api"                 "0052CC" "Backend (NestJS)"
upsert_label "worker"              "0052CC" "Background jobs (media, hotspots)"
upsert_label "infra"               "0052CC" "Docker, hosting, networking"
upsert_label "maps"                "0052CC" "Mapping and geospatial logic"
upsert_label "auth"                "0052CC" "Authentication / authorization"

# Conservation & Risk
upsert_label "conservation-sensitive" "FF8C00" "Impacts wildlife safety or location handling"
upsert_label "privacy-risk"           "E11D21" "May affect data privacy"
upsert_label "location-masking"       "FF8C00" "Related to GPS masking or aggregation logic"
upsert_label "media-safety"           "FF8C00" "EXIF, uploads, image handling"

# Contributor Guidance
upsert_label "good-first-issue"     "7057FF" "Safe entry point for new contributors"
upsert_label "needs-discussion"     "C2E0C6" "Requires design or scope discussion"
upsert_label "won't-do"             "8A8A8A" "Intentionally not planned (scope guard)"

echo "Done."
