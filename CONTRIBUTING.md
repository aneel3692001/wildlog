# contributing-hero.svg

```xml
<svg width="800" height="200" viewBox="0 0 800 200" xmlns="http://www.w3.org/2000/svg">
  <rect width="800" height="200" fill="#0a1f16"/>
  <path d="M0 160 Q 200 130 400 160 T 800 140" fill="none" stroke="#1b4332" stroke-width="2"/>
  <path d="M0 180 Q 200 150 400 180 T 800 160" fill="none" stroke="#1b4332" stroke-width="2" opacity="0.6"/>
  <line x1="100" y1="140" x2="100" y2="180" stroke="#6d4c41" stroke-width="2"/>
  <line x1="300" y1="145" x2="300" y2="185" stroke="#6d4c41" stroke-width="2"/>
  <line x1="500" y1="135" x2="500" y2="175" stroke="#6d4c41" stroke-width="2"/>
  <line x1="700" y1="130" x2="700" y2="170" stroke="#6d4c41" stroke-width="2"/>
  <text x="40" y="80" font-family="Arial, sans-serif" font-size="42" font-weight="800" fill="#f5f5f5">Contributing to WildLog</text>
  <text x="42" y="110" font-family="Arial, sans-serif" font-size="16" font-weight="400" fill="#f5f5f5" opacity="0.7">Precision in code. Respect for the wild.</text>
</svg>
```

# ethics-boundary.svg

```xml
<svg width="800" height="60" viewBox="0 0 800 60" xmlns="http://www.w3.org/2000/svg">
  <rect width="800" height="60" fill="#0a1f16"/>
  <path d="M20 30 H360 M440 30 H780" stroke="#1b4332" stroke-width="2" stroke-dasharray="10 5"/>
  <path d="M400 15 L420 25 V35 L400 45 L380 35 V25 Z" fill="none" stroke="#6d4c41" stroke-width="2.5"/>
  <circle cx="400" cy="30" r="4" fill="#6d4c41"/>
</svg>
```

# CONTRIBUTING.md

![Contributing to WildLog](./assets/contributing/contributing-hero.svg)

> **WildLog is built carefully. Contributions must be the same.**

WildLog is not a project that moves fast and breaks things. We move deliberately to protect what matters. If you wish to contribute, you must accept that our conservation ethics override convenience, engagement, and typical software growth patterns.

---

## Who This Project Is For

- 🌲 **Conservationists**: Those who understand that data can be a weapon if not handled with care.
- 🛠️ **Pragmatic Engineers**: Developers who find beauty in constraints and value stability over novelty.
- 📐 **Ethical Designers**: Designers who prioritize user responsibility and animal safety over digital engagement.

---

## Who This Project Is NOT For

We intentionally exclude certain contributions to maintain the project's integrity:

- **Growth Hackers**: We are not interested in features designed to "hook" users or maximize time spent in-app.
- **Social Strategists**: Proposals for public feeds, followers, or social discovery will be rejected.
- **Data Aggregators**: We do not want to become a public API for real-time precise wildlife tracking.
- **Engagement Farmers**: If a feature's primary value is "engagement," it does not belong here.

---

![Ethics Boundary](./assets/contributing/ethics-boundary.svg)

## Conservation & Ethics (Non-Negotiable)

These rules are absolute. Any Pull Request violating these principles will be closed immediately without debate.

1.  **Zero Precision Exposure**: No feature may expose precise GPS coordinates of sightings to the public.
2.  **No Disturbance Incentives**: We do not gamify sightings. There are no badges for "rare finds" or leaderboards that might encourage unethical wildlife tracking.
3.  **Mandatory Anonymization**: All public data views must be coarse-grained (10km+ cells) or strictly aggregated by official gate/park sessions.
4.  **Privacy by Default**: Media must be stripped of metadata before it leaves the server's control.

---

## Contribution Types Accepted

| Type              | Description                                         | Priority | Prior Discussion? |
| :---------------- | :-------------------------------------------------- | :------- | :---------------- |
| **Bug Fixes**     | Resolving functional issues in the API or App.      | High     | Optional          |
| **Security**      | Hardening data access or privacy boundaries.        | Critical | Recommended       |
| **Documentation** | Improving clarity in code or setup guides.          | Medium   | Optional          |
| **MVP Features**  | Features explicitly listed in the MVP build plan.   | High     | **Required**      |
| **Refactors**     | Improving maintainability within the current stack. | Low      | **Required**      |

---

## Contribution Workflow

We value discipline and clarity in our version history.

1.  **Fork & Branch**: Create a feature branch from `main`.
2.  **Atomic Changes**: One Pull Request should address exactly one concern.
3.  **Conventional Commits**: Use clear, structured commit messages (e.g., `feat:`, `fix:`, `chore:`).
4.  **Documentation**: Update `COMPLETE_DOCUMENTATION.md` if your change modifies any system behavior.
5.  **Merge Strategy**: We use **Squash & Merge** exclusively to maintain a clean history.

---

## Code & Design Principles

- **MVP Discipline**: If it isn't required for the core mission, it is technical debt.
- **Privacy by Default**: Protective measures are not "options"; they are the baseline.
- **Explicit over Clever**: We prefer boring, readable code over complex "magic."
- **Conservation before Convenience**: If a security measure makes the app harder to use but safer for wildlife, the safety stays.

---

## Pull Request Expectations

Before submitting a PR, ensure:

- CI builds are passing.
- All linting errors are resolved.
- The PR description clearly states the "Why" and the impact on conservation/privacy.
- Any UI changes are benchmarked against our premium dark conservation aesthetic.

_Refer to `.github/CODEOWNERS` for the relevant reviewers for each subsystem._

---

## Final Note

WildLog exists to protect wildlife first. Code comes second. We build slowly and with intent so that the animals we document can live undisturbed.

**Build with respect.**
