The emerald button for the main action, built on `Button`.

Provide the label as children. `variant`: `gradient` (default, with `glow-button`) for the one hero action, `solid` for form submits, `outline` for a quiet action below a list. `loading` disables it and shows a spinner with `loadingLabel`.

- One gradient button per page.
- Labels are Title Case verbs: "View My Work", "Send Message".
- `solid` has no side padding of its own beyond the default; give it `w-full` in a form.
- Labels on `gradient` and `solid` are `color-black`, at least 5.8:1. Never set them in white.
- On hover both get lighter, not darker, so the label stays readable.
- `gradient` and `solid` take a white focus ring (`focus-ring-on-emerald`); `outline` takes the emerald one.
- Give `outline` an `href` when it leaves the page, as "View More on GitHub" does, so it is a real link.
