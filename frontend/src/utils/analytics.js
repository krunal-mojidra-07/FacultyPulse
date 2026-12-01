// Central place for every calculation in the app.
// Keeps analytics logic separate from React/UI code.

export const PARAMS = [
  'knowledge',
  'clarity',
  'engagement',
  'punctuality',
  'satisfaction',
]

export const PARAM_LABELS = {
  knowledge: 'Subject Knowledge',
  clarity: 'Explanation & Clarity',
  engagement: 'Student Engagement',
  punctuality: 'Punctuality',
  satisfaction: 'Overall Satisfaction',
}

export const MIN_RESPONSES_FOR_RANKING = 3

// ---------------------------------------------------------
// Basic average
// ---------------------------------------------------------

function average(nums) {
  if (!nums.length) return 0

  return nums.reduce((a, b) => a + b, 0) / nums.length
}

// ---------------------------------------------------------
// Overall score for one feedback
// ---------------------------------------------------------

export function feedbackOverallScore(feedback) {
  if (!feedback?.ratings) return 0

  const values = PARAMS.map((p) =>
    Number(feedback.ratings[p] || 0)
  )

  return average(values)
}

// ---------------------------------------------------------
// Faculty statistics
// ---------------------------------------------------------

export function computeFacultyStats(feedbacks, facultyList) {
  return facultyList.map((f) => {
    const records = feedbacks.filter(
      (fb) => fb.facultyId === f.id
    )

    const count = records.length

    const paramAverages = {}

    PARAMS.forEach((p) => {
      paramAverages[p] = count
        ? average(
            records.map((r) =>
              Number(r.ratings?.[p] || 0)
            )
          )
        : 0
    })

    const overallAverage = count
      ? average(
          PARAMS.map((p) => paramAverages[p])
        )
      : 0

    const overallPercentage =
      (overallAverage / 5) * 100

    let highestParam = null
    let lowestParam = null

    if (count) {
      highestParam = PARAMS.reduce(
        (best, p) =>
          paramAverages[p] >
          paramAverages[best]
            ? p
            : best,
        PARAMS[0]
      )

      lowestParam = PARAMS.reduce(
        (worst, p) =>
          paramAverages[p] <
          paramAverages[worst]
            ? p
            : worst,
        PARAMS[0]
      )
    }

    return {
      facultyId: f.id,
      name: f.name,
      department: f.department,
      designation: f.designation,

      count,

      paramAverages,

      overallAverage,

      overallPercentage,

      highestParam,

      lowestParam,

      meetsThreshold:
        count >= MIN_RESPONSES_FOR_RANKING,
    }
  })
}

// ---------------------------------------------------------
// Institution-wide parameter statistics
// ---------------------------------------------------------

export function computeOverallParameterStats(
  feedbacks
) {
  const stats = {}

  PARAMS.forEach((p) => {
    stats[p] = feedbacks.length
      ? average(
          feedbacks.map((fb) =>
            Number(fb.ratings?.[p] || 0)
          )
        )
      : 0
  })

  return stats
}

// ---------------------------------------------------------
// Top-rated faculty
// ---------------------------------------------------------

export function getTopRatedFaculty(
  facultyStats
) {
  const withData = facultyStats.filter(
    (f) => f.count > 0
  )

  if (!withData.length) {
    return {
      faculty: null,
      limitedData: false,
    }
  }

  const qualified = withData.filter(
    (f) => f.meetsThreshold
  )

  const pool = qualified.length
    ? qualified
    : withData

  const sorted = [...pool].sort(
    (a, b) =>
      b.overallAverage -
      a.overallAverage
  )

  return {
    faculty: sorted[0],
    limitedData:
      qualified.length === 0,
  }
}

// ---------------------------------------------------------
// Faculty requiring improvement
// ---------------------------------------------------------

export function getFacultyNeedingImprovement(
  facultyStats
) {
  const withData = facultyStats.filter(
    (f) => f.count > 0
  )

  if (!withData.length) {
    return {
      faculty: null,
      limitedData: false,
    }
  }

  const qualified = withData.filter(
    (f) => f.meetsThreshold
  )

  const pool = qualified.length
    ? qualified
    : withData

  const sorted = [...pool].sort(
    (a, b) =>
      a.overallAverage -
      b.overallAverage
  )

  return {
    faculty: sorted[0],
    limitedData:
      qualified.length === 0,
  }
}

// ---------------------------------------------------------
// Faculty ranking
// ---------------------------------------------------------

export function getFacultyRanking(
  facultyStats
) {
  return [...facultyStats]
    .filter((f) => f.count > 0)
    .sort(
      (a, b) =>
        b.overallAverage -
        a.overallAverage
    )
}

// ---------------------------------------------------------
// Department summary
// ---------------------------------------------------------

