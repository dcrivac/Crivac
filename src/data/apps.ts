export type AppStatus = 'Shipped' | 'Beta' | 'In development'
export type AppAction = { kind: 'link'; label: string; href: string } | { kind: 'notify' }
export interface CardImage {
  src: string
  alt: string
  width: number
  height: number
  caption?: string
  /** The part to keep when a card crops the picture. The middle, if left out. */
  keep?: 'top' | 'top-left'
}
export interface AppImage extends CardImage {
  /** A few words for the link to the full-size picture. */
  name: string
}
export interface StudioApp {
  slug: string
  name: string
  status: AppStatus
  placement: 'lead' | 'featured' | 'compact'
  platforms: string[]
  technologies?: string[]
  tagline: string
  points: string[]
  how: string
  action: AppAction
  price?: string
  privacyUrl?: string
  sourceUrl?: string
  /** Pictures for the app's own page, the main one first. */
  images: AppImage[]
  /** A wide picture for the app's card, when images[0] is too tall to crop well. */
  card?: CardImage
  claude: string
}

export const apps: StudioApp[] = [
  {
    slug: 'clipso',
    name: 'Clipso',
    status: 'Shipped',
    placement: 'lead',
    platforms: ['Mac'],
    technologies: ['Swift', 'SwiftUI', 'NaturalLanguage'],
    tagline: 'Finds what you copied by meaning, not just keywords.',
    points: [
      'Smart search, part of Pro, can find a clip when you remember the idea but not the words.',
      'Filter your clips by type, such as code, links or email, or add your own tags. Both are free.',
      'Press Command-Shift-V in any app to open your clipboard history.',
      'Your clipboard history stays on your Mac.',
    ],
    how: "I built Clipso in Swift and SwiftUI as a menu bar app. Smart search needs Pro. It ranks clips by keyword match, closeness in meaning and how recently you copied them, using Apple's on-device NLEmbedding to compare meaning in English. The free plan keeps up to 250 clips for up to 30 days. Clipso only goes online to activate or check a Pro license.",
    action: { kind: 'link', label: 'Get Clipso', href: 'https://clipso.app/' },
    price: 'Free. Pro is $7.99 a year or $29.99 once.',
    privacyUrl: 'https://clipso.app/privacy-policy.html',
    sourceUrl: 'https://github.com/dcrivac/Clipso',
    images: [
      {
        src: '/projects/clipso/history.webp',
        name: 'clipboard history',
        alt: 'Clipso clipboard history with code, text, email and link clips, each with its source app',
        width: 800,
        height: 1000,
        caption: 'Sample data',
      },
      {
        src: '/projects/clipso/smart-search.webp',
        name: 'smart search',
        alt: 'Clipso smart search for grocery shopping, finding a note about oat milk, lemons and bread',
        width: 800,
        height: 1000,
        caption: 'Sample data, Pro feature',
      },
      {
        src: '/projects/clipso/tag-filter.webp',
        name: 'tag filter',
        alt: 'Clipso showing only the three clips tagged Storefront',
        width: 800,
        height: 1000,
        caption: 'Sample data',
      },
    ],
    card: {
      src: '/projects/clipso/card.webp',
      alt: 'Clipso smart search finding a shopping note from the words grocery shopping',
      width: 1200,
      height: 600,
      caption: 'Sample data, Pro feature',
    },
    claude:
      'Claude helped me build smart search, move the license server to Cloudflare and fix a crash, gone since version 1.0.4, that came from closing a window.',
  },
  {
    slug: 'quickroute',
    name: 'QuickRoute',
    status: 'In development',
    placement: 'featured',
    platforms: ['iPhone', 'Android'],
    technologies: ['Flutter', 'Dart', 'Google Maps'],
    tagline: "Sorts a driver's delivery stops into a shorter route.",
    points: [
      'Search for an address and pick it from the suggestions instead of typing it all out.',
      'See your stops on a map, with the estimated time and distance for the whole route.',
      'Open a finished route of up to 10 stops in the Google Maps app with one tap.',
      'Your stop list is saved on your phone, so it is still there if the app closes mid-route.',
    ],
    how: 'I built QuickRoute in Flutter, and the route is worked out on the phone. For up to 12 stops it finds the shortest possible order with the Held-Karp algorithm. For longer lists it starts with the nearest stop each time, then improves the order with 2-opt and Or-opt swaps. Distances are straight lines between stops for now, so times are estimates and do not use live traffic.',
    action: { kind: 'notify' },
    privacyUrl: '/quickroute/privacy',
    images: [
      {
        src: '/projects/quickroute/optimized-route.webp',
        name: 'optimized route',
        alt: 'QuickRoute screen titled Optimized Route, with the total time, distance and number of stops above a numbered list of San Diego landmarks',
        width: 640,
        height: 1391,
        caption: 'Sample data',
      },
    ],
    card: {
      src: '/projects/quickroute/card.webp',
      alt: 'QuickRoute summary for a six-stop route: about 24 minutes saved, 59 minutes in total and 12.8 miles',
      width: 1200,
      height: 600,
      caption: 'Sample data',
      keep: 'top-left',
    },
    claude:
      'Claude helped me replace a route search that froze the app at nine or more stops with the one it uses now.',
  },
  {
    slug: 'blackjack',
    name: 'Velvet 21',
    status: 'In development',
    placement: 'featured',
    platforms: [],
    technologies: ['JavaScript'],
    tagline: 'Free-play blackjack that teaches you the right move, and why.',
    points: [
      'Get the right play and a short reason after every practice hand.',
      'Work on hard hands, soft hands or pairs, whichever gives you trouble.',
      'Open the full strategy chart and see where your hand sits once you have answered.',
      'Table coaching tells you the better play as soon as you miss it.',
    ],
    how: "At most tables, your choice is checked against a basic strategy chart, with its own version for single deck. The explanation is built from your hand and the dealer's card. One table offers free doubles and splits, and there the advice is simply to take them. The card rules and the strategy are kept apart from the screens and have their own tests.",
    action: { kind: 'notify' },
    images: [
      {
        src: '/projects/blackjack/explanation.webp',
        name: 'practice hand',
        alt: 'Velvet 21 practice hand, a soft 18 against a dealer 9. The player chose Stand, and the trainer explains why the book play is Hit',
        width: 1600,
        height: 837,
        keep: 'top',
      },
      {
        src: '/projects/blackjack/strategy-chart.webp',
        name: 'strategy chart',
        alt: 'Color-coded basic strategy chart for hard totals, soft totals and pairs, with the square for the last hand outlined',
        width: 1000,
        height: 1070,
      },
    ],
    claude:
      'Claude worked with me on the prototype, including the card rules, the strategy trainer and their tests.',
  },
  {
    slug: 'yard-picker-pro',
    name: 'Yard Picker Pro',
    status: 'Beta',
    placement: 'compact',
    platforms: ['Web'],
    technologies: ['TypeScript', 'Cloudflare Workers', 'D1'],
    tagline: 'Tells junkyard pickers which cars and parts are worth pulling.',
    points: [
      'See the profit math for every part: eBay price, yard price, labor, fees and shipping.',
      "Paste a Pick Your Part yard's inventory link to load its cars.",
      'Add a car by taking a photo of its VIN.',
      'Track each part from pulled to listed to sold.',
    ],
    how: "Claude suggests parts for each car, and the app ranks them by estimated profit. Prices come from current eBay listings when enough match and are marked as AI estimates when they don't. These are asking prices, not sold prices, so check before you pull. Claude also reads the VIN from your photo, and NHTSA's public database turns it into a year, make and model. You need a free account with a confirmed email to use your free analyses, and you can buy more if you run out. I built it in TypeScript on Cloudflare Workers. Yard Picker Pro is not affiliated with LKQ, Pick Your Part or eBay.",
    action: { kind: 'link', label: 'Try It', href: 'https://yardpicker.crivac.com/' },
    price: '5 free analyses a month',
    privacyUrl: 'https://yardpicker.crivac.com/privacy.html',
    sourceUrl: 'https://github.com/dcrivac/yard-picker-pro',
    images: [
      {
        src: '/projects/yard-picker-pro/pull-list-ranked.webp',
        name: 'ranked pull list',
        alt: 'Yard Picker Pro pull list with three cars ranked by estimated profit and a fourth marked not worth pulling',
        width: 1000,
        height: 1033,
        caption: 'Sample data',
      },
      {
        src: '/projects/yard-picker-pro/pull-list-profit.webp',
        name: 'profit math',
        alt: 'Profit math for a Toyota Tacoma tailgate: the eBay price minus the yard price, labor, eBay fees and shipping',
        width: 1000,
        height: 1033,
        caption: 'Sample data',
      },
    ],
    card: {
      src: '/projects/yard-picker-pro/card.webp',
      alt: 'The top two cars in a Yard Picker Pro pull list, a Toyota Tacoma at $292 and a BMW 535i at $260 in estimated profit',
      width: 1200,
      height: 600,
      caption: 'Sample data',
    },
    claude:
      'Claude helped me move the app to Cloudflare Workers, and it also suggests the parts and reads the VIN photos inside the app.',
  },
  {
    slug: 'pdftoexcel-pro',
    name: 'PDFtoExcel Pro',
    status: 'In development',
    placement: 'compact',
    platforms: ['Mac'],
    technologies: ['Swift', 'SwiftUI', 'Vision'],
    tagline: 'Turns tables in PDFs, even scans, into Excel files.',
    points: [
      'Scanned pages work the same way as digital PDFs.',
      'Excel files get number formats to match each column.',
      'Tilted scans are straightened before the table is read.',
      'Save as an Excel workbook or a CSV file.',
    ],
    how: "I built it in Swift and SwiftUI. It turns each page into an image and reads it with Apple's Vision text recognition. Text on the same line becomes a row, and text that lines up down the page becomes a column. If a page is tilted more than two degrees, the app levels it and reads it again. Excel files get number formats to match each column, and a frozen header row when the app finds one.",
    action: { kind: 'notify' },
    sourceUrl: 'https://github.com/dcrivac/PDFtoExcel-SPM',
    images: [
      {
        src: '/projects/pdftoexcel-pro/main-window.webp',
        name: 'main window',
        alt: 'PDFtoExcel Pro window listing one converted PDF with its page and table counts',
        width: 1700,
        height: 1108,
        caption: 'Sample data',
      },
    ],
    card: {
      src: '/projects/pdftoexcel-pro/card.webp',
      alt: 'PDFtoExcel Pro showing one converted file, one page and one table',
      width: 1200,
      height: 600,
      caption: 'Sample data',
    },
    claude:
      'Claude helped me rework how the app finds tables, straighten tilted scans and write the tests that check both.',
  },
]
