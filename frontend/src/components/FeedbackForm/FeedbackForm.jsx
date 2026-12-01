import { useEffect, useMemo, useState } from 'react'

import { apiRequest } from '../../api/api.js'

import './FeedbackForm.css'


// ============================================================
// RATING PARAMETERS
// ============================================================

const RATING_FIELDS = [
  {
    key: 'knowledge',
    label: 'Subject Knowledge',
    description: 'Knowledge and understanding of the subject',
  },
  {
    key: 'clarity',
    label: 'Clarity of Explanation',
    description: 'Explains concepts clearly and effectively',
  },
  {
    key: 'engagement',
    label: 'Student Engagement',
    description: 'Encourages participation and interaction',
  },
  {
    key: 'punctuality',
    label: 'Punctuality',
    description: 'Maintains punctuality and regularity',
  },
  {
    key: 'satisfaction',
    label: 'Overall Satisfaction',
    description: 'Overall experience with the faculty member',
  },
]


const INITIAL_RATINGS = {
  knowledge: 0,
  clarity: 0,
  engagement: 0,
  punctuality: 0,
  satisfaction: 0,
}


// ============================================================
// STORAGE HELPERS
// ============================================================

function getSubmissionKey(
  teachingAssignmentId,
  user
) {
  const userKey =
    user?.email ||
    user?._id ||
    user?.id ||
    'student'

  return `facultyPulse_submitted_${userKey}_${teachingAssignmentId}`
}


// ============================================================
// FEEDBACK FORM
// ============================================================

