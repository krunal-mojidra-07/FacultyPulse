// ==========================================================
// SENTIMENT ANALYSIS SERVICE
// ==========================================================

// Positive phrases / words
const positiveWords = [
  "excellent",
  "excellent teaching",
  "amazing",
  "awesome",
  "very good",
  "good",
  "great",
  "helpful",
  "clear",
  "best",
  "friendly",
  "knowledgeable",
  "understanding",
  "interesting",
  "nice",
  "supportive",
  "well explained",
  "easy to understand",
]

// Negative phrases / words
const negativeWords = [
  "not good",
  "not clear",
  "not helpful",
  "not understandable",
  "hard to understand",
  "poor teaching",
  "needs improvement",
  "very poor",
  "bad",
  "poor",
  "worst",
  "unclear",
  "boring",
  "late",
  "confusing",
  "difficult",
  "impatient",
  "improve",
  "slow",
]

// ==========================================================
// NORMALIZE TEXT
// ==========================================================

const normalizeText = (text = "") => {
  return String(text)
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

// ==========================================================
// PHRASE MATCHING
// ==========================================================

const containsPhrase = (text, phrase) => {
  const escapedPhrase = phrase
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    .replace(/\s+/g, "\\s+")

  const regex = new RegExp(
    `\\b${escapedPhrase}\\b`,
    "i"
  )

  return regex.test(text)
}

// ==========================================================
// SENTIMENT ANALYSIS
// ==========================================================

const analyzeSentiment = (comment = "") => {
  const text = normalizeText(comment)

  // Empty comment
  if (!text) {
    return "neutral"
  }

  let positiveScore = 0
  let negativeScore = 0

  // --------------------------------------------------------
  // STEP 1: Detect negative phrases first
  // --------------------------------------------------------

  const detectedNegativePhrases = []

  negativeWords.forEach((phrase) => {
    if (containsPhrase(text, phrase)) {
      negativeScore++

      detectedNegativePhrases.push(phrase)
    }
  })

  // --------------------------------------------------------
  // STEP 2: Detect positive phrases
  // --------------------------------------------------------

  positiveWords.forEach((phrase) => {
    if (!containsPhrase(text, phrase)) {
      return
    }

    // ------------------------------------------------------
    // Prevent positive words from being counted when they
    // are part of a negative phrase.
    //
    // Example:
    // "not good"
    //
    // "good" should NOT increase positiveScore.
    // ------------------------------------------------------

    const negativePhraseContainingWord =
      detectedNegativePhrases.some((negativePhrase) => {
        return (
          negativePhrase.includes(phrase) ||
          phrase.includes(negativePhrase)
        )
      })

    if (!negativePhraseContainingWord) {
      positiveScore++
    }
  })

  // --------------------------------------------------------
  // STEP 3: Additional negation handling
  // --------------------------------------------------------

  const negationPatterns = [
    "not",
    "never",
    "hardly",
    "barely",
  ]

  const hasNegation = negationPatterns.some((word) =>
    containsPhrase(text, word)
  )

  // If the comment contains a negation and a positive
  // expression, treat it as negative when no explicit
  // positive signal remains after negation handling.
  if (
    hasNegation &&
    positiveScore > 0 &&
    negativeScore === 0
  ) {
    negativeScore++
    positiveScore = 0
  }

  // --------------------------------------------------------
  // STEP 4: Determine final sentiment
  // --------------------------------------------------------

  if (
    positiveScore > 0 &&
    negativeScore > 0
  ) {
    return "mixed"
  }

  if (negativeScore > positiveScore) {
    return "negative"
  }

  if (positiveScore > negativeScore) {
    return "positive"
  }

  return "neutral"
}

// ==========================================================
// EXPORT
// ==========================================================

module.exports = analyzeSentiment