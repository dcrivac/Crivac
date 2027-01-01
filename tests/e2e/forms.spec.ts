import { expect, test, type Page, type Request, type Route } from '@playwright/test'
import { apps } from '../../src/data/apps'

// The access key is a real one in a normal build, so nothing here may hand it to a matcher that
// prints what it received.
const endpoint = 'https://api.web3forms.com/submit'

// The sign-up form is on the page of every app that isn't out yet. The first of them stands for all.
const notifyApp = apps.find((app) => app.action.kind === 'notify')
const noNotifyApp = 'No app in src/data/apps.ts has the sign-up form, so there is none to test'
const notifyPath = `/apps/${(notifyApp ?? apps[0]).slug}`

const json = (route: Route, success: boolean) =>
  route.fulfill({
    status: success ? 200 : 400,
    contentType: 'application/json',
    headers: { 'access-control-allow-origin': '*' },
    body: JSON.stringify({ success }),
  })

let sent: Request[]
let reply: (route: Route) => Promise<void>

// No test may reach the live service, including the ones without JavaScript.
test.beforeEach(async ({ context }) => {
  sent = []
  reply = (route) => json(route, true)
  await context.route('https://api.web3forms.com/**', async (route) => {
    if (route.request().method() !== 'POST') return route.abort()
    sent.push(route.request())
    await reply(route)
  })
})

function holdReply() {
  let release = () => {}
  const held = new Promise<void>((resolve) => (release = resolve))
  reply = async (route) => {
    await held
    await json(route, true)
  }
  return () => release()
}

// The form drops the browser's own checks only once its script is running.
async function open(page: Page, path: string) {
  await page.goto(path)
  await expect(page.locator('form[novalidate]')).toHaveCount(1)
}

const field = (page: Page, label: string) => page.getByLabel(label, { exact: true })
const sendButton = (page: Page) => page.locator('form button[type="submit"]')
const status = (page: Page) => page.locator('[aria-live="polite"]')
const fallbackLink = (page: Page) => status(page).locator('a[href="mailto:admin@crivac.com"]')

const typed = {
  'First Name': '  Ada ',
  'Last Name': 'Lovelace',
  Email: '  me@example.com ',
  Subject: '  A question ',
  Message: '  Does Clipso sync between Macs?  ',
}

async function fillContact(page: Page) {
  for (const [label, value] of Object.entries(typed)) await field(page, label).fill(value)
}

async function postedFields(page: Page, request: Request) {
  const { access_key, ...fields } = request.postDataJSON()
  const key = await page.locator('input[name="access_key"]').getAttribute('value')
  expect(Boolean(key) && access_key === key).toBe(true)
  return fields
}

const contactFields = {
  name: 'Ada Lovelace',
  email: 'me@example.com',
  subject: 'A question',
  message: 'Does Clipso sync between Macs?',
  from_name: 'Crivac.com Contact Form',
}

// The browser's own 15 second timer cannot be moved, so swap in one that Playwright's clock can.
async function controlTimeouts(page: Page) {
  await page.clock.install()
  await page.addInitScript(() => {
    AbortSignal.timeout = (ms) => {
      const controller = new AbortController()
      setTimeout(() => controller.abort(new DOMException('', 'TimeoutError')), ms)
      return controller.signal
    }
  })
}

async function waitOutTheReply(page: Page) {
  await expect(sendButton(page)).toHaveText('Sending...')
  await page.clock.fastForward(14_000)
  await expect(sendButton(page)).toHaveText('Sending...')
  await page.clock.fastForward(2_000)
}

const consoleErrors = (page: Page) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  return errors
}

async function expectInvalid(page: Page, label: string, message: string) {
  const input = field(page, label)
  await expect(input).toHaveAttribute('aria-invalid', 'true')
  await expect(input).toHaveAccessibleDescription(message)
}

