# Agent Privilege Field Guide final-UI conversion

**Status:** locally verified **Owner:** curtismu7 **Tier:** 2

## Goal
Bring the existing guided field guide to the approved final UI while preserving every explanation, comparison, diagram and measured/UNVERIFIED disclosure. It has no live engine or business vertical pack.

## Acceptance criteria
1. Vendor only canonical AI-DEMO-Standalone `main` `da1b968c1eb3b4824cc2a685fb261a6a5669a052`; no open #865/#868/#874 delta or hand-edited vendored source. Regenerate every affected pin and prove byte equality.
2. Use the shared one-row desktop header and phone sheet, neutral tabs, shared View controls, presenter, Reset, one honest first-use modal, and visible focus. All nine guide destinations remain operable at desktop and 375px in light/dark.
3. Preserve all five console-section lessons, mental model, Workforce/CIAM comparison, six named diagrams, measured/UNVERIFIED labels, talk track and help content. Make no new product claim or real call.
4. Confirm from server code that no real call exists; if so, offer Mock only while keeping the guide's existing behavior reachable and labelled. If Real behavior must change, report it rather than guessing.
5. No business verticals, agent-run surface or Story mode is invented. Diagram sequences remain the default; no Flow view or recording is added.
6. Preserve the untouched app infrastructure and known baseline findings unless required for this conversion. Regenerate content and talk-track artifacts only through their existing commands; create `docs/FINAL-UI-CONVERSION.md`.

## Unhappy paths
- Slow/failed diagram retrieval keeps a named error and does not lose other tabs.
- Repeated Reset restores diagram positions and guide data.
- Long product names, long explanations, small screens, and blocked browser storage do not clip or strand navigation.
- An unavailable real mode is never presented as a real console operation.

## Out of scope
Tenant/gateway calls, deployment, Docker changes, recordings, shared-package edits, submodule pins and unrelated WIP. No merge without separate owner authorization.

## Protected
Teaching content and measured/UNVERIFIED semantics, API contracts, offline operation, diagram playback and reset, help/talk-track workflows.

## Verification plan
Record baseline tests/static findings and before screenshots; write failing-first UI regression checks; run Node 26 tests/build/doctor/conformance/pins/drift/content/canonical checks; drive a production build in a real browser at desktop/phone widths in light/dark; obtain independent exact-head review and explicit owner visual acceptance before any merge.
