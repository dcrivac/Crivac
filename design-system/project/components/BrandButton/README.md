The emerald button for the main action, with the shape and size of the base `Button`.

Provide the label as children. `variant`: `gradient` (default, with `glow-button`) for the one main action of a page, `solid` for form submits, `outline` for a quiet action below some text. Give any of them an `href` to make a real link. `loading` shows a spinner with `loadingLabel`.

- One gradient button per page.
- Labels are Title Case and say what happens: "Get Clipso", "Send Message", "See How I Build".
- Use `href` for anything that opens a page. Use a button only to submit or to change the page you are on.
- `solid` has no side padding of its own beyond the default; give it `w-full` in a form.
- While `loading`, the button ignores presses but keeps keyboard focus. It is `aria-disabled`, not `disabled`, and fades to 70%.
- Labels on `gradient` and `solid` are `color-black`, at least 5.8:1. Never set them in white.
- On hover both get lighter, not darker, so the label stays readable. Every variant grows 2%, except with Reduce Motion on.
- `gradient` and `solid` take a white focus ring (`focus-ring-on-emerald`); `outline` takes the emerald one.
