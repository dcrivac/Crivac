An app with its picture, status, one-line description and technologies. The whole card is one link to the app's page.

Provide `title`, `href`, `description`, `image`, `imageAlt`, `technologies`, and optionally `status`, `caption` and `keep`. `variant`:

| Variant | For | Ground | Fill |
|---|---|---|---|
| `lead` | The one app to try first, at the full content width. Its picture sits beside the text from 1024px. `detail` adds a second sentence | `color-gray-900` | `black-a50` |
| `featured` (default) | Apps in the works, two across from 1024px | `color-black` | `gray-900-a50` |
| `compact` | The rest, two across from 768px | `color-gray-900` | `black-a30` |

- The title is the link and covers the card, so there are no icons over the picture and nothing else in the card to press. Keyboard focus outlines the whole card. "Learn More" on `lead` is only a cue; screen readers skip it.
- Images are real product screenshots, cropped to fill under a light `black-a10` scrim that clears on hover. Say what the image shows in `imageAlt`.
- Pictures are 2:1; side by side, featured ones are 224px high. `keep` (`top` or `top-left`) says which part to keep when that crops one.
- `caption` sits in a `color-black` strip under the picture, never on it. When the content in a screenshot is made up, it says "Sample data".
- The title is an `h2` on `lead`, an `h3` on the others.
- Describe the problem solved in one sentence: "Sorts a driver's delivery stops into a shorter route."
- Every card shows the first three technologies. `compact` clamps the description to three lines.
- On hover `lead` and `featured` lift 8px with `glow-card`; `compact` only brightens its border. The picture grows 3% on all three. A lifted card stays up while the cursor is at its bottom edge. With Reduce Motion on, nothing lifts or zooms.
