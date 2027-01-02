A picture on an app's own page, with its caption and a link to its full size.

Provide `src`, `name`, `alt`, the file's real `width` and `height`, and optionally `caption`.

- "View Full Size" sits under the picture on the right. Small text in a wide picture can't be read on a phone, so the link opens the file itself. It covers the picture, so pressing anywhere on it works.
- `name` tells the links apart for screen readers: "View Full Size: smart search". `alt` says what the picture shows.
- The picture is never cropped and has no scrim. It is `radius-xl` with a `white-a10` border.
- `caption` sits under the picture on the left. When the content is made up, it says "Sample data".
- On hover the link turns `color-white` and is underlined. Keyboard focus outlines the whole picture.
