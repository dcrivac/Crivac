import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { shareRecord } from '../../scripts/share-record.ts'

test('the share images were made from the current names, taglines and pictures', async () => {
  const made = JSON.parse(readFileSync('scripts/share-images.json', 'utf8'))
  expect(made, 'run npm run share-images, then commit the result').toEqual(await shareRecord())
})
