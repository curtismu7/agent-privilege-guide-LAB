# Final UI conversion: agent-privilege-guide-LAB

Date: 2026-12-02

Canonical source: AI-DEMO-Standalone `main` `da1b968c1eb3b4824cc2a685fb261a6a5669a052`; open #865/#868/#874 deltas deliberately excluded.

Classification: guided field guide · agent run **none** · business verticals **none** · Story mode **none** · video take/e2e **none**.

State: **CONVERSION VERIFIED LOCALLY; independent exact-head review, PR CI and explicit owner visual acceptance remain required. Draft, unmerged.**

- [x] **B0 — Scope and preservation.** Based on `6415fecc230de7da1ba15b1b16c87db04d502919` in the isolated `final-ui/convert` worktree. All nine destinations, all five console-section lessons, mental model, Workforce/CIAM comparison, six diagrams, Facts measured/UNVERIFIED wording, help, talk track, presenter, Reset, version and Shelf remain. No agent-run, Story, recording, new product claim or business vertical was invented.
- [x] **B1 — Canonical files and palette.** Fourteen production/test file comparisons (standalone-ui, th-bridge, TopMenu + CSS + ReleaseNotes, ModeModal + CSS, FloatingDialog + CSS and the five diagram-kit files) are byte-equal to the named canonical revision. Pins were regenerated; no vendored file was hand-edited. The app-owned aliases read the shared scale and palette.
- [x] **B2 — Header and compact navigation.** Shared TopMenu owns View (theme and Small/Medium/Large), Present, Talk track, Help, version, Reset and Shelf. All nine links stay in a keyboard-focusable, horizontally scrollable inline strip at 900px and above; compact screens and the 900–1199px collapsed-tool interval have the shared Menu sheet. Phone Present, Talk track, Shelf, Help, version, Reset, theme/text controls and navigation are exercised, not merely rendered. One neutral selected treatment and one red Simulate action are retained.
- [x] **B3 — Honest Mock-only operation.** No live engine or outbound console/gateway call exists. The shared first-use modal states simulated/MOCK once per session; there is no persistent badge or nonfunctional Real control. Legacy `MODE=real`/`APG_MODE_REAL=1` safely starts Mock; `/api/info` reports `mode:"mock"`, `simulated:true`, `realAvailable:false`, and Real POST returns 409. Help no longer claims a Real switch or old theme-select exists.
- [x] **B4 — Diagram and teaching workflows.** Every named diagram loads from the existing API; Simulate, Pause, Next, step labels, movable/expandable boxes, details, Copy link and Reset positions work. The long-name probe wraps without page overflow. Guide and measured/UNVERIFIED content are unchanged.
- [x] **B6/B7 — Inapplicable surfaces.** No Agent-run topology, Story, recording or video was added. Canonical `diagramKit.test.js` stays byte-identical; only its optional Agent-run integration case becomes an explicit todo in Vitest. The test-only import stub throws if that case runs, and production does not use that transform.
- [x] **B8 — Local automated evidence.** The Air remained unreachable (`air-test` exit 3); the documented local Node `v26.8.2` fallback was used.
  - `npm test`: **43 server + 100 web + 19 packaging = 162 passing and one explicit optional topology todo**. Nine web test files ran.
  - `npm run build`: **227 modules**, `index-D7v9Zxnw.css`, `index-D5SozTMb.js`. Content pack and talk-track generation complete without tracked drift.
  - Fourteen canonical byte comparisons and all affected pin checks pass. Canonical standalone-ui/hash, CSS drift, no-AI-attribution, gitleaks, generated-artifact and `git diff --check` checks pass.
  - Enforced UI patterns: **2/2 pages clean**. Legacy JsonPane T5/S1 advisories are reported, not silently edited. Conformance: **0 failed, one deferred-k8s advisory**.
  - Full `doctor` content/mode/bind/netguard and `port-free` checks pass on Node v26.8.2 after stopping only the owned local verification listener.
- [x] **Failing-first regressions.** Compact sheet tool coverage initially failed because Shelf was absent. The shared-TopMenu Shelf URL and 900–1199px tool-access repair then passed 11 focused header/router tests. Earlier Mock-only, token, diagram, pin and modal regressions have their corresponding repairs. The full canonical diagram-kit test first exposed its absent optional Agent-run import; the established throwing-stub/todo treatment preserves its bytes and does not pretend topology coverage.
- [x] **B9 — Production browser evidence.** The isolated no-Real server serves the production bundle on `127.0.0.1:7826`, reports Mock/no Real, and has no tenant configuration. No Docker/container, deployment or external tenant was used.
  - **Ten viewport/theme cells:** 1600/1280/900/768/375 × light/dark, no horizontal document overflow and no page errors. Header heights at default text were 60.34px at 1600/1280, 49.56–50.19px at 900/768, and 58.19px on the phone. Every destination was exercised in each cell through its visible inline or sheet navigation.
  - **40 axe scans:** mental-model, agent-registry, diagram, facts at every viewport/theme cell; WCAG A/AA/2.1AA tags, zero detected violations. These are Chromium/axe findings, not a screen-reader certification.
  - Six diagram flows, desktop presenter/talk-track/help/Reset/View, compact Present/talk-track/version/help/Shelf/View and native 200% zoom pass. Long-name, Help, modal, zoom and all viewport screenshots were inspected; a ten-cell contact sheet and individual images live outside the repo under `/private/var/folders/mr/z8wwjmr13c30csw2p9btb1q00000gp/T/opencode/privilege-guide-browser/`.
  - Shared Large is **18px**, not 200%: its measured 1600px header is **66px**, slightly above the standard's 64px default-text target. This is explicitly open for visual acceptance rather than changing the pinned TopMenu. Native 200% zoom folds to the sheet with no horizontal overflow.
- [x] **Feature checklist / N/A.** Nine destinations, comparison, diagrams, measured/UNVERIFIED facts, Shelf, presenter, Help, version and Reset verified. Business cast/AirGuard: N/A (the guide has no business vertical). Export/import, saved Story, docked chat, Real login and tenant verdicts: N/A (none exists). No export or live interaction is claimed.
- [ ] **B10/B11 — Review and publication.** Pending independent exact-head review, final CI, draft PR and owner visual acceptance. No merge, deployment, container change, submodule pin or shared-source edit is performed.

## Parked / limits

1. Owner visual acceptance and the shared-Large 66px header exception remain open.
2. One inapplicable Agent-run topology todo; no such feature is introduced.
3. Real-console use, real screen readers, multiple browser engines and export/import are not claimed. Axe/geometry checks and screenshots do not replace owner visual acceptance.
4. No durable cross-app lesson is promoted: the compact navigation and heading repairs are app-owned; the optional diagram-kit test handling follows the already reviewed converted-lab pattern. Any shared Large-text change would require a separate canonical PR.
