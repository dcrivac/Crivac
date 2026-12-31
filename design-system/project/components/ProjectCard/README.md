A project with its screenshot, status, description and technologies.

Provide `title`, `description`, `image`, `imageAlt`, `technologies`, and optionally `status`, `github` and `live`. `variant` is `featured` (default, two across) or `compact` (three across). Place it on `color-gray-900`.

- `compact` clamps the description to three lines and shows the first three technologies.
- Images are real product screenshots, cropped to 224px high (168px compact) under a `black-a40` scrim.
- Describe the problem solved, then how it works. Say what the image shows in `imageAlt`.
- On hover `featured` lifts 8px with `glow-card`; `compact` only brightens its border.
