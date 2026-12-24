# Jordan Adventure Drive — G0.5 / mini-G0-G1 device test

**Status:** exploratory v4 only; no G0/G1 acceptance or production-engine approval.  
**Cost:** $0 external. No paid service, no new content before reference-device test.  
**Build:** public v4 core Git blob `7c6963f2994c5dc80549c22c0db585e95b710d48`, test copy v4-QA1.  
**Test URL:** https://moqleh.github.io/mohammed-al-oqleh-official/projects/jordan-adventure-drive/qa.html  
**Public URL:** https://moqleh.github.io/mohammed-al-oqleh-official/projects/jordan-adventure-drive/?v=4

## Actual implementation
- Custom WebGL renderer and hand-written vehicle / track simulation, not Three.js, Rapier, Godot or a vehicle physics middleware.
- Canvas 2D software projection of 3D geometry at startup when WebGL is unavailable. Context loss during play displays a recovery/reload prompt; no seamless hot switch.
- IndexedDB-first best-time single-record transaction, localStorage fallback, memory-only result if writes fail. No upgrade/reward ledger or cross-device sync. Game QA copy writes to separate keys / database.
- PWA manifest and scoped service worker; no forced skipWaiting. Private-window persistence and updates during actual runs not yet proven.
- Production first-content source files: 147,649 bytes uncompressed; 35,282 bytes separately gzip-compressed locally. This is not a device network transfer measurement. Static submitted geometry: 30,427 triangles WebGL (max six draws) or 17,556 Canvas in the initial loaded scene, from deterministic headless instrumentation; operational measurement still required.

## Proposed mini-gates (no signoff inferred)
| Area | Test | Evidence / target |
| --- | --- | --- |
| mini-G0 | iPhone SE 2020 and Redmi Note 11, or owner-approved equivalents; laptop if available | Actual device label, OS/browser, screenshots/video; export JSON; no inferred hardware |
| mini-G0 | 3 cold and 3 warm navigations per device | Download JSON before each reload; clear only designated QA site data where safe, never production saves without backup. Trial declaration self-reported. Target production first-control median <8s on defined 4G; use controlled shaping and separate wall-clock evidence; QA render-submission metrics are proxies. |
| mini-G0 | WebGL vs Canvas compatibility on same device | Report actual renderer, raw frame times, errors, triangles/draw calls. No equivalence to Three.js/Rapier vs Godot. |
| mini-G1 | 10 consecutive manual completions per device | Record success / failures, tokens, resets; record actual gameplay video; no invisible clipping. Mobile mean ≥30 FPS and p95 frame ≤40ms; laptop mean ≥60 FPS. |
| mini-G1 | Physical input and reset | Tap/keyboard → frame submission proxy p95 <100ms; reset proxy <2s; validate input-to-display with external camera if required. |
| mini-G1 | 10-min automated soak, visible tab | Report actual interval + active frames, distinct from human runs. Background/paused tests invalid; no pass based on automated runs alone. |
| mini-G1 | Storage, orientation, RTL | Run isolated IDB/LS checks; use private window, refresh/revisit QA best score, portrait/landscape, multi-touch, update/reopen. Full rewards ledger not implemented. |
| mini-G1 | 2–3 player opinions | Human comments on steering and readability; directional, not statistically conclusive. |

## Risk / stop register
| Risk | Detection / mitigation | Status |
| --- | --- | --- |
| WebGL fails on mobile or context loss | QA renderer/error report; Canvas startup fallback, reload after context loss. Measure GPU devices before expanding. | Open |
| Slow Canvas or thermal throttling | Raw un-clamped rAF, 10-minute foreground soak; tune geometry, limit software resolution. | Open |
| Touch cancellation / multi-touch / cropped HUD | Actual iOS/Android landscape+portrait, simultaneous steering+gas and browser focus changes. | Open |
| Best time lost / storage blocked | Isolated IDB transaction/abort/concurrency probes; real private/refresh test; report memory-only. | Open |
| Stale service worker | Versioned public link; validate upgrade after active run and offline reload without deleting user data. | Open |
| Engine lock-in | Do not expand to ten stages before owner-approved measured engine decision; comparison with Godot/Three.js is outstanding. | Open |

**Acceptance:** QA dashboard is instrumentation, not a certificate. Export reports and attach video/manual observations; evaluate device results before production expansion. The owner has not approved relaxing v1.1's original engine-comparison gate. No G0/G1 completion claimed.
