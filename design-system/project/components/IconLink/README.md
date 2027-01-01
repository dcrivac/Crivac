A link shown as a single icon, for profiles and email.

Provide `icon` (from `Icons`), `label` (read by screen readers) and `href`. `variant`: `glass` (default), `square`, `overlay` or `overlay-sm`.

- `glass` is the one in the hero. The site does not use the other three now: project cards no longer have icons over the picture.
- Order them GitHub first, then email.
- `glass` and `square` are 42px, `overlay` 35px, `overlay-sm` 28px. Prefer the larger ones for touch.
- On hover `glass` tints, glows, grows 15% and tilts 5 degrees. `square` and the overlays fill with `color-emerald-500` and their icon turns `color-black`. With Reduce Motion on, only the colors change.