test.describe('the contact form', () => {
  test('says what to fix, focuses the first bad field and sends nothing', async ({ page }) => {
    await open(page, '/contact')
    await sendButton(page).click()

    await expectInvalid(page, 'First Name', 'First name must be at least 2 characters')
    await expectInvalid(page, 'Last Name', 'Last name must be at least 2 characters')
    await expectInvalid(page, 'Email', 'Please enter a valid email address')
    await expectInvalid(page, 'Subject', 'Subject must be at least 5 characters')
    await expectInvalid(page, 'Message', 'Message must be at least 10 characters')
    await expect(field(page, 'First Name')).toBeFocused()

    await field(page, 'First Name').fill('Ada')
    await field(page, 'Last Name').fill('Lovelace')
    await sendButton(page).click()
    await expect(field(page, 'Email')).toBeFocused()
    await expect(field(page, 'First Name')).not.toHaveAttribute('aria-invalid', 'true')
    expect(sent).toHaveLength(0)
  })

  test('sends the message, says so and clears the fields', async ({ page }) => {
    await open(page, '/contact')
    await fillContact(page)
    await sendButton(page).click()

    await expect(status(page)).toContainText('Message sent successfully!')
    await expect(status(page)).toContainText(
      "Thank you for reaching out. I'll get back to you soon."
    )
    for (const label of Object.keys(typed)) await expect(field(page, label)).toHaveValue('')
    expect(sent).toHaveLength(1)
    expect(sent[0].url()).toBe(endpoint)
    expect(await postedFields(page, sent[0])).toEqual(contactFields)
  })

  for (const [how, failure] of [
    ['Web3Forms refuses it', (route: Route) => json(route, false)],
    ['the network drops', (route: Route) => route.abort('internetdisconnected')],
  ] as const) {
    test(`keeps what was typed and gives the address when ${how}`, async ({ page }) => {
      reply = failure
      await open(page, '/contact')
      await fillContact(page)
      await sendButton(page).click()

      await expect(status(page)).toContainText('Your message may not have sent')
      await expect(fallbackLink(page)).toHaveText('admin@crivac.com')
      for (const [label, value] of Object.entries(typed)) {
        // The browser itself trims an email field.
        await expect(field(page, label)).toHaveValue(label === 'Email' ? value.trim() : value)
      }

      reply = (route) => json(route, true)
      await sendButton(page).click()
      await expect(status(page)).toContainText('Message sent successfully!')
    })
  }

  test('unlocks and says so when no reply comes', async ({ page }) => {
    reply = () => new Promise(() => {})
    await controlTimeouts(page)
    await open(page, '/contact')
    await fillContact(page)
    await sendButton(page).click()
    await waitOutTheReply(page)

    await expect(status(page)).toContainText('Your message may not have sent')
    await expect(fallbackLink(page)).toHaveText('admin@crivac.com')
    await expect(field(page, 'Message')).toBeEditable()
    await expect(field(page, 'Message')).toHaveValue(typed.Message)
    await expect(sendButton(page)).toHaveText('Send Message')
  })

  test('sends once however many times Send is pressed', async ({ page }) => {
    const release = holdReply()
    await open(page, '/contact')
    await fillContact(page)
    await sendButton(page).dblclick()

    await expect(sendButton(page)).toHaveText('Sending...')
    await expect(sendButton(page)).toHaveAttribute('aria-disabled', 'true')
    await expect(sendButton(page)).toBeFocused()
    await expect(field(page, 'Message')).not.toBeEditable()
    await page.keyboard.press('Enter')
    await page.locator('form').evaluate((form: HTMLFormElement) => form.requestSubmit())
    await page.waitForTimeout(300)

    release()
    await expect(status(page)).toContainText('Message sent successfully!')
    expect(sent).toHaveLength(1)
    await expect(field(page, 'Message')).toBeEditable()
  })

  test('takes the subject from the address', async ({ page }) => {
    await open(page, '/contact?subject=Clipso')
    await expect(field(page, 'Subject')).toHaveValue('Clipso')
  })

  test('treats the subject in the address as plain text and cuts it short', async ({ page }) => {
    const markup = '<img src=x onerror=alert(1)>'
    await open(page, `/contact?subject=${encodeURIComponent(markup)}`)
    await expect(field(page, 'Subject')).toHaveValue(markup)
    await expect(page.locator('img')).toHaveCount(0)

    await open(page, `/contact?subject=${'a'.repeat(500)}`)
    await expect(field(page, 'Subject')).toHaveValue('a'.repeat(200))
    await expect(field(page, 'Subject')).toHaveAttribute('maxlength', '200')
  })

  test('keeps and sends everything typed before the script arrived', async ({ page }) => {
    const errors = consoleErrors(page)
    let release = () => {}
    const held = new Promise<void>((resolve) => (release = resolve))
    await page.route('**/_astro/*.js', async (route) => {
      await held
      await route.continue()
    })
    await page.goto('/contact?subject=Clipso', { waitUntil: 'commit' })
    await fillContact(page)
    release()
    await expect(page.locator('form[novalidate]')).toHaveCount(1)
    for (const [label, value] of Object.entries(typed)) {
      await expect(field(page, label)).toHaveValue(label === 'Email' ? value.trim() : value)
    }

    await sendButton(page).click()
    await expect(status(page)).toContainText('Message sent successfully!')
    expect(await postedFields(page, sent[0])).toEqual(contactFields)
    expect(errors).toEqual([])
  })

  test('loads a prefilled subject without console errors', async ({ page }) => {
    const errors = consoleErrors(page)
    await open(page, '/contact?subject=Clipso')
    await expect(field(page, 'Subject')).toHaveValue('Clipso')
    expect(errors).toEqual([])
  })
})

