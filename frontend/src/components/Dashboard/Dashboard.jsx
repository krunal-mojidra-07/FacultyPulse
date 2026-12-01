import { useEffect, useState } from 'react'
import { apiRequest } from '../../api/api.js'

import {
  formatNumber,
  MIN_RESPONSES_FOR_RANKING,
} from '../../utils/analytics.js'

import Card from '../common/Card.jsx'
import EmptyState from '../common/EmptyState.jsx'
import KPICard from './KPICard.jsx'
import FacultyTable from './FacultyTable.jsx'
import ParameterTable from './ParameterTable.jsx'

import {
  FacultyComparisonChart,
  ParameterComparisonChart,
  TrendChart,
  SemesterPerformanceChart,
  SubjectPerformanceChart,
} from './ComparisonCharts.jsx'

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts'

import './Dashboard.css'


// ==========================================================
// SENTIMENT + INSIGHT HELPERS
// ==========================================================

const PARAMETER_LABELS = {
  knowledge: 'Subject Knowledge',
  clarity: 'Explanation & Clarity',
  engagement: 'Student Engagement',
  punctuality: 'Punctuality',
  satisfaction: 'Overall Satisfaction',
}


// ==========================================================
// GET STRONGEST PARAMETER
// ==========================================================

const getStrongestParameter = (parameters = {}) => {
  const entries = Object.entries(PARAMETER_LABELS)
    .map(([key, label]) => ({
      key,
      label,
      value: Number(parameters?.[key] || 0),
    }))
    .filter((item) => item.value > 0)

  if (!entries.length) {
    return null
  }

  return entries.reduce((best, current) =>
    current.value > best.value
      ? current
      : best
  )
}


// ==========================================================
// GET LOWEST PARAMETER
// ==========================================================

const getFocusParameter = (parameters = {}) => {
  const entries = Object.entries(PARAMETER_LABELS)
    .map(([key, label]) => ({
      key,
      label,
      value: Number(parameters?.[key] || 0),
    }))
    .filter((item) => item.value > 0)

  if (!entries.length) {
    return null
  }

  return entries.reduce((lowest, current) =>
    current.value < lowest.value
      ? current
      : lowest
  )
}


// ==========================================================
// SENTIMENT INSIGHT
// ==========================================================

const getSentimentInsight = (sentiment = {}) => {
  const positive = Number(
    sentiment?.positive || 0
  )

  const negative = Number(
    sentiment?.negative || 0
  )

  const mixed = Number(
    sentiment?.mixed || 0
  )

  const neutral = Number(
    sentiment?.neutral || 0
  )

  const total =
    positive +
    negative +
    mixed +
    neutral

  if (!total) {
    return {
      title: 'Sentiment insight',
      text:
        'There is not enough comment data to generate a sentiment insight.',
    }
  }

  const positivePercentage =
    (positive / total) * 100

  if (positivePercentage >= 70) {
    return {
      title: 'Positive feedback trend',
      text:
        `${Math.round(
          positivePercentage
        )}% of analyzed comments are positive, indicating generally favorable student feedback.`,
    }
  }

  if (negative > positive) {
    return {
      title: 'Negative feedback detected',
      text:
        'Negative comments currently exceed positive comments. Review comments and evaluation parameters to identify areas requiring attention.',
    }
  }

  if (mixed > 0) {
    return {
      title: 'Mixed feedback detected',
      text:
        'Some comments contain both positive and negative indicators. Reviewing these comments can help identify specific improvement opportunities.',
    }
  }

  return {
    title: 'Mostly neutral feedback',
    text:
      'A large portion of analyzed comments is neutral. Additional detailed comments may provide more actionable insights.',
  }
}


// ==========================================================
// DASHBOARD
// ==========================================================

