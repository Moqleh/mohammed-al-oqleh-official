# Jordan Adventure Drive — campaign release candidate 1.0.0
Original free browser game, published without external paid services. The prior single-course prototype is preserved at prototype.html and the old QA page is unchanged.

## Implemented
- 60 deterministic stages in six Jordanian landscape-inspired worlds; distinct terrain palettes/scenery, varied configurations of narrow lanes, grades, bridges, jump ramps, moving decks, shallow crossings, timed gates, moving rocks/logs/crates, cargo damage, weather and time limits.
- Three vehicle profiles, original Explorer model with different proportions, paint and attached geometry; sidegrade steering tuning only. These are variations of one original chassis rather than three independently modeled vehicles.
- Quick Play advances to the next unlocked stage; selectable unlocked stages, 3-star objectives, one-time token/stage/star rewards, earned coins, garage, Arabic/English, controls for keyboard/multitouch, pause, restart and checkpoint recovery.
- IndexedDB transaction-first saving, localStorage fallback (Web Locks when available) or session-only storage; balances derived from unique stage records and purchased items. The prototype's best time is not migrated because its course differs. No account/sync/online leaderboard.
- Scoped service worker cache, update waits for old clients to close; installable manifest. Audio cues reuse existing user-project feedback effects. No soundtrack or engine audio.
- WebGL original geometry; Canvas compatibility uses lightweight geometry and the same simulation. Both are stylized, not photorealistic, and their layout variants are component-based rather than 60 individually hand-modeled worlds.

## Evidence before publication
- test-sim.cjs: 180 simulation drives (one per level/vehicle); all 180 completed and scored 3 stars using a scripted controller. Not manual playtests, not hardware benchmarks.
- test-render.cjs: 60 levels x 3 vehicles through both renderer code paths with mocked drawing calls; max 12,288 submitted triangles / 18 calls in sampled WebGL scenes; max 2,995 submitted triangles / 15 calls in sampled software scenes. Not GPU measurements.
- test-save.cjs: localStorage fallback, monotonic rewards, no replay duplicate, vehicle unlock, no duplicate purchase charge. Not Safari private mode or real browser multi-tab certification.
- Raw first-content files ~201 KB (55 KB separate gzip estimates), not measured network transfers.
- No native browser executable was available in the local execution environment. Live browser smoke tests are separate. Real iPhone/Android sustained FPS, input-to-display latency, private mode, multi-tab, offline, human playtests and original Godot/Three.js comparison remain unverified. This release does not certify the original v1.1 G0–G4 gates.
- No real money purchases, backend, external asset marketplace or online leaderboard.

## Rollback
Restore the preceding Git commit's index.html and sw.js (or open prototype.html). Keep the original prototype database separate from the campaign database. Existing campaign progress is not reset.

## Live publication verification and 1.0.1 visual refinement
- GitHub Pages published the 1.0 campaign. Portfolio quality-check workflow passed.
- Live cloud-browser smoke test: Stage 01 finished in 00:11 game time, three tokens and three gates, 0 resets, 0 hits, three stars, +75 coins; Stage 02 opened, and the 75 coins/3 stars/Stage 02 remained after reload. Garage and Arabic UI opened.
- 1.0.1 renders original high-detail Explorer car sprites from the existing Blender model in Canvas compatibility; WebGL still uses the original 3D mesh. Simplified compatibility terrain geometry remains.
- Added versioned script names to prevent active old service workers from returning outdated scripts on a network navigation.
- The cloud environment is not a reference mobile or laptop and timing observed there is not evidence of device performance. Physical-device benchmark acceptance remains open.
- 1.0.2 mirrors the menu preview camera in Arabic so the vehicle is not hidden by the RTL menu.
