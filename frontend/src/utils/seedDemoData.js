import { FACULTY } from '../data/facultyData.js'
import { PARAMS } from './analytics.js'
import { generateId, saveFeedback, getFeedbacks } from './storage.js'

const SAMPLE_COMMENTS = [
  'Explains concepts very clearly with good real-world examples.',
  'Sessions are engaging and the pace is easy to follow.',
  'Very knowledgeable, but sometimes rushes through difficult topics.',
  'Always punctual and well prepared for every class.',
  'Would appreciate more interactive discussion during lectures.',
  'One of the best faculty members, very approachable for doubts.',
  'Explanation could be clearer for beginners in the topic.',
  'Great support during lab sessions and assignments.',
  'Lectures are a bit monotone, more examples would help.',
  'Encourages questions and creates a comfortable classroom environment.',
  'Needs improvement in managing class time effectively.',
  'Extremely thorough and organized teaching style.',
  'Genuinely passionate about the subject, it shows in every class.',
  'Slides are hard to follow and feel disorganized at times.',
  'Patient with questions, never makes anyone feel bad for asking.',
  'Class often starts late, punctuality could improve.',
  'Fantastic at connecting theory with practical industry examples.',
  'Feedback on assignments is minimal, more detail would help.',
  'Friendly, approachable, and clearly loves teaching.',
  'A bit difficult to follow when topics get advanced quickly.',
]

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function daysAgo(n) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString()
}

export function seedDemoData(recordsPerFaculty = 6) {
  FACULTY.forEach((faculty) => {
    faculty.subjects.forEach((subject) => {
      const count = randomInt(Math.max(2, recordsPerFaculty - 2), recordsPerFaculty + 2)
      for (let i = 0; i < count; i += 1) {
        const ratings = {}
        // Bias ratings per-faculty slightly so the demo dashboard has
        // visible variation between "top rated" and "needs improvement".
        const bias = (faculty.id.charCodeAt(3) % 3) - 1 // -1, 0 or 1
        PARAMS.forEach((p) => {
          const base = randomInt(3, 5) + bias
          ratings[p] = Math.min(5, Math.max(1, base))
        })

        const feedback = {
          id: generateId(),
          facultyId: faculty.id,
          subjectId: subject.id,
          department: faculty.department,
          semester: subject.semester,
          ratings,
          comment: SAMPLE_COMMENTS[randomInt(0, SAMPLE_COMMENTS.length - 1)],
          timestamp: daysAgo(randomInt(0, 20)),
        }
        saveFeedback(feedback)
      }
    })
  })
  return getFeedbacks()
}
