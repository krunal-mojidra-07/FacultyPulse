import { useEffect, useMemo, useState } from 'react'

import { apiRequest } from '../../api/api.js'

import {
  PARAM_LABELS,
  formatNumber,
  getTrendData,
  analyzeCommentSentiment,
} from '../../utils/analytics.js'

import Card from '../common/Card.jsx'
import EmptyState from '../common/EmptyState.jsx'
import Avatar from '../common/Avatar.jsx'

import { TrendChart } from '../Dashboard/ComparisonCharts.jsx'

import './Reports.css'


// ============================================================
// CSV HELPERS
// ============================================================

function csvValue(value) {
  const text = String(value ?? '')

  return `"${text.replace(/"/g, '""')}"`
}


// ============================================================
// DOWNLOAD CSV REPORT
// ============================================================

function downloadReport(
  facultyStats,
  parameterStats,
  overview
) {
  const lines = []

  const totalFeedback =
    Number(overview?.totalFeedback || 0)

  const averageRating =
    Number(overview?.averageRating || 0)

  const sentiment =
    overview?.sentiment || {}


  // ==========================================================
  // REPORT HEADER
  // ==========================================================

  lines.push(
    csvValue('FacultyPulse - Faculty Performance Report')
  )

  lines.push(
    csvValue(
      `Generated: ${new Date().toLocaleDateString()}`
    )
  )

  lines.push('')

  lines.push(
    [
      csvValue('Total Feedback'),
      totalFeedback,
    ].join(',')
  )

  lines.push(
    [
      csvValue('Overall Average Rating'),
      formatNumber(averageRating),
    ].join(',')
  )

  lines.push('')


  // ==========================================================
  // SENTIMENT SUMMARY
  // ==========================================================

  lines.push(
    csvValue('Sentiment Summary')
  )

  lines.push(
    [
      csvValue('Positive'),
      Number(sentiment.positive || 0),
    ].join(',')
  )

  lines.push(
    [
      csvValue('Negative'),
      Number(sentiment.negative || 0),
    ].join(',')
  )

  lines.push(
    [
      csvValue('Mixed'),
      Number(sentiment.mixed || 0),
    ].join(',')
  )

  lines.push(
    [
      csvValue('Neutral'),
      Number(sentiment.neutral || 0),
    ].join(',')
  )

  lines.push('')


  // ==========================================================
  // FACULTY PERFORMANCE
  // ==========================================================

  lines.push(
    [
      'Faculty',
      'Employee ID',
      'Responses',
      'Average Rating',
      'Percentage',
      'Subject Knowledge',
      'Clarity',
      'Engagement',
      'Punctuality',
      'Satisfaction',
    ]
      .map(csvValue)
      .join(',')
  )


  facultyStats
    .filter(
      (faculty) =>
        Number(
          faculty.totalFeedback || 0
        ) > 0
    )
    .forEach((faculty) => {

      const average =
        Number(
          faculty.averageRating || 0
        )

      const percentage =
        (average / 5) * 100


      lines.push(
        [
          faculty.facultyName || '',
          faculty.employeeId || '',
          faculty.totalFeedback || 0,
          formatNumber(average),
          `${formatNumber(
            percentage,
            1
          )}%`,
          formatNumber(
            faculty.knowledge
          ),
          formatNumber(
            faculty.clarity
          ),
          formatNumber(
            faculty.engagement
          ),
          formatNumber(
            faculty.punctuality
          ),
          formatNumber(
            faculty.satisfaction
          ),
        ]
          .map(csvValue)
          .join(',')
      )

    })


  lines.push('')


  // ==========================================================
  // PARAMETER PERFORMANCE
  // ==========================================================

  lines.push(
    [
      'Parameter',
      'Average Rating',
    ]
      .map(csvValue)
      .join(',')
  )


  Object.entries(parameterStats)
    .forEach(
      ([parameter, value]) => {

        lines.push(
          [
            PARAM_LABELS[
              parameter
            ] || parameter,

            formatNumber(value),
          ]
            .map(csvValue)
            .join(',')
        )

      }
    )


  // ==========================================================
  // CREATE FILE
  // ==========================================================

  const blob = new Blob(
    [
      '\uFEFF' +
      lines.join('\n'),
    ],
    {
      type:
        'text/csv;charset=utf-8;',
    }
  )


  const url =
    URL.createObjectURL(blob)


  const link =
    document.createElement('a')


  link.href = url

  link.download =
    `facultypulse-report-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`


  document.body.appendChild(link)

  link.click()

  document.body.removeChild(link)

  URL.revokeObjectURL(url)
}


