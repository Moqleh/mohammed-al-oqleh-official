# Bubble Rainbow — Jordan Edition
Original Android source: BubbleRainbow_FINAL_AR_EN_LanguageSwitch.zip (2026-08-31).
This browser port reimplements the original Java SurfaceView mechanics in Canvas:
10/9-column hex rows, seeded clustered layouts, collision and wall reflection,
match-three flood-fill, disconnected-cluster removal, combo score, shot limits,
and bomb/rainbow/guide power-ups. It corrects overlapping last cells in odd rows,
limits power-ups per level, and chooses from bubble colors remaining on the board.
The 60 deterministic levels are grouped into six Jordanian destinations. Progress
and options are saved locally; there is no account, advertising, or server.
Landscapes are optimized copies of the author's existing Mortal Order artwork.
Sound effects come from the Android project; the optional synthesizer melody is
an original short composition inspired by a Hijaz-style interval pattern.
Offline access is supported after the service worker caches assets.
Engine validation: 60 generated levels, 49 trajectory cases, match/drop,
power-ups, scoring, end states and pause. Complete playtesting of every level
and cross-device testing are still required.


## V3 — motion and level variety
Five seeded ceiling-connected layout profiles introduce curved, wave, tapered and stepped boards.
The visual layer uses cached glossy bubble sprites, a high-DPI canvas, animated regional backdrops,
live trajectory/landing preview, faster projectiles, recoil, impact rings, particles,
animated falling clusters, point popups and victory effects. Swap freely before shooting by tapping the waiting bubble, using the
Swap button or S; the existing three powers and local progress are preserved. The progress
meter is always visible, and reduced-motion preferences disable decorative animation.
Service worker v3 prefers network-first documents while keeping an offline fallback.

V4: direct tap on the waiting bubble, reversible swapping without consuming a shot, and a versioned offline cache.