test.describe('the notify form', () => {
  test.skip(!notifyApp, noNotifyApp)

  const button = (page: Page) => page.getByRole('button', { name: 'Notify Me' })

  test('says what to fix and sends nothing', async ({ page }) => {
    await open(page, notifyPath)
    await button(page).click()
    await expectInvalid(page, 'Email', 'Please enter a valid email address')
    await expect(field(page, 'Email')).toBeFocused()
    expect(sent).toHaveLength(0)
  })

  test('sends the trimmed address and the app name', async ({ page }) => {
    await open(page, notifyPath)
    await field(page, 'Email').fill('  me@example.com ')
    await button(page).click()
    await expect(status(page)).toContainText(`I'll email you when ${notifyApp!.name} is ready.`)
    await expect(field(page, 'Email')).toHaveValue('')
    expect(sent).toHaveLength(1)
    expect(await postedFields(page, sent[0])).toEqual({
      email: 'me@example.com',
      subject: `Notify me: ${notifyApp!.name}`,
    })
  })

  test('keeps the address and gives mine when sending fails', async ({ page }) => {
    reply = (route) => route.abort('internetdisconnected')
    await open(page, notifyPath)
    await field(page, 'Email').fill('me@example.com')
    await button(page).click()
    await expect(status(page)).toContainText('Your sign-up may not have gone through')
    await expect(fallbackLink(page)).toHaveText('admin@crivac.com')
    await expect(field(page, 'Email')).toHaveValue('me@example.com')
  })

  test('unlocks and says so when no reply comes', async ({ page }) => {
    reply = () => new Promise(() => {})
    await controlTimeouts(page)
    await open(page, notifyPath)
    await field(page, 'Email').fill('me@example.com')
    await sendButton(page).click()
    await waitOutTheReply(page)

    await expect(status(page)).toContainText('Your sign-up may not have gone through')
    await expect(fallbackLink(page)).toHaveText('admin@crivac.com')
    await expect(field(page, 'Email')).toBeEditable()
    await expect(field(page, 'Email')).toHaveValue('me@example.com')
    await expect(sendButton(page)).toHaveText('Notify Me')
  })

  test('sends once on a double click', async ({ page }) => {
    const release = holdReply()
    await open(page, notifyPath)
    await field(page, 'Email').fill('me@example.com')
    await sendButton(page).dblclick()
    await expect(sendButton(page)).toHaveText('Sending...')
    await page.waitForTimeout(300)
    release()
    await expect(status(page)).toContainText(`${notifyApp!.name} is ready.`)
    expect(sent).toHaveLength(1)
  })
})