export default function Dashboard({
  onSeedDemo,
  isDark = false,
}) {

  // ========================================================
  // STATE
  // ========================================================

  const [overview, setOverview] = useState(null)

  const [facultyStats, setFacultyStats] = useState([])

  const [trendData, setTrendData] = useState([])

  const [semesterData, setSemesterData] = useState([])

  const [subjectData, setSubjectData] = useState([])

  const [loading, setLoading] = useState(true)

  const [error, setError] = useState('')


  // ========================================================
  // LOAD ANALYTICS
  // ========================================================

  useEffect(() => {

    const loadAnalytics = async () => {

      try {

        setLoading(true)
        setError('')


        const [
          overviewData,
          facultyData,
          trendResponse,
          semesterResponse,
          subjectResponse,
        ] = await Promise.all([

          apiRequest(
            '/analytics/overview'
          ),

          apiRequest(
            '/analytics/faculty'
          ),

          apiRequest(
            '/analytics/trend'
          ),

          apiRequest(
            '/analytics/semester'
          ),

          apiRequest(
            '/analytics/subject'
          ),

        ])


        // ==================================================
        // DEBUG
        // ==================================================

        console.log(
          'DASHBOARD OVERVIEW:',
          overviewData
        )

        console.log(
          'DASHBOARD FACULTY:',
          facultyData
        )

        console.log(
          'DASHBOARD TREND:',
          trendResponse
        )

        console.log(
          'DASHBOARD SEMESTER:',
          semesterResponse
        )

        console.log(
          'DASHBOARD SUBJECT:',
          subjectResponse
        )


        // ==================================================
        // SAVE DATA
        // ==================================================

        setOverview(
          overviewData.analytics || {}
        )


        setFacultyStats(
          facultyData.performance || []
        )


        setTrendData(
          trendResponse.trend || []
        )


        setSemesterData(
          semesterResponse.performance || []
        )


        setSubjectData(
          subjectResponse.performance || []
        )

      }

      catch (err) {

        console.error(
          'Failed to load dashboard analytics:',
          err
        )

        setError(
          err.message ||
          'Failed to load dashboard data.'
        )

      }

      finally {

        setLoading(false)

      }

    }


    loadAnalytics()

  }, [])


  // ========================================================
  // LOADING
  // ========================================================

  if (loading) {

    return (

      <div className="dashboard-page">

        <div className="dashboard-header">

          <div>

            <span className="section-eyebrow">
              ADMINISTRATION
            </span>

            <h1>
              Performance Dashboard
            </h1>

            <p>
              Loading real-time analytics
              from the database...
            </p>

          </div>

          <div className="dashboard-header-badge">
            Loading...
          </div>

        </div>

      </div>

    )

  }


  // ========================================================
  // ERROR
  // ========================================================

  if (error) {

    return (

      <div className="dashboard-page">

        <div className="dashboard-header">

          <div>

            <span className="section-eyebrow">
              ADMINISTRATION
            </span>

            <h1>
              Performance Dashboard
            </h1>

            <p>
              Unable to load analytics
              from the backend.
            </p>

          </div>

          <div className="dashboard-header-badge">
            API Error
          </div>

        </div>


        <EmptyState
          title="Unable to load dashboard"
          message={error}
        />

      </div>

    )

  }


  // ========================================================
  // OVERVIEW DATA
  // ========================================================

  const totalFeedback = Number(
    overview?.totalFeedback || 0
  )


  const overallAverage = Number(
    overview?.averageRating || 0
  )


  const parameterStats =
    overview?.parameters || {}


  // ========================================================
  // SENTIMENT DATA
  // ========================================================

  const sentimentStats =
    overview?.sentiment || {}


  const strongestParameter =
    getStrongestParameter(
      parameterStats
    )


  const focusParameter =
    getFocusParameter(
      parameterStats
    )


  const sentimentInsight =
    getSentimentInsight(
      sentimentStats
    )


  const sentimentTotal =
    Number(
      sentimentStats?.positive || 0
    ) +
    Number(
      sentimentStats?.negative || 0
    ) +
    Number(
      sentimentStats?.mixed || 0
    ) +
    Number(
      sentimentStats?.neutral || 0
    )


  // ========================================================
  // SENTIMENT PERCENTAGE
  // ========================================================

  const getPercentage = (value) => {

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


  // ========================================================
  // SENTIMENT CHART DATA
  // ========================================================

  const sentimentChartData = [

    {
      name: 'Positive',
      value: Number(
        sentimentStats?.positive || 0
      ),
    },

    {
      name: 'Negative',
      value: Number(
        sentimentStats?.negative || 0
      ),
    },

    {
      name: 'Mixed',
      value: Number(
        sentimentStats?.mixed || 0
      ),
    },

    {
      name: 'Neutral',
      value: Number(
        sentimentStats?.neutral || 0
      ),
    },

  ].filter(
    (item) => item.value > 0
  )


  // ========================================================
  // SENTIMENT COLORS
  // ========================================================

  const sentimentColors = {
    Positive: '#159570',
    Negative: '#C74747',
    Mixed: '#B87A16',
    Neutral: '#65758B',
  }


  // ========================================================
  // EMPTY DATABASE
  // ========================================================

  if (totalFeedback === 0) {

    return (

      <div className="dashboard-page">

        <div className="dashboard-header">

          <div>

            <span className="section-eyebrow">
              ADMINISTRATION
            </span>

            <h1>
              Performance Dashboard
            </h1>

            <p>
              Monitor faculty performance
              and teaching quality using
              anonymous student feedback.
            </p>

          </div>

          <div className="dashboard-header-badge">
            No feedback data
          </div>

        </div>


        <EmptyState
          title="No feedback submitted yet"
          message="Once students submit anonymous feedback, KPIs, tables and charts will appear here automatically."
          actionLabel="Load demo data"
          onAction={onSeedDemo}
        />

      </div>

    )

  }


  // ========================================================
  // NORMALIZE FACULTY DATA
  // ========================================================

  const normalizedFacultyStats =
    facultyStats.map((faculty) => {

      const count = Number(
        faculty.totalFeedback || 0
      )


      const facultyOverallAverage =
        Number(
          faculty.averageRating || 0
        )


      const paramAverages = {

        knowledge: Number(
          faculty.knowledge || 0
        ),

        clarity: Number(
          faculty.clarity || 0
        ),

        engagement: Number(
          faculty.engagement || 0
        ),

        punctuality: Number(
          faculty.punctuality || 0
        ),

        satisfaction: Number(
          faculty.satisfaction || 0
        ),

      }


      return {

        facultyId:
          faculty.facultyId,

        name:
          faculty.facultyName ||
          'Unknown Faculty',

        employeeId:
          faculty.employeeId || '',

        count,

        overallAverage:
          facultyOverallAverage,

        overallPercentage:
          (
            facultyOverallAverage /
            5
          ) * 100,

        paramAverages,

        knowledge:
          paramAverages.knowledge,

        clarity:
          paramAverages.clarity,

        engagement:
          paramAverages.engagement,

        punctuality:
          paramAverages.punctuality,

        satisfaction:
          paramAverages.satisfaction,

        meetsThreshold:
          count >=
          MIN_RESPONSES_FOR_RANKING,

      }

    })


  // ========================================================
  // RANK FACULTY
  // ========================================================

  const rankedFaculty =
    [...normalizedFacultyStats]
      .filter(
        (faculty) =>
          faculty.count > 0
      )
      .sort(
        (a, b) =>
          b.overallAverage -
          a.overallAverage
      )


  const topRated =
    rankedFaculty[0] || null


  const lowestRated =
    rankedFaculty.length
      ? rankedFaculty[
          rankedFaculty.length - 1
        ]
      : null


  // ========================================================
  // RENDER
  // ========================================================

  return (

    <div className="dashboard-page">


      {/* ====================================================
          HEADER
          ==================================================== */}

      <div className="dashboard-header">

        <div>

          <span className="section-eyebrow">
            ADMINISTRATION
          </span>

          <h1>
            Performance Dashboard
          </h1>

          <p>
            Monitor faculty performance
            and teaching quality using
            anonymous student feedback.
          </p>

        </div>


        <div className="dashboard-header-badge">
          Live database data
        </div>

      </div>


      {/* ====================================================
          KPI CARDS
          ==================================================== */}

      <div className="kpi-grid">

        <KPICard
          label="Total Feedback Submitted"
          value={totalFeedback}
          tone="primary"
        />


        <KPICard
          label="Average Rating (All Faculty)"
          value={overallAverage}
          format={(value) =>
            `${formatNumber(value)} / 5`
          }
          tone="default"
        />


        <KPICard
          label="Top-Rated Faculty"
          value={
            topRated
              ? topRated.name
              : '—'
          }
          sublabel={
            topRated
              ? `${formatNumber(
                  topRated.overallAverage
                )} / 5`
              : 'Not enough data'
          }
          tone="success"
        />


        <KPICard
          label="Faculty Requiring Improvement"
          value={
            lowestRated
              ? lowestRated.name
              : '—'
          }
          sublabel={
            lowestRated
              ? `${formatNumber(
                  lowestRated.overallAverage
                )} / 5`
              : 'Not enough data'
          }
          tone="warning"
        />

      </div>


      {/* ====================================================
          RANKING NOTE
          ==================================================== */}

      <p className="threshold-note">

        Rankings use a minimum of{' '}

        {MIN_RESPONSES_FOR_RANKING}

        {' '}responses per faculty member
        where available, so a single
        review cannot skew results.

      </p>


      {/* ====================================================
          SENTIMENT + ANALYTICS INSIGHTS
          ==================================================== */}

      <div className="sentiment-section">


        {/* ==================================================
            SENTIMENT ANALYSIS
            ================================================== */}

        <Card
          title="Sentiment Analysis"
          subtitle="Distribution of analyzed feedback comments"
        >

          <div className="sentiment-layout">


            {/* DONUT CHART */}

            <div className="sentiment-chart">

              <ResponsiveContainer
                width="100%"
                height="100%"
              >

                <PieChart>

                  <Pie
                    data={
                      sentimentChartData
                    }
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={82}
                    paddingAngle={2}
                    strokeWidth={2}
                  >

                    {sentimentChartData.map(
                      (entry) => (

                        <Cell
                          key={
                            `sentiment-${entry.name}`
                          }
                          fill={
                            sentimentColors[
                              entry.name
                            ]
                          }
                        />

                      )
                    )}

                  </Pie>


                  <Tooltip
                    formatter={(
                      value,
                      name
                    ) => [
                      `${value} responses`,
                      name,
                    ]}
                  />

                </PieChart>

              </ResponsiveContainer>


              {/* DONUT CENTER */}

              <div className="sentiment-chart-center">

                <strong>
                  {sentimentTotal}
                </strong>

                <span>
                  Total
                </span>

              </div>

            </div>


            {/* SENTIMENT DETAILS */}

            <div className="sentiment-details">


              {/* POSITIVE */}

              <div className="sentiment-detail-row">

                <div className="sentiment-detail-label">

                  <span className="sentiment-dot sentiment-dot-positive" />

                  <span>
                    Positive
                  </span>

                </div>


                <div className="sentiment-detail-value">

                  <strong>
                    {sentimentStats?.positive || 0}
                  </strong>

                  <span>
                    {getPercentage(
                      sentimentStats?.positive
                    )}%
                  </span>

                </div>

              </div>


              {/* NEGATIVE */}

              <div className="sentiment-detail-row">

                <div className="sentiment-detail-label">

                  <span className="sentiment-dot sentiment-dot-negative" />

                  <span>
                    Negative
                  </span>

                </div>


                <div className="sentiment-detail-value">

                  <strong>
                    {sentimentStats?.negative || 0}
                  </strong>

                  <span>
                    {getPercentage(
                      sentimentStats?.negative
                    )}%
                  </span>

                </div>

              </div>


              {/* MIXED */}

              <div className="sentiment-detail-row">

                <div className="sentiment-detail-label">

                  <span className="sentiment-dot sentiment-dot-mixed" />

                  <span>
                    Mixed
                  </span>

                </div>


                <div className="sentiment-detail-value">

                  <strong>
                    {sentimentStats?.mixed || 0}
                  </strong>

                  <span>
                    {getPercentage(
                      sentimentStats?.mixed
                    )}%
                  </span>

                </div>

              </div>


              {/* NEUTRAL */}

              <div className="sentiment-detail-row">

                <div className="sentiment-detail-label">

                  <span className="sentiment-dot sentiment-dot-neutral" />

                  <span>
                    Neutral
                  </span>

                </div>


                <div className="sentiment-detail-value">

                  <strong>
                    {sentimentStats?.neutral || 0}
                  </strong>

                  <span>
                    {getPercentage(
                      sentimentStats?.neutral
                    )}%
                  </span>

                </div>

              </div>


            </div>

          </div>


          {/* SENTIMENT DISTRIBUTION BAR */}

          <div className="sentiment-distribution">

            <div className="sentiment-bar">

              <div
                className="sentiment-bar-positive"
                style={{
                  width: `${getPercentage(
                    sentimentStats?.positive
                  )}%`,
                }}
              />

              <div
                className="sentiment-bar-negative"
                style={{
                  width: `${getPercentage(
                    sentimentStats?.negative
                  )}%`,
                }}
              />

              <div
                className="sentiment-bar-mixed"
                style={{
                  width: `${getPercentage(
                    sentimentStats?.mixed
                  )}%`,
                }}
              />

              <div
                className="sentiment-bar-neutral"
                style={{
                  width: `${getPercentage(
                    sentimentStats?.neutral
                  )}%`,
                }}
              />

            </div>

          </div>

        </Card>


        {/* ==================================================
            ANALYTICS INSIGHTS
            ================================================== */}

        <Card
          title="Analytics Insights"
          subtitle="Automatically generated from current analytics"
        >

          <div className="insights-list">


            {/* OVERALL PERFORMANCE */}

            <div className="insight-item">

              <div className="insight-icon">
                ↗
              </div>

              <div className="insight-content">

                <h4 className="insight-title">
                  Overall performance
                </h4>

                <p className="insight-text">

                  Current average rating is{' '}

                  <strong>
                    {formatNumber(
                      overallAverage
                    )} / 5
                  </strong>{' '}

                  from {totalFeedback}
                  {' '}anonymous responses.

                </p>

              </div>

            </div>


            {/* STRONGEST AREA */}

            {strongestParameter && (

              <div className="insight-item">

                <div className="insight-icon">
                  ★
                </div>

                <div className="insight-content">

                  <h4 className="insight-title">
                    Strongest evaluation area
                  </h4>

                  <p className="insight-text">

                    <strong>
                      {strongestParameter.label}
                    </strong>{' '}

                    has the highest average
                    score at{' '}

                    <strong>
                      {formatNumber(
                        strongestParameter.value
                      )} / 5
                    </strong>.

                  </p>

                </div>

              </div>

            )}


            {/* AREA TO MONITOR */}

            {focusParameter && (

              <div className="insight-item">

                <div className="insight-icon">
                  !
                </div>

                <div className="insight-content">

                  <h4 className="insight-title">
                    Area to monitor
                  </h4>

                  <p className="insight-text">

                    <strong>
                      {focusParameter.label}
                    </strong>{' '}

                    has the lowest average
                    among the current
                    evaluation parameters
                    at{' '}

                    <strong>
                      {formatNumber(
                        focusParameter.value
                      )} / 5
                    </strong>.

                  </p>

                </div>

              </div>

            )}


            {/* SENTIMENT INSIGHT */}

            <div className="insight-item">

              <div className="insight-icon">
                ◉
              </div>

              <div className="insight-content">

                <h4 className="insight-title">
                  {sentimentInsight.title}
                </h4>

                <p className="insight-text">
                  {sentimentInsight.text}
                </p>

              </div>

            </div>


            {/* FEEDBACK COVERAGE */}

            <div className="insight-item">

              <div className="insight-icon">
                #
              </div>

              <div className="insight-content">

                <h4 className="insight-title">
                  Feedback coverage
                </h4>

                <p className="insight-text">

                  The dashboard is currently
                  analyzing{' '}

                  <strong>
                    {totalFeedback}
                  </strong>{' '}

                  anonymous feedback
                  responses. More responses
                  can provide a broader view
                  of teaching performance.

                </p>

              </div>

            </div>


          </div>

        </Card>

      </div>


      {/* ====================================================
          MAIN DASHBOARD GRID
          ==================================================== */}

      <div className="dashboard-grid">


        {/* ==================================================
            FACULTY PERFORMANCE
            ================================================== */}

        <Card
          title="Faculty Performance"
          subtitle="Ranked by overall average rating"
        >

          <FacultyTable
            stats={
              normalizedFacultyStats
            }
          />

        </Card>


        {/* ==================================================
            PARAMETER PERFORMANCE
            ================================================== */}

        <Card
          title="Parameter Performance"
          subtitle="Average score per evaluation criterion"
        >

          <ParameterTable
            overallParamStats={
              parameterStats
            }
            feedbackCount={
              totalFeedback
            }
          />

        </Card>


        {/* ==================================================
            FACULTY COMPARISON
            ================================================== */}

        <Card
          title="Faculty Comparison"
          subtitle="Overall average rating by faculty member"
        >

          <FacultyComparisonChart
            stats={
              normalizedFacultyStats
            }
            isDark={isDark}
          />

        </Card>


        {/* ==================================================
            PARAMETER COMPARISON
            ================================================== */}

        <Card
          title="Parameter Comparison"
          subtitle="Institution-wide average per parameter"
        >

          <ParameterComparisonChart
            overallParamStats={
              parameterStats
            }
            isDark={isDark}
          />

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
            SEMESTER PERFORMANCE
            ================================================== */}

        <Card
          title="Semester Performance"
          subtitle="Average rating by semester"
        >

          <SemesterPerformanceChart
            semesterData={
              semesterData
            }
            isDark={isDark}
          />

        </Card>


        {/* ==================================================
            SUBJECT PERFORMANCE
            ================================================== */}

        <Card
          title="Subject Performance"
          subtitle="Average rating by subject"
        >

          <SubjectPerformanceChart
            subjectData={
              subjectData
            }
            isDark={isDark}
          />

        </Card>


      </div>


    </div>

  )

}