/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config'

// Pages under test import the form key. This stand-in is for unit tests only: it sends nothing,
// and a build without the real key still fails.
process.env.PUBLIC_WEB3FORMS_KEY ??= '00000000-0000-0000-0000-000000000000'

export default getViteConfig({
  test: { include: ['tests/unit/**/*.test.ts'] },
})