for (const [path, title, error] of [
  ['/contact', 'Message sent successfully!', 'First name must be at least 2 characters'],
  [notifyPath, "You're on the list", 'Please enter a valid email address'],
] as const) {
  test(`${path} keeps the sent message until a field changes`, async ({ page }) => {
    test.skip(path !== '/contact' && !notifyApp, noNotifyApp)
    await open(page, path)
    if (path === '/contact') await fillContact(page)
    else await field(page, 'Email').fill('me@example.com')
    await sendButton(page).click()
    await expect(status(page)).toContainText(title)

    await sendButton(page).click()
    await sendButton(page).press('Enter')
    await field(page, 'Email').press('Enter')
    await page.waitForTimeout(300)
    await expect(status(page)).toContainText(title)
    await expect(page.locator('[aria-invalid="true"]')).toHaveCount(0)
    expect(sent).toHaveLength(1)
    await expect(page).toHaveURL(path)

    // From here on it is a new message, checked like the first.
    await field(page, 'Email').fill('me@')
    await expect(status(page)).toBeEmpty()
    await sendButton(page).click()
    await expect(page.getByText(error)).toBeVisible()
    expect(sent).toHaveLength(1)
  })

  for (const how of ['the button', 'Enter'] as const) {
    test(`${path} sends the same words again after a paste, with ${how}`, async ({ page }) => {
      test.skip(path !== '/contact' && !notifyApp, noNotifyApp)
      await open(page, path)
      const words = path === '/contact' ? typed : { Email: 'me@example.com' }
      // Like a paste or autofill, this puts the text in all at once.
      const paste = async () => {
        for (const [label, value] of Object.entries(words)) {
          await field(page, label).focus()
          await page.keyboard.insertText(value)
        }
      }
      const send = () =>
        how === 'Enter' ? field(page, 'Email').press('Enter') : sendButton(page).click()
      await paste()
      await send()
      await expect(status(page)).toContainText(title)

      await paste()
      await expect(status(page)).toBeEmpty()
      await send()
      await expect(status(page)).toContainText(title)
      expect(sent).toHaveLength(2)
      expect(await postedFields(page, sent[1])).toEqual(await postedFields(page, sent[0]))
    })
  }
}

for (const path of ['/contact', notifyPath]) {
  test(`${path} sends the hidden botcheck box only when something ticks it`, async ({ page }) => {
    test.skip(path !== '/contact' && !notifyApp, noNotifyApp)
    await open(page, path)
    const botcheck = page.locator('input[name="botcheck"]')
    await expect(botcheck).toHaveAttribute('type', 'checkbox')
    await expect(botcheck).toHaveAttribute('tabindex', '-1')
    await expect(botcheck).toBeHidden()
    await botcheck.evaluate((box: HTMLInputElement) => (box.checked = true))

    if (path === '/contact') await fillContact(page)
    else await field(page, 'Email').fill('me@example.com')
    await sendButton(page).click()

    await expect.poll(() => sent.length).toBe(1)
    expect(sent[0].postDataJSON().botcheck).toBe('on')
  })
}

