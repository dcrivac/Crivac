The result of sending a form, shown right under its button. It replaces pop-up messages.

Provide `state` (`idle`, `sending`, `sent` or `failed`), and `sent` and `failed`, each a `title` and a `text`. It shows nothing while `idle` or `sending`. `email` is the address offered after a failure.

- Keep it on the page from the start, so screen readers hear the message when it appears.
- Sent is `color-emerald-400` in an `emerald-500-a50` border, failed is `color-red-400` in a `red-400-a50` one. The title says which it is, so color is never the only sign.
- After a failure, keep what was typed and say only what is known: "Your message may not have sent".
- On a short screen it scrolls into view.
