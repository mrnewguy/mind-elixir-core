import { test, expect } from './mind-elixir-test'

test.beforeEach(async ({ me }) => {
  await me.init({
    nodeData: { id: 'root', topic: 'test' },
  })
})

test('formatAnswer places opinion before facts and caps at 4 sentences', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { formatAnswer } = window as any
    return formatAnswer(
      'AAPL looks strong heading into Q2.',
      'Revenue grew 8% YoY to $94.9B. EPS beat estimates at $1.65. Services revenue hit a record $23.1B. Gross margin expanded to 46.6%.'
    )
  })
  const sentences = result.split(/(?<=[.!?])\s+/)
  expect(sentences.length).toBeLessThanOrEqual(4)
  expect(result).toContain('AAPL looks strong')
})

test('capAnswer enforces 4 sentence hard cap', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { capAnswer } = window as any
    return capAnswer(
      'First sentence. Second sentence. Third sentence. Fourth sentence. Fifth sentence. Sixth sentence.'
    )
  })
  const sentences = result.split(/(?<=[.!?])\s+/)
  expect(sentences.length).toBeLessThanOrEqual(4)
  expect(result).not.toContain('Fifth')
})

test('splitSentences correctly splits text', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { splitSentences } = window as any
    return splitSentences('Opinion here. Fact one. Fact two! Question?')
  })
  expect(result).toHaveLength(4)
})

test('formatAnswer handles empty opinion', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { formatAnswer } = window as any
    return formatAnswer('', 'Revenue grew 8%. EPS beat estimates.')
  })
  expect(result).toBe('Revenue grew 8%. EPS beat estimates.')
})

test('formatAnswer handles empty facts', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { formatAnswer } = window as any
    return formatAnswer('Stock outlook is bearish.', '')
  })
  expect(result).toBe('Stock outlook is bearish.')
})

test('formatAnswer with long opinion truncates total to 4', async ({ page }) => {
  const result = await page.evaluate(() => {
    const { formatAnswer } = window as any
    return formatAnswer(
      'Sentiment is negative. Outlook is poor. Momentum is weak.',
      'Revenue declined 5%. Margins compressed. Debt increased.'
    )
  })
  const sentences = result.split(/(?<=[.!?])\s+/)
  expect(sentences.length).toBeLessThanOrEqual(4)
  // Opinion sentences come first
  expect(result.indexOf('Sentiment')).toBeLessThan(result.indexOf('Revenue'))
})
