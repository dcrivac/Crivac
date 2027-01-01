The top of an app's own page: its name, status, tagline, one action and the platforms it runs on.

Provide `name`, `status`, `tagline`, `platforms` (a list, shown with dots between) and the action as children: one gradient `BrandButton` with an `href`.

- Place it first on the page, on `color-black`. Its `space-28` top padding clears the nav bar.
- "Apps", above the name, always links back to the list on the home page. It is built in.
- `name` is the page's `h1`, so nothing else on the page is one.
- The action matches the status. An app people can use gets its own link: "Get Clipso", "Try It". One in development gets "Email Me When It's Ready", which goes to the `NotifyForm` lower down.
- Leave `platforms` empty until they are decided.
- The row holds to `app-width`, and the tagline to `reading-width`.
