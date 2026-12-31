The fixed bar at the top of the page: the name on the left, section links on the right, and a menu button in their place on small screens.

Provide `brand`, `items` (one-word section names, shown capitalized), `onSelect(item)`, and `scrolled`, which you set to true once the page has moved more than 50px. `defaultMenuOpen` starts with the menu open.

- At rest it is clear. When `scrolled`, or while the menu is open, it takes `black-a80`, a `white-a10` hairline and `blur-nav`.
- Links are `color-gray-300` and turn `color-white` on hover, with an emerald to blue underline drawn from the left. Keyboard focus draws it too.
- Below 768px the links move into a menu behind a 42px button. It closes on Escape and when a section is chosen.