test.describe('with JavaScript off', () => {
  test.use({ javaScriptEnabled: false })

  for (const [path, subject, required] of [
    ['/contact', undefined, ['firstName', 'lastName', 'email', 'subject', 'message']],
    [notifyPath, `Notify me: ${notifyApp?.name}`, ['email']],
  ] as const) {
    test(`${path} posts straight to Web3Forms`, async ({ page }) => {
      test.skip(path !== '/contact' && !notifyApp, noNotifyApp)
      await page.goto(path)
      const form = page.locator('form')
      await expect(form).toHaveAttribute('method', 'post')
      await expect(form).toHaveAttribute('action', endpoint)
      await expect(form).not.toHaveAttribute('novalidate', '')

      const hidden = (name: string) => form.locator(`input[type="hidden"][name="${name}"]`)
      const key = await hidden('access_key').getAttribute('value')
      expect(key?.length).toBe(36)
      await expect(hidden('redirect')).toHaveAttribute('value', 'https://web3forms.com/success')
      if (subject) await expect(hidden('subject')).toHaveAttribute('value', subject)
      else {
        await expect(hidden('from_name')).toHaveAttribute('value', 'Crivac.com Contact Form')
      }
      for (const name of required) {
        await expect(form.locator(`[name="${name}"]`)).toHaveAttribute('required', '')
      }
      await expect(form.locator('input[name="botcheck"]')).toBeHidden()
      await expect(form.locator('button[type="submit"]')).toBeEnabled()
    })
  }

  const redirect = 'https://web3forms.com/success'
  for (const [path, typedIn, expected] of [
    [
      '/contact',
      {
        'First Name': 'Ada',
        'Last Name': 'Lovelace',
        Email: 'me@example.com',
        Subject: 'A question',
        Message: 'Does Clipso sync between Macs?',
      },
      {
        from_name: 'Crivac.com Contact Form',
        redirect,
        firstName: 'Ada',
        lastName: 'Lovelace',
        email: 'me@example.com',
        subject: 'A question',
        message: 'Does Clipso sync between Macs?',
      },
    ],
    [
      notifyPath,
      { Email: 'me@example.com' },
      { subject: `Notify me: ${notifyApp?.name}`, redirect, email: 'me@example.com' },
    ],
  ] as const) {
    test(`${path} posts what was typed`, async ({ page }) => {
      test.skip(path !== '/contact' && !notifyApp, noNotifyApp)
      await page.goto(path)
      const key = await page.locator('input[name="access_key"]').getAttribute('value')
      for (const [label, value] of Object.entries(typedIn)) await field(page, label).fill(value)
      await sendButton(page).click()

      await expect.poll(() => sent.length).toBe(1)
      expect(sent[0].url()).toBe(endpoint)
      const { access_key, ...posted } = Object.fromEntries(
        new URLSearchParams(sent[0].postData() ?? '')
      )
      expect(Boolean(key) && access_key === key).toBe(true)
      expect(posted).toEqual(expected)
    })
  }
})

test.describe('the header', () => {
  const marked = (page: Page) =>
    page.getByRole('navigation', { name: 'Main' }).locator('[aria-current]')

  // The desktop links and the phone menu are both in the page; only one set shows.
  test('marks Contact, and only Contact, on the contact page', async ({ page }) => {
    await page.goto('/contact')
    const visible = marked(page).filter({ visible: true })
    await expect(visible).toHaveCount(1)
    await expect(visible).toHaveAttribute('aria-current', 'page')
    await expect(visible).toHaveText('Contact')
    expect(await marked(page).allTextContents()).toEqual(['Contact', 'Contact'])
  })

  test('marks Apps, and only Apps, on an app page', async ({ page }) => {
    await page.goto('/apps/clipso')
    const visible = marked(page).filter({ visible: true })
    await expect(visible).toHaveCount(1)
    await expect(visible).toHaveAttribute('aria-current', 'true')
    expect(await marked(page).allTextContents()).toEqual(['Apps', 'Apps'])
  })

  test('marks no link on the home page', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible()
    await expect(marked(page)).toHaveCount(0)
  })
})

test('the privacy page says where the forms go and how to reach me', async ({ page }) => {
  await page.goto('/privacy')
  await expect(page.getByRole('heading', { level: 1, name: 'Privacy' })).toBeVisible()
  const main = page.getByRole('main')
  await expect(main).toContainText('Web3Forms')
  await expect(main.locator('a[href="mailto:admin@crivac.com"]').first()).toBeVisible()
  await expect(main.locator('a[href="/quickroute/privacy"]')).toBeVisible()
})