export function getDepartmentSummary(
  feedbacks,
  facultyList
) {
  const byDept = {}

  facultyList.forEach((f) => {
    if (!byDept[f.department]) {
      byDept[f.department] = {
        department: f.department,
        facultyCount: 0,
        feedbackCount: 0,
        ratings: [],
      }
    }

    byDept[f.department].facultyCount += 1
  })

  feedbacks.forEach((fb) => {
    const faculty = facultyList.find(
      (f) => f.id === fb.facultyId
    )

    if (!faculty) return

    if (!byDept[faculty.department]) {
      byDept[faculty.department] = {
        department: faculty.department,
        facultyCount: 0,
        feedbackCount: 0,
        ratings: [],
      }
    }

    byDept[
      faculty.department
    ].feedbackCount += 1

    byDept[
      faculty.department
    ].ratings.push(
      feedbackOverallScore(fb)
    )
  })

  return Object.values(byDept).map((d) => ({
    ...d,
    averageRating: average(d.ratings),
  }))
}

// ---------------------------------------------------------
// Semester summary
// ---------------------------------------------------------

export function getSemesterSummary(
  feedbacks
) {
  const bySem = {}

  feedbacks.forEach((fb) => {
    if (!bySem[fb.semester]) {
      bySem[fb.semester] = {
        semester: fb.semester,
        feedbackCount: 0,
        ratings: [],
      }
    }

    bySem[fb.semester].feedbackCount += 1

    bySem[fb.semester].ratings.push(
      feedbackOverallScore(fb)
    )
  })

  return Object.values(bySem)
    .map((s) => ({
      ...s,
      averageRating: average(s.ratings),
    }))
    .sort((a, b) =>
      String(a.semester).localeCompare(
        String(b.semester)
      )
    )
}

// ---------------------------------------------------------
// Sentiment analysis
// ---------------------------------------------------------

const POSITIVE_WORDS = [
  'good',
  'great',
  'excellent',
  'helpful',
  'clear',
  'engaging',
  'best',
  'supportive',
  'knowledgeable',
  'patient',
  'friendly',
  'organized',
  'inspiring',
  'passionate',
  'punctual',
  'amazing',
  'well',
  'easy',
  'interesting',
  'thorough',
  'approachable',
  'love',
  'enjoy',
  'fantastic',
]

const NEGATIVE_WORDS = [
  'bad',
  'poor',
  'boring',
  'confusing',
  'unclear',
  'late',
  'rude',
  'disorganized',
  'difficult',
  'hard',
  'unhelpful',
  'slow',
  'monotone',
  'unfair',
  'worst',
  'lack',
  'lacking',
  'improve',
  'improvement',
  'weak',
  'disappointing',
  'never',
  'not',
]

export function analyzeCommentSentiment(
  comments
) {
  const safeComments = Array.isArray(comments)
    ? comments
    : []

  const text = safeComments
    .join(' ')
    .toLowerCase()

  const words = text
    .split(/[^a-z]+/)
    .filter(Boolean)

  let positive = 0
  let negative = 0

  words.forEach((word) => {
    if (POSITIVE_WORDS.includes(word)) {
      positive += 1
    }

    if (NEGATIVE_WORDS.includes(word)) {
      negative += 1
    }
  })

  let verdict = 'Neutral'

  if (
    positive === 0 &&
    negative === 0
  ) {
    verdict =
      'Not enough comment data'
  } else if (
    positive > negative * 1.4
  ) {
    verdict = 'Mostly Positive'
  } else if (
    negative > positive * 1.4
  ) {
    verdict =
      'Mostly Constructive / Critical'
  } else {
    verdict = 'Mixed'
  }

  return {
    positive,
    negative,
    verdict,
  }
}

// ---------------------------------------------------------
// Feedback trend over time
// ---------------------------------------------------------

export function getTrendData(
  feedbacks
) {
  const byDate = {}

  feedbacks.forEach((fb) => {
    const rawDate =
      fb.timestamp ||
      fb.submittedAt ||
      fb.createdAt

    if (!rawDate) return

    const date = new Date(rawDate)
      .toISOString()
      .slice(0, 10)

    if (!byDate[date]) {
      byDate[date] = []
    }

    byDate[date].push(
      feedbackOverallScore(fb)
    )
  })

  return Object.keys(byDate)
    .sort()
    .map((date) => ({
      date,
      averageRating: Number(
        average(byDate[date]).toFixed(2)
      ),
    }))
}

// ---------------------------------------------------------
// Number formatting
// ---------------------------------------------------------

export function formatNumber(
  n,
  decimals = 2
) {
  if (
    Number.isNaN(Number(n)) ||
    n === null ||
    n === undefined
  ) {
    return '—'
  }

  return Number(n).toFixed(decimals)
}