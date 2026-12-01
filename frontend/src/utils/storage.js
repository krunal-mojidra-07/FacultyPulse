// All persistence for the app lives here. Nothing in this file ever stores
// a student name, email, enrollment number, IP address or device
// fingerprint — only a random anonymous browser token used purely to stop
// the SAME BROWSER from submitting feedback twice for the SAME
// faculty+subject combination.

const FEEDBACK_KEY = 'ffas_feedbacks_v1'
const SUBMITTED_KEY = 'ffas_submitted_v1'
const ANON_TOKEN_KEY = 'ffas_anon_token_v1'

// ---------- Anonymous token (not linked to any identity) ----------
export function getAnonToken() {
  let token = localStorage.getItem(ANON_TOKEN_KEY)
  if (!token) {
    token = 'anon-' + Math.random().toString(36).slice(2) + Date.now().toString(36)
    localStorage.setItem(ANON_TOKEN_KEY, token)
  }
  return token
}

// ---------- Feedback records ----------
export function getFeedbacks() {
  try {
    const raw = localStorage.getItem(FEEDBACK_KEY)
    return raw ? JSON.parse(raw) : []
  } catch (err) {
    console.error('Failed to read feedback from storage', err)
    return []
  }
}

export function saveFeedback(feedback) {
  const all = getFeedbacks()
  all.push(feedback)
  localStorage.setItem(FEEDBACK_KEY, JSON.stringify(all))
  return all
}

// ---------- Duplicate-submission guard (anonymous) ----------
function getSubmittedKeys() {
  try {
    const raw = localStorage.getItem(SUBMITTED_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function submissionKey(facultyId, subjectId) {
  return `${facultyId}::${subjectId}`
}

export function hasAlreadySubmitted(facultyId, subjectId) {
  const keys = getSubmittedKeys()
  return keys.includes(submissionKey(facultyId, subjectId))
}

export function markAsSubmitted(facultyId, subjectId) {
  const keys = getSubmittedKeys()
  const key = submissionKey(facultyId, subjectId)
  if (!keys.includes(key)) {
    keys.push(key)
    localStorage.setItem(SUBMITTED_KEY, JSON.stringify(keys))
  }
}

// ---------- Demo helpers ----------
export function resetAllData() {
  localStorage.removeItem(FEEDBACK_KEY)
  localStorage.removeItem(SUBMITTED_KEY)
}

export function generateId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return 'id-' + Math.random().toString(36).slice(2) + Date.now().toString(36)
}