test('the privacy page says what the services keep', async ({ page }) => {
  await page.goto('/privacy')
  const main = page.getByRole('main')
  for (const claim of [
    'also keeps a copy',
    'Read the Web3Forms privacy policy.',
    'your IP address, browser details, the time and the page you came from',
    'your IP address and email address to spam-checking services',
    'web address (URL) of the page you asked for, your IP address and browser details',
    'kept for up to 7 days',
    'the email in my inbox and the copy Web3Forms keeps',
  ]) {
    await expect(main).toContainText(claim)
  }
  await expect(main.locator('a[href="https://web3forms.com/privacy"]')).toBeVisible()
})

test('the privacy page says what Cloudflare adds to the pages', async ({ page }) => {
  await page.goto('/privacy')
  const main = page.getByRole('main')
  for (const claim of [
    'I have not added advertising, cookies or analytics of my own.',
    "Cloudflare, which runs this site's servers, can add three scripts to its pages.",
    'Web Analytics counts page views and measures how fast pages load and react. I can see the totals.',
    'the address of the page, the page you came from, timings, and some details about your browser and device',
    'which part of the page was the largest to appear, which part moved most while it loaded, and which part you clicked or typed in when it timed how fast the page reacted',
    'Cloudflare says this uses no cookies and does not store your IP address.',
    'A bot check looks for automated programs. It runs in your browser and sends data to Cloudflare.',
    'It can set a cookie called cf_clearance, which holds the result.',
    'two tools for finding out where a picture came from. In a browser without that feature, it does nothing.',
    'In a browser with it, the script contacts this site when a page loads.',
    "If an agent uses a tool, the script can tell Cloudflare the tool's name, how long it took and whether it worked.",
    'If a connection to the site fails, your browser may report that to Cloudflare.',
    'Read the Cloudflare privacy policy.',
  ]) {
    await expect(main).toContainText(claim)
  }
  await expect(main).not.toContainText('I have not added any analytics')
  await expect(main.locator('a[href="https://www.cloudflare.com/privacypolicy/"]')).toBeVisible()
})

test("the privacy page's description covers the whole page", async ({ page }) => {
  await page.goto('/privacy')
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    'What the forms on crivac.com send, what Cloudflare collects, and how to ask me to delete your information.'
  )
})

test('the contact page has one heading and at most one gradient button', async ({ page }) => {
  await page.goto('/contact')
  await expect(page.getByRole('heading', { level: 1, name: 'Get In Touch' })).toBeVisible()
  expect(await page.locator('[data-variant="gradient"]').count()).toBeLessThanOrEqual(1)
})

test('links in running text keep their spaces', async ({ page }) => {
  await page.goto('/contact')
  await expect(page.getByRole('main')).toContainText('Write to admin@crivac.com')
  await page.goto('/privacy')
  await expect(page.getByRole('main')).toContainText('such as the QuickRoute privacy policy.')
})

test('the message box is tall enough for a few lines', async ({ page }) => {
  await page.goto('/contact')
  const box = await field(page, 'Message').boundingBox()
  expect(box!.height).toBeGreaterThan(90)
})

test('no page offers a phone number', async ({ request }) => {
  for (const path of ['/', '/contact', '/privacy', notifyPath, '/no-such-page']) {
    const html = await (await request.get(path)).text()
    expect(html.includes('tel:'), path).toBe(false)
  }
})

test.describe('on a 320px phone', () => {
  test.use({ viewport: { width: 320, height: 568 } })

  test('the result of sending is scrolled into view', async ({ page }) => {
    reply = (route) => route.abort('internetdisconnected')
    await open(page, '/contact')
    await fillContact(page)
    await sendButton(page).evaluate((button) =>
      button.scrollIntoView({ block: 'end', behavior: 'instant' })
    )
    await sendButton(page).press('Enter')
    await expect(fallbackLink(page)).toBeInViewport()
  })

  for (const path of ['/contact', '/privacy', notifyPath]) {
    test(`${path} does not scroll sideways`, async ({ page }) => {
      const response = await page.goto(path)
      expect(response?.status()).toBe(200)
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      )
      expect(overflow).toBe(0)
    })
  }
})