export default function FeedbackForm({
  user,
  onSubmitted,
}) {

  // ==========================================================
  // DATA
  // ==========================================================

  const [assignments, setAssignments] =
    useState([])

  const [loadingAssignments, setLoadingAssignments] =
    useState(true)

  const [faculty, setFaculty] =
    useState('')

  const [subject, setSubject] =
    useState('')

  const [ratings, setRatings] =
    useState(INITIAL_RATINGS)

  const [comment, setComment] =
    useState('')

  const [errors, setErrors] =
    useState({})

  const [status, setStatus] =
    useState('')

  const [isSubmitting, setIsSubmitting] =
    useState(false)

  const [alreadySubmitted, setAlreadySubmitted] =
    useState(false)


  // ==========================================================
  // LOAD TEACHING ASSIGNMENTS
  // ==========================================================

  useEffect(() => {

    async function loadAssignments() {

      try {

        setLoadingAssignments(true)

        const data =
          await apiRequest(
            '/teaching-assignments'
          )

        const list =
          Array.isArray(data)
            ? data
            : data?.assignments ||
              data?.results ||
              data?.data ||
              []

        setAssignments(list)

      } catch (error) {

        console.error(
          'Failed to load teaching assignments:',
          error
        )

        setStatus(
          error.message ||
          'Unable to load faculty assignments.'
        )

      } finally {

        setLoadingAssignments(false)

      }

    }

    loadAssignments()

  }, [])


  // ==========================================================
  // GROUP FACULTY
  // ==========================================================

  const facultyOptions =
    useMemo(() => {

      const map = new Map()

      assignments.forEach(
        (assignment) => {

          const facultyData =
            assignment?.faculty

          if (!facultyData) {
            return
          }

          const id =
            facultyData._id ||
            facultyData.id

          if (!id) {
            return
          }

          if (!map.has(id)) {

            map.set(id, {
              id,
              name:
                facultyData.name ||
                'Faculty',
              employeeId:
                facultyData.employeeId ||
                '',
              designation:
                facultyData.designation ||
                'Faculty',
              department:
                assignment?.department,
            })

          }

        }
      )

      return Array.from(
        map.values()
      )

    }, [assignments])


  // ==========================================================
  // SELECTED FACULTY
  // ==========================================================

  const selectedFaculty =
    useMemo(() => {

      return facultyOptions.find(
        (item) =>
          item.id === faculty
      ) || null

    }, [
      faculty,
      facultyOptions,
    ])


  // ==========================================================
  // SUBJECT OPTIONS
  // ==========================================================

  const subjectOptions =
    useMemo(() => {

      if (!faculty) {
        return []
      }

      return assignments
        .filter(
          (assignment) => {

            const facultyId =
              assignment?.faculty?._id ||
              assignment?.faculty?.id ||
              assignment?.faculty

            return String(
              facultyId
            ) === String(faculty)

          }
        )
        .map(
          (assignment) => {

            const subjectData =
              assignment?.subject

            return {
              id:
                assignment?._id ||
                assignment?.id,

              assignmentId:
                assignment?._id ||
                assignment?.id,

              subjectId:
                subjectData?._id ||
                subjectData?.id,

              code:
                subjectData?.code ||
                '',

              name:
                subjectData?.name ||
                'Subject',

              semester:
                assignment?.semester,

              section:
                assignment?.section,

              academicYear:
                assignment?.academicYear,

              department:
                assignment?.department,

            }

          }
        )

    }, [
      assignments,
      faculty,
    ])


  // ==========================================================
  // SELECTED SUBJECT / ASSIGNMENT
  // ==========================================================

  const selectedAssignment =
    useMemo(() => {

      return subjectOptions.find(
        (item) =>
          String(item.assignmentId) ===
          String(subject)
      ) || null

    }, [
      subject,
      subjectOptions,
    ])


  // ==========================================================
  // COMPLETED RATINGS
  // ==========================================================

  const completedRatings =
    useMemo(() => {

      return Object.values(
        ratings
      ).filter(
        (value) =>
          Number(value) >= 1 &&
          Number(value) <= 5
      ).length

    }, [ratings])


  const progressPercentage =
    (
      completedRatings /
      RATING_FIELDS.length
    ) * 100


  // ==========================================================
  // FACULTY CHANGE
  // ==========================================================

  const handleFacultyChange =
    (event) => {

      const value =
        event.target.value

      setFaculty(value)

      setSubject('')

      setAlreadySubmitted(false)

      setErrors(
        (previous) => ({
          ...previous,
          faculty: '',
          subject: '',
        })
      )

      setStatus('')

    }


  // ==========================================================
  // SUBJECT CHANGE
  // ==========================================================

  const handleSubjectChange =
    (event) => {

      const value =
        event.target.value

      setSubject(value)

      setErrors(
        (previous) => ({
          ...previous,
          subject: '',
        })
      )

      setStatus('')

      setAlreadySubmitted(false)

      if (value) {

        const key =
          getSubmissionKey(
            value,
            user
          )

        setAlreadySubmitted(
          localStorage.getItem(
            key
          ) === 'true'
        )

      }

    }


  // ==========================================================
  // RATING CHANGE
  // ==========================================================

  const handleRatingChange =
    (
      field,
      value
    ) => {

      setRatings(
        (previous) => ({
          ...previous,
          [field]: value,
        })
      )

      setErrors(
        (previous) => ({
          ...previous,
          [field]: '',
        })
      )

      setStatus('')

    }


  // ==========================================================
  // COMMENT CHANGE
  // ==========================================================

  const handleCommentChange =
    (event) => {

      setComment(
        event.target.value
      )

      setErrors(
        (previous) => ({
          ...previous,
          comment: '',
        })
      )

      setStatus('')

    }


  // ==========================================================
  // VALIDATION
  // ==========================================================

  const validateForm =
    () => {

      const nextErrors = {}

      if (!faculty) {

        nextErrors.faculty =
          'Please select a faculty member.'

      }

      if (!subject) {

        nextErrors.subject =
          'Please select a subject or course.'

      }

      RATING_FIELDS.forEach(
        ({ key }) => {

          const value =
            Number(ratings[key])

          if (
            !value ||
            value < 1 ||
            value > 5
          ) {

            nextErrors[key] =
              'Please select a rating.'

          }

        }
      )

      if (
        comment.length > 1000
      ) {

        nextErrors.comment =
          'Comments cannot exceed 1000 characters.'

      }

      setErrors(
        nextErrors
      )

      return (
        Object.keys(
          nextErrors
        ).length === 0
      )

    }


  // ==========================================================
  // SUBMIT
  // ==========================================================

  const handleSubmit =
    async (event) => {

      event.preventDefault()

      if (isSubmitting) {
        return
      }

      setStatus('')

      if (!validateForm()) {

        setStatus(
          'Please complete all required ratings.'
        )

        return
      }

      if (!selectedAssignment) {

        setStatus(
          'Please select a valid subject.'
        )

        return
      }

      const assignmentId =
        selectedAssignment.assignmentId

      const submissionKey =
        getSubmissionKey(
          assignmentId,
          user
        )

      if (
        localStorage.getItem(
          submissionKey
        ) === 'true'
      ) {

        setAlreadySubmitted(true)

        setStatus(
          'You have already submitted feedback for this course.'
        )

        return
      }


      try {

        setIsSubmitting(true)

        setStatus(
          'Submitting your anonymous feedback...'
        )


        await apiRequest(
          '/feedback',
          {
            method: 'POST',

            body: JSON.stringify({

              teachingAssignment:
                assignmentId,

              ratings: {
                knowledge:
                  Number(
                    ratings.knowledge
                  ),

                clarity:
                  Number(
                    ratings.clarity
                  ),

                engagement:
                  Number(
                    ratings.engagement
                  ),

                punctuality:
                  Number(
                    ratings.punctuality
                  ),

                satisfaction:
                  Number(
                    ratings.satisfaction
                  ),
              },

              comment:
                comment.trim(),

            }),

          }
        )


        localStorage.setItem(
          submissionKey,
          'true'
        )


        setAlreadySubmitted(true)

        setStatus(
          '✓ Anonymous feedback submitted successfully! Your identity is not stored with this feedback.'
        )


        setFaculty('')

        setSubject('')

        setRatings(
          INITIAL_RATINGS
        )

        setComment('')

        setErrors({})


        try {

          if (onSubmitted) {
            await onSubmitted()
          }

        } catch (analyticsError) {

          console.error(
            'Analytics refresh failed:',
            analyticsError
          )

        }


      } catch (error) {

        console.error(
          'Feedback submission failed:',
          error
        )

        setStatus(
          error.message ||
          'Failed to submit feedback. Please try again.'
        )

      } finally {

        setIsSubmitting(false)

      }

    }


  // ==========================================================
  // LOADING
  // ==========================================================

  if (loadingAssignments) {

    return (

      <div className="feedback-page">

        <div className="feedback-loading">

          <div className="feedback-loading-spinner" />

          <h3>
            Loading feedback form...
          </h3>

          <p>
            Fetching available faculty and courses.
          </p>

        </div>

      </div>

    )

  }


  // ==========================================================
  // RENDER
  // ==========================================================

  return (

    <div className="feedback-page">


      {/* ====================================================
          INTRODUCTION
          ==================================================== */}

      <section className="feedback-intro">

        <div className="feedback-intro-icon">
          FA
        </div>

        <div className="feedback-intro-content">

          <span className="feedback-eyebrow">
            ANONYMOUS EVALUATION
          </span>

          <h1>
            Anonymous Faculty Feedback
          </h1>

          <p>
            This form does not collect your name,
            email, enrollment number, or any other
            identifying information.
          </p>

          <p>
            Responses are stored only as anonymous
            ratings and comments.
          </p>

        </div>


        <div className="feedback-anonymous-banner">

          <div className="feedback-lock">
            🔒
          </div>

          <div>

            <strong>
              Your feedback is anonymous
            </strong>

            <span>
              No student identity is stored with your
              response. Please answer honestly and
              constructively.
            </span>

          </div>

        </div>

      </section>


      <form
        className="feedback-form"
        onSubmit={handleSubmit}
        noValidate
      >


        {/* ==================================================
            FACULTY & COURSE
            ================================================== */}

        <section className="feedback-section">

          <div className="feedback-section-header">

            <div>

              <h2>
                Faculty &amp; Course
              </h2>

              <p>
                Select the faculty member and subject
                you want to evaluate.
              </p>

            </div>

            <span className="required-badge">
              * Required
            </span>

          </div>


          <div className="feedback-fields-grid">


            {/* FACULTY */}

            <div className="feedback-field">

              <label htmlFor="faculty">
                Faculty member
                <span>*</span>
              </label>

              <select
                id="faculty"
                value={faculty}
                onChange={
                  handleFacultyChange
                }
                className={
                  errors.faculty
                    ? 'input-error'
                    : ''
                }
              >

                <option value="">
                  Select Faculty
                </option>

                {facultyOptions.map(
                  (item) => (

                    <option
                      key={item.id}
                      value={item.id}
                    >
                      {item.name}
                      {item.employeeId
                        ? ` — ${item.employeeId}`
                        : ''}
                    </option>

                  )
                )}

              </select>

              {errors.faculty && (

                <span className="field-error">
                  {errors.faculty}
                </span>

              )}

              <button
                type="button"
                className="add-faculty-link"
                onClick={() =>
                  setStatus(
                    'Faculty profiles can be added by an administrator.'
                  )
                }
              >
                + Can't find your faculty? Add them
              </button>

            </div>


            {/* DEPARTMENT */}

            <div className="feedback-field">

              <label>
                Department
              </label>

              <div className="readonly-field">

                {selectedFaculty?.department?.name ||
                  selectedFaculty?.department?.code ||
                  '—'}

              </div>

            </div>


            {/* SUBJECT */}

            <div className="feedback-field">

              <label htmlFor="subject">
                Subject / Course
                <span>*</span>
              </label>

              <select
                id="subject"
                value={subject}
                onChange={
                  handleSubjectChange
                }
                disabled={!faculty}
                className={
                  errors.subject
                    ? 'input-error'
                    : ''
                }
              >

                <option value="">
                  {faculty
                    ? 'Select Subject / Course'
                    : 'Select Faculty First'}
                </option>

                {subjectOptions.map(
                  (item) => (

                    <option
                      key={
                        item.assignmentId
                      }
                      value={
                        item.assignmentId
                      }
                    >
                      {item.code
                        ? `${item.code} — `
                        : ''}
                      {item.name}
                    </option>

                  )
                )}

              </select>

              {errors.subject && (

                <span className="field-error">
                  {errors.subject}
                </span>

              )}

            </div>


            {/* SEMESTER */}

            <div className="feedback-field">

              <label>
                Semester / Class
              </label>

              <div className="readonly-field">

                {selectedAssignment
                  ? `Semester ${selectedAssignment.semester || '—'}${
                      selectedAssignment.section
                        ? ` · Section ${selectedAssignment.section}`
                        : ''
                    }`
                  : '—'}

              </div>

            </div>

          </div>


          {/* ASSIGNMENT DETAILS */}

          {selectedAssignment && (

            <div className="assignment-info">

              <div>
                <span>
                  Subject
                </span>

                <strong>
                  {selectedAssignment.name}
                </strong>
              </div>

              <div>
                <span>
                  Academic Year
                </span>

                <strong>
                  {selectedAssignment.academicYear ||
                    '—'}
                </strong>
              </div>

              {selectedAssignment.section && (

                <div>
                  <span>
                    Section
                  </span>

                  <strong>
                    {selectedAssignment.section}
                  </strong>
                </div>

              )}

            </div>

          )}

          {alreadySubmitted && (

            <div className="already-submitted">

              <span>
                ✓
              </span>

              <div>

                <strong>
                  Feedback already submitted
                </strong>

                <p>
                  You have already submitted anonymous
                  feedback for this faculty and course.
                </p>

              </div>

            </div>

          )}

        </section>


        {/* ==================================================
            TEACHING EVALUATION
            ================================================== */}

        <section className="feedback-section">

          <div className="feedback-section-header">

            <div>

              <h2>
                Teaching Evaluation
              </h2>

              <p>
                Please rate the faculty member from
                1 to 5.
              </p>

            </div>

            <span className="progress-badge">
              {completedRatings}/5 completed
            </span>

          </div>


          {/* PROGRESS */}

          <div className="rating-progress">

            <div className="rating-progress-track">

              <div
                className="rating-progress-fill"
                style={{
                  width:
                    `${progressPercentage}%`,
                }}
              />

            </div>

          </div>


          {/* RATING GRID */}

          <div className="rating-grid">

            {RATING_FIELDS.map(
              ({
                key,
                label,
                description,
              }) => {

                const selected =
                  Number(
                    ratings[key]
                  )

                return (

                  <div
                    className={
                      `rating-card ${
                        errors[key]
                          ? 'rating-card-error'
                          : ''
                      }`
                    }
                    key={key}
                  >

                    <div className="rating-card-header">

                      <div>

                        <h3>
                          {label}
                          <span>*</span>
                        </h3>

                        <p>
                          {description}
                        </p>

                      </div>

                      {selected > 0 && (

                        <span className="selected-rating">
                          {selected}/5
                        </span>

                      )}

                    </div>


                    <div
                      className="rating-options"
                      role="radiogroup"
                      aria-label={label}
                    >

                      {[1, 2, 3, 4, 5].map(
                        (value) => (

                          <button
                            type="button"
                            key={value}
                            className={
                              `rating-option ${
                                selected === value
                                  ? 'selected'
                                  : ''
                              }`
                            }
                            onClick={() =>
                              handleRatingChange(
                                key,
                                value
                              )
                            }
                            aria-label={
                              `${label}: ${value} out of 5`
                            }
                            aria-pressed={
                              selected === value
                            }
                          >
                            {value}
                          </button>

                        )
                      )}

                    </div>


                    {errors[key] && (

                      <span className="field-error">
                        {errors[key]}
                      </span>

                    )}

                  </div>

                )

              }
            )}

          </div>


          {/* RATING GUIDE */}

          <div className="rating-guide">

            <span>
              1 <small>Poor</small>
            </span>

            <span>
              2 <small>Fair</small>
            </span>

            <span>
              3 <small>Average</small>
            </span>

            <span>
              4 <small>Good</small>
            </span>

            <span>
              5 <small>Excellent</small>
            </span>

          </div>

        </section>


        {/* ==================================================
            COMMENTS
            ================================================== */}

        <section className="feedback-section comments-section">

          <div className="feedback-section-header">

            <div>

              <h2>
                Additional Comments
              </h2>

              <p>
                Share suggestions, observations,
                or areas for improvement.
              </p>

            </div>

            <span className="optional-badge">
              Optional
            </span>

          </div>


          <div className="feedback-field">

            <label htmlFor="comments">
              Your Comments
            </label>

            <textarea
              id="comments"
              value={comment}
              onChange={
                handleCommentChange
              }
              maxLength={1000}
              rows={6}
              placeholder="Share your experience, suggestions, or areas for improvement..."
              className={
                errors.comment
                  ? 'input-error'
                  : ''
              }
            />

            <div className="comment-meta">

              <span>
                Your comments may be used for anonymous
                sentiment analysis.
              </span>

              <span>
                {comment.length}/1000
              </span>

            </div>

            {errors.comment && (

              <span className="field-error">
                {errors.comment}
              </span>

            )}

          </div>

        </section>


        {/* ==================================================
            STATUS
            ================================================== */}

        {status && (

          <div
            className={
              `feedback-status ${
                status.startsWith('✓')
                  ? 'success'
                  : status.includes(
                      'Submitting'
                    )
                    ? 'info'
                    : 'error'
              }`
            }
          >
            {status}
          </div>

        )}


        {/* ==================================================
            SUBMIT
            ================================================== */}

        <div className="feedback-submit-area">

          <button
            type="submit"
            className="submit-feedback-btn"
            disabled={
              isSubmitting ||
              alreadySubmitted
            }
          >

            {isSubmitting
              ? 'Submitting...'
              : alreadySubmitted
                ? 'Feedback Already Submitted'
                : (
                  <>
                    Submit Anonymous Feedback
                    <span>→</span>
                  </>
                )}

          </button>


          <div className="submit-privacy">

            <span>
              🔒
            </span>

            <span>
              Student identity is never stored
              with feedback.
            </span>

          </div>

        </div>

      </form>


      {/* ====================================================
          PAGE FOOTER
          ==================================================== */}

      <div className="feedback-footer">

        Anonymous feedback system.
        Student identity is never stored with feedback.

      </div>

    </div>

  )
}