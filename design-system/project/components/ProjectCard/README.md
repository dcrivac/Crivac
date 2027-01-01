An app with its picture, status, one-line description and technologies. The whole card is one link to the app's page.

Provide `title`, `href`, `description`, `image`, `imageAlt`, `technologies`, and optionally `status` and `caption`. `variant`:

| Variant | For | Ground | Fill |
|---|---|---|---|
| `lead` | The one app to try first, at the full content width. Its picture sits beside the text from 1024px. `detail` adds a second sentence | `color-gray-900` | `black-a50` |
| `featured` (default) | Apps in the works, two across from 1024px | `color-black` | `gray-900-a50` |
| `compact` | The rest, two across from 768px | `color-gray-900` | `black-a30` |

- The title is the link and covers the card, so there are no icons over the picture and nothing else in the card to press. Keyboard focus outlines the whole card. "Learn More" on `lead` is only a cue; screen readers skip it.
- Images are real product screenshots, cropped to fill under a light `black-a10` scrim that clears on hover. Say what the image shows in `imageAlt`.
- `caption` sits in a `color-black` strip under the picture, never on it. When the content in a screenshot is made up, it says "Sample data".
- Describe the problem solved in one sentence: "Sorts a driver's delivery stops into a shorter route."
- Every card shows the first three technologies. `compact` clamps the description to three lines.
- On hover `lead` and `featured` lift 8px with `glow-card`; `compact` only brightens its border. With Reduce Motion on, nothing lifts or zooms.
