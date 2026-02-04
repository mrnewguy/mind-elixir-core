/**
 * Answer formatting utility for mind map node content.
 *
 * Enforces a structured answer format:
 * 1. Opinion/sentiment comes first
 * 2. Facts & figures follow
 * 3. Hard cap of 4 sentences
 */

const SENTENCE_CAP = 4

/**
 * Splits text into individual sentences.
 * Handles common sentence-ending punctuation (. ! ?) while avoiding
 * false splits on decimals (e.g., $94.9B, 46.6%, 1.65).
 */
export function splitSentences(text: string): string[] {
  if (!text || !text.trim()) return []
  // Use a regex that splits on . ! ? followed by a space+uppercase letter or end of string,
  // but not when the period is between digits (decimals like 94.9, 1.65, 46.6).
  const sentences: string[] = []
  // Match sentence boundaries: period/exclamation/question followed by space and uppercase,
  // or end of string, but skip decimal numbers (digit.digit).
  const boundary = /([.!?])(\s+)(?=[A-Z])|([.!?])$/g
  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = boundary.exec(text)) !== null) {
    const punctIndex = match.index
    const punct = match[1] || match[3]
    // Skip if this is a decimal: digit before period and digit after
    if (punct === '.' && punctIndex > 0 && punctIndex < text.length - 1) {
      const charBefore = text[punctIndex - 1]
      const charAfter = text[punctIndex + 1]
      if (/\d/.test(charBefore) && /\d/.test(charAfter)) {
        continue
      }
    }
    const sentenceEnd = punctIndex + 1
    const sentence = text.slice(lastIndex, sentenceEnd).trim()
    if (sentence) sentences.push(sentence)
    lastIndex = sentenceEnd
    // Skip whitespace after punctuation
    if (match[2]) lastIndex += match[2].length
  }
  // Remaining text
  const remaining = text.slice(lastIndex).trim()
  if (remaining) {
    if (sentences.length > 0) {
      // If remaining text doesn't end with punctuation, it might be a trailing fragment
      sentences.push(remaining)
    } else {
      sentences.push(remaining)
    }
  }
  return sentences.length > 0 ? sentences : [text.trim()]
}

/**
 * Truncates text to a maximum number of sentences.
 */
export function truncateToSentences(text: string, max: number = SENTENCE_CAP): string {
  const sentences = splitSentences(text)
  if (sentences.length <= max) return text.trim()
  return sentences.slice(0, max).join(' ')
}

/**
 * Formats a structured answer by placing opinion/sentiment first,
 * then facts & figures, with a hard cap of 4 sentences total.
 *
 * @param opinion - The opinion or sentiment portion of the answer (1-2 sentences recommended)
 * @param facts - The facts and figures portion of the answer
 * @returns Formatted answer string capped at 4 sentences
 *
 * @example
 * ```ts
 * formatAnswer(
 *   'AAPL looks strong heading into Q2.',
 *   'Revenue grew 8% YoY to $94.9B. EPS beat estimates at $1.65. Services revenue hit a record $23.1B.'
 * )
 * // => 'AAPL looks strong heading into Q2. Revenue grew 8% YoY to $94.9B. EPS beat estimates at $1.65. Services revenue hit a record $23.1B.'
 * ```
 */
export function formatAnswer(opinion: string, facts: string): string {
  if (!opinion && !facts) return ''
  if (!opinion) return truncateToSentences(facts.trim(), SENTENCE_CAP)
  if (!facts) return truncateToSentences(opinion.trim(), SENTENCE_CAP)

  const opinionSentences = splitSentences(opinion.trim())
  const factSentences = splitSentences(facts.trim())
  const remaining = SENTENCE_CAP - opinionSentences.length
  const selectedFacts = remaining > 0 ? factSentences.slice(0, remaining) : []

  return [...opinionSentences, ...selectedFacts].join(' ')
}

/**
 * Formats raw unstructured text by enforcing the 4-sentence cap.
 * Use this when opinion and facts are not separated.
 *
 * @param text - Raw answer text
 * @returns Text capped at 4 sentences
 */
export function capAnswer(text: string): string {
  if (!text || !text.trim()) return ''
  return truncateToSentences(text.trim(), SENTENCE_CAP)
}