// ============================================================
// NORMALIZE FEEDBACK RESPONSE
// ============================================================

function extractFeedbacks(data) {

  if (Array.isArray(data)) {
    return data
  }

  if (Array.isArray(data?.feedback)) {
    return data.feedback
  }

  if (Array.isArray(data?.feedbacks)) {
    return data.feedbacks
  }

  if (Array.isArray(data?.results)) {
    return data.results
  }

  if (Array.isArray(data?.data)) {
    return data.data
  }

  return []
}


// ============================================================
// REPORTS COMPONENT
// ============================================================

export default function Reports({
  feedbacks: propFeedbacks = [],
  isDark = false,
}) {

  // ==========================================================
  // STATE
  // ==========================================================

  const [overview, setOverview] =
    useState(null)

  const [facultyStats, setFacultyStats] =
    useState([])

  const [backendFeedbacks, setBackendFeedbacks] =
    useState([])

  const [loading, setLoading] =
    useState(true)

  const [error, setError] =
    useState('')


  // ==========================================================
  // LOAD REPORT DATA
  // ==========================================================

  useEffect(() => {

    async function loadReports() {

      try {

        setLoading(true)

        setError('')


        const [
          overviewData,
          facultyData,
          feedbackData,
        ] = await Promise.all([

          apiRequest(
            '/analytics/overview'
          ),

          apiRequest(
            '/analytics/faculty'
          ),

          apiRequest(
            '/feedback'
          ),

        ])


        setOverview(
          overviewData.analytics || {}
        )


        setFacultyStats(
          facultyData.performance || []
        )


        setBackendFeedbacks(
          extractFeedbacks(
            feedbackData
          )
        )

      }

      catch (err) {

        console.error(
          'Failed to load reports:',
          err
        )


        setError(
          err.message ||
          'Failed to load reports.'
        )

      }

      finally {

        setLoading(false)

      }

    }


    loadReports()

  }, [])


  // ==========================================================
  // BACKEND ANALYTICS
  // ==========================================================

  const totalFeedback =
    Number(
      overview?.totalFeedback || 0
    )


  const overallAverage =
    Number(
      overview?.averageRating || 0
    )


  const parameterStats =
    overview?.parameters || {}


  const sentiment =
    overview?.sentiment || {}


  // ==========================================================
  // FEEDBACK DATA
  // ==========================================================

  const feedbacks =
    backendFeedbacks.length
      ? backendFeedbacks
      : propFeedbacks


  // ==========================================================
  // HIGHEST PARAMETER
  // ==========================================================

  const highestParam =
    useMemo(() => {

      const entries =
        Object.entries(
          parameterStats
        )
          .filter(
            ([, value]) =>
              Number(value || 0) > 0
          )


      if (!entries.length) {
        return null
      }


      return entries.reduce(
        (best, current) =>
          Number(current[1]) >
          Number(best[1])
            ? current
            : best
      )[0]

    }, [parameterStats])


  // ==========================================================
  // LOWEST PARAMETER
  // ==========================================================

  const lowestParam =
    useMemo(() => {

      const entries =
        Object.entries(
          parameterStats
        )
          .filter(
            ([, value]) =>
              Number(value || 0) > 0
          )


      if (!entries.length) {
        return null
      }


      return entries.reduce(
        (lowest, current) =>
          Number(current[1]) <
          Number(lowest[1])
            ? current
            : lowest
      )[0]

    }, [parameterStats])


  // ==========================================================
  // FACULTY RANKING
  // ==========================================================

  const ranking =
    useMemo(() => {

      return [...facultyStats]

        .filter(
          (faculty) =>
            Number(
              faculty.totalFeedback || 0
            ) > 0
        )

        .sort(
          (a, b) =>
            Number(
              b.averageRating || 0
            ) -
            Number(
              a.averageRating || 0
            )
        )

    }, [facultyStats])


  // ==========================================================
  // TREND
  // ==========================================================

  const trendData =
    useMemo(() => {

      if (!feedbacks.length) {
        return []
      }

      return getTrendData(
        feedbacks
      )

    }, [feedbacks])


  // ==========================================================
  // SENTIMENT BY FACULTY
  // ==========================================================

  const sentimentByFaculty =
    useMemo(() => {

      const grouped = {}


      feedbacks.forEach(
        (feedback) => {

          const assignment =
            feedback.teachingAssignment


          const faculty =
            assignment?.faculty


          const facultyId =
            faculty?._id ||
            feedback.facultyId


          const facultyName =
            faculty?.name ||
            feedback.facultyName ||
            'Faculty'


          if (!facultyId) {
            return
          }


          if (!grouped[facultyId]) {

            grouped[facultyId] = {

              facultyId,

              name:
                facultyName,

              comments: [],

            }

          }


          if (feedback.comment) {

            grouped[
              facultyId
            ].comments.push(
              feedback.comment
            )

          }

        }
      )


      return Object.values(grouped)

        .filter(
          (faculty) =>
            faculty.comments.length > 0
        )

        .map(
          (faculty) => ({

            facultyId:
              faculty.facultyId,

            name:
              faculty.name,

            ...analyzeCommentSentiment(
              faculty.comments
            ),

          })
        )

    }, [feedbacks])


  // ==========================================================
  // SENTIMENT TOTAL
  // ==========================================================

  const sentimentTotal =
    Number(sentiment.positive || 0) +
    Number(sentiment.negative || 0) +
    Number(sentiment.mixed || 0) +
    Number(sentiment.neutral || 0)


  // ==========================================================
  // SENTIMENT PERCENTAGE
  // ==========================================================

  const sentimentPercentage =
    (value) => {

      if (!sentimentTotal) {
        return 0
      }

      return Math.round(
        (
          Number(value || 0) /
          sentimentTotal
        ) * 100
      )

    }


  // ==========================================================
  // LOADING
  // ==========================================================

  if (loading) {

    return (

      <div className="reports-page">

        <div className="reports-toolbar">

          <div>

            <span className="section-eyebrow">
              REPORTING
            </span>

            <h2>
              Reports &amp; Analytics
            </h2>

          </div>

        </div>


        <EmptyState
          title="Loading reports..."
          message="Fetching the latest analytics from MongoDB."
        />

      </div>

    )

  }


  // ==========================================================
  // ERROR
  // ==========================================================

  if (error) {

    return (

      <div className="reports-page">

        <div className="reports-toolbar">

          <div>

            <span className="section-eyebrow">
              REPORTING
            </span>

            <h2>
              Reports &amp; Analytics
            </h2>

          </div>

        </div>


        <EmptyState
          title="Unable to load reports"
          message={error}
        />

      </div>

    )

  }


  // ==========================================================
  // NO DATA
  // ==========================================================

  if (totalFeedback === 0) {

    return (

      <div className="reports-page">

        <div className="reports-toolbar">

          <div>

            <span className="section-eyebrow">
              REPORTING
            </span>

            <h2>
              Reports &amp; Analytics
            </h2>

          </div>

        </div>


        <EmptyState
          title="Reports will appear once feedback is submitted"
          message="Submit anonymous feedback to generate faculty performance, parameter analytics and report data."
        />

      </div>

    )

  }


  // ==========================================================
  // RENDER
  // ==========================================================

  return (

    <div className="reports-page">


      {/* ====================================================
          TOOLBAR
          ==================================================== */}

      <div className="reports-toolbar">

        <div>

          <span className="section-eyebrow">
            REPORTING
          </span>

          <h2>
            Reports &amp; Analytics
          </h2>

          <p className="reports-subtitle">
            Real-time analytics from
            anonymous student feedback
          </p>

        </div>


        <div className="reports-toolbar-actions no-print">

          <button
            type="button"
            className="btn btn-ghost"
            onClick={() =>
              downloadReport(
                facultyStats,
                parameterStats,
                overview
              )
            }
          >
            Download CSV
          </button>


          <button
            type="button"
            className="btn btn-primary"
            onClick={() =>
              window.print()
            }
          >
            Print / Save PDF
          </button>

        </div>

      </div>


      {/* ====================================================
          PRINT HEADER
          ==================================================== */}

      <div className="print-only print-report-header">

        <div className="print-brand">
          <strong>
            FacultyPulse
          </strong>

          <span>
            Faculty Feedback &amp; Performance Analytics
          </span>
        </div>


        <h2>
          Faculty Performance Report
        </h2>


        <p>
          Generated on{' '}
          {new Date().toLocaleDateString()}
          {' · '}
          {totalFeedback}
          {' anonymous responses'}
        </p>

      </div>


      {/* ====================================================
          REPORT SUMMARY
          ==================================================== */}

      <div className="report-summary-strip">

        <div className="report-summary-item">

          <span>
            Total Responses
          </span>

          <strong>
            {totalFeedback}
          </strong>

        </div>


        <div className="report-summary-item">

          <span>
            Average Rating
          </span>

          <strong>
            {formatNumber(
              overallAverage
            )}{' '}
            / 5
          </strong>

        </div>


        <div className="report-summary-item">

          <span>
            Positive Sentiment
          </span>

          <strong>
            {sentimentPercentage(
              sentiment.positive
            )}%
          </strong>

        </div>


        <div className="report-summary-item">

          <span>
            Neutral Sentiment
          </span>

          <strong>
            {sentimentPercentage(
              sentiment.neutral
            )}%
          </strong>

        </div>

      </div>


      {/* ====================================================
          REPORT GRID
          ==================================================== */}

      <div className="reports-grid">


        {/* ==================================================
            OVERALL SUMMARY
            ================================================== */}

        <Card
          title="Overall Performance"
          subtitle="Current institution-wide feedback statistics"
        >

          <ul className="summary-list">

            <li>

              <span className="tag tag-success">
                Responses
              </span>

              <strong>
                {totalFeedback}
              </strong>

            </li>


            <li>

              <span className="tag tag-success">
                Average Rating
              </span>

              <strong>
                {formatNumber(
                  overallAverage
                )}{' '}
                / 5
              </strong>

            </li>


            <li>

              <span className="tag tag-success">
                Highest Parameter
              </span>

              <span>

                {highestParam
                  ? `${PARAM_LABELS[highestParam] || highestParam} — ${formatNumber(parameterStats[highestParam])} / 5`
                  : '—'}

              </span>

            </li>


            <li>

              <span className="tag tag-warning">
                Lowest Parameter
              </span>

              <span>

                {lowestParam
                  ? `${PARAM_LABELS[lowestParam] || lowestParam} — ${formatNumber(parameterStats[lowestParam])} / 5`
                  : '—'}

              </span>

            </li>

          </ul>

        </Card>


        {/* ==================================================
            PARAMETER SUMMARY
            ================================================== */}

        <Card
          title="Parameter-wise Summary"
          subtitle="Average rating for each evaluation criterion"
        >

          <div className="table-scroll">

            <table className="data-table">

              <thead>

                <tr>

                  <th>
                    Parameter
                  </th>

                  <th>
                    Average Rating
                  </th>

                  <th>
                    Score
                  </th>

                </tr>

              </thead>


              <tbody>

                {Object.entries(
                  parameterStats
                ).map(
                  ([parameter, value]) => (

                    <tr
                      key={parameter}
                    >

                      <td>
                        {PARAM_LABELS[
                          parameter
                        ] || parameter}
                      </td>

                      <td>
                        {formatNumber(
                          value
                        )}
                      </td>

                      <td>
                        {formatNumber(
                          value
                        )}{' '}
                        / 5
                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>

        </Card>


        {/* ==================================================
            FACULTY PERFORMANCE
            ================================================== */}

        <Card
          title="Faculty Performance"
          subtitle="Based on actual submitted ratings"
        >

          <div className="table-scroll">

            <table className="data-table">

              <thead>

                <tr>

                  <th>
                    Faculty
                  </th>

                  <th>
                    Avg. Rating
                  </th>

                  <th>
                    Responses
                  </th>

                  <th>
                    Percentage
                  </th>

                </tr>

              </thead>


              <tbody>

                {ranking.map(
                  (faculty) => {

                    const averageRating =
                      Number(
                        faculty.averageRating ||
                        0
                      )


                    const percentage =
                      (
                        averageRating /
                        5
                      ) * 100


                    return (

                      <tr
                        key={
                          faculty.facultyId
                        }
                      >

                        <td>

                          <span className="name-cell">

                            <Avatar
                              id={
                                faculty.facultyId
                              }
                              name={
                                faculty.facultyName
                              }
                            />

                            <span>
                              {faculty.facultyName}
                            </span>

                          </span>

                        </td>


                        <td>
                          {formatNumber(
                            averageRating
                          )}{' '}
                          / 5
                        </td>


                        <td>
                          {
                            faculty.totalFeedback
                          }
                        </td>


                        <td>
                          {formatNumber(
                            percentage,
                            1
                          )}
                          %
                        </td>

                      </tr>

                    )

                  }
                )}

              </tbody>

            </table>

          </div>

        </Card>


        {/* ==================================================
            PARAMETER PERFORMANCE
            ================================================== */}

        <Card
          title="Faculty Parameter Details"
          subtitle="Performance breakdown by faculty"
        >

          <div className="table-scroll">

            <table className="data-table">

              <thead>

                <tr>

                  <th>
                    Faculty
                  </th>

                  <th>
                    Knowledge
                  </th>

                  <th>
                    Clarity
                  </th>

                  <th>
                    Engagement
                  </th>

                  <th>
                    Punctuality
                  </th>

                  <th>
                    Satisfaction
                  </th>

                </tr>

              </thead>


              <tbody>

                {ranking.map(
                  (faculty) => (

                    <tr
                      key={
                        `parameters-${faculty.facultyId}`
                      }
                    >

                      <td>

                        <span className="name-cell">

                          <Avatar
                            id={
                              faculty.facultyId
                            }
                            name={
                              faculty.facultyName
                            }
                          />

                          <span>
                            {faculty.facultyName}
                          </span>

                        </span>

                      </td>


                      <td>
                        {formatNumber(
                          faculty.knowledge
                        )}
                      </td>


                      <td>
                        {formatNumber(
                          faculty.clarity
                        )}
                      </td>


                      <td>
                        {formatNumber(
                          faculty.engagement
                        )}
                      </td>


                      <td>
                        {formatNumber(
                          faculty.punctuality
                        )}
                      </td>


                      <td>
                        {formatNumber(
                          faculty.satisfaction
                        )}
                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>

        </Card>


        {/* ==================================================
            FEEDBACK TREND
            ================================================== */}

        <Card
          title="Feedback Trend"
          subtitle="Average rating over time"
        >

          <TrendChart
            trendData={trendData}
            isDark={isDark}
          />

        </Card>


        {/* ==================================================
            SENTIMENT
            ================================================== */}

        <Card
          title="Comment Sentiment Overview"
          subtitle="Keyword-based analysis of submitted comments"
        >

          <div className="sentiment-report-summary">

            <div className="sentiment-report-item sentiment-positive">

              <span>
                Positive
              </span>

              <strong>
                {sentiment.positive || 0}
              </strong>

              <small>
                {sentimentPercentage(
                  sentiment.positive
                )}%
              </small>

            </div>


            <div className="sentiment-report-item sentiment-negative">

              <span>
                Negative
              </span>

              <strong>
                {sentiment.negative || 0}
              </strong>

              <small>
                {sentimentPercentage(
                  sentiment.negative
                )}%
              </small>

            </div>


            <div className="sentiment-report-item sentiment-mixed">

              <span>
                Mixed
              </span>

              <strong>
                {sentiment.mixed || 0}
              </strong>

              <small>
                {sentimentPercentage(
                  sentiment.mixed
                )}%
              </small>

            </div>


            <div className="sentiment-report-item sentiment-neutral">

              <span>
                Neutral
              </span>

              <strong>
                {sentiment.neutral || 0}
              </strong>

              <small>
                {sentimentPercentage(
                  sentiment.neutral
                )}%
              </small>

            </div>

          </div>


          {sentimentByFaculty.length ? (

            <div className="table-scroll">

              <table className="data-table">

                <thead>

                  <tr>

                    <th>
                      Faculty
                    </th>

                    <th>
                      Positive Signals
                    </th>

                    <th>
                      Constructive / Critical
                    </th>

                    <th>
                      Summary
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {sentimentByFaculty.map(
                    (item) => (

                      <tr
                        key={
                          item.facultyId
                        }
                      >

                        <td>

                          <span className="name-cell">

                            <Avatar
                              id={
                                item.facultyId
                              }
                              name={
                                item.name
                              }
                            />

                            <span>
                              {item.name}
                            </span>

                          </span>

                        </td>


                        <td>
                          {
                            item.positive
                          }
                        </td>


                        <td>
                          {
                            item.negative
                          }
                        </td>


                        <td>
                          {
                            item.verdict
                          }
                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          ) : (

            <p className="table-empty-note">
              No comments submitted yet.
            </p>

          )}

        </Card>


      </div>


      {/* ====================================================
          REPORT FOOTER
          ==================================================== */}

      <div className="report-footer print-only">

        <p>
          FacultyPulse — Faculty Feedback &amp;
          Performance Analytics
        </p>

        <p>
          This report contains aggregated
          anonymous feedback data.
        </p>

      </div>


    </div>

  )
}