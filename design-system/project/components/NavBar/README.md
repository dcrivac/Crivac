The bar at the top of every page: the studio name on the left, page links on the right, and a menu button in their place on small screens.

Provide `brand`, `items` (a `label` and an `href` each) and `current`, the address of the page being shown. The bar turns solid by itself once the page has moved more than 50px; pass `scrolled` to set that yourself. `defaultMenuOpen` starts with the menu open.

- Links are real links to pages, and the studio name links home.
- Labels are Title Case, one to three words: "Apps", "How I Build".
- At rest it is clear. When scrolled, or while the menu is open, it takes `black-a80`, a `white-a10` hairline and `blur-nav`.
- Links are `color-gray-300` and turn `color-white` on hover, with an emerald to blue underline drawn from the left. Keyboard focus draws it too.
- The link to the current page is `color-white`, keeps its underline and has `aria-current="page"`. On an app's own page, "Apps" is marked with `aria-current="true"`.
- Below 768px the links move into a menu behind a 42px button. It closes on Escape, when a link is chosen and when keyboard focus leaves the bar.
- The page can be read with JavaScript off. Until the script runs, the bar stays at the top of the page and the menu button is hidden, because neither could work. The footer repeats the links.
