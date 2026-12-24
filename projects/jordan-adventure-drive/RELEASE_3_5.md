# Jordan Adventure Drive 3.5.0
- Varied, deterministic six-sector layouts and smoother curves. 60 stages, three cars, strict twelve-gold/no-hit/time-limit finish retained.
- Route preview: upcoming objects and safe-side warnings, missed coin recovery, instant failed-run result on non-mine collision/fall, existing mine blast and automatic restart retained.
- Compact instruments, segmented progress, road-bound scenery, weather, consistent rear-sprite size and audio mixing using existing recordings.
- Existing save keys and public URL preserved; only 3.5 HTML and scoped service worker updated. Prior star/coin achievements are retained even though route layouts changed.
- Audited simulation: 180/180 assisted clean finishes; 0/180 straight-only successes; 68.14–123.39 seconds. 1,080 mine/finish/time-rule checks, 10 touch-input assertions, 1,920 ground views / 264,960 projection points (zero above seam), 2,160 mocked render frames, save and transition unit checks passed.
- The current executor lacked a working Chromium binary; actual physical-device performance and manual play across all stages are not certified. Canvas perspective arcade rather than full polygonal 3D.
