import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'

import {
  PARAMS,
  PARAM_LABELS,
} from '../../utils/analytics.js'

// ==========================================================
// COLOR PALETTE
// ==========================================================

function palette(isDark) {
  return {
    axis: isDark ? '#93A0B2' : '#5B6472',
    grid: isDark ? '#2A3644' : '#D8DEE7',

    primary: isDark
      ? '#6C8FC7'
      : '#2B4570',

    success: isDark
      ? '#3FA980'
      : '#1F7A5C',

    warning: isDark
      ? '#D8A73D'
      : '#B8860B',

    secondary: isDark
      ? '#8B7CC7'
      : '#6652A3',

    tooltipBg: isDark
      ? '#17202C'
      : '#FFFFFF',

    tooltipText: isDark
      ? '#EDEFF3'
      : '#10182B',
  }
}


// ==========================================================
// FACULTY COMPARISON CHART
// ==========================================================

export function FacultyComparisonChart({
  stats = [],
  isDark = false,
}) {
  const c = palette(isDark)

  const data = Array.isArray(stats)
    ? stats
        .map((faculty) => {
          const responseCount = Number(
            faculty.totalFeedback ??
              faculty.count ??
              faculty.responses ??
              0
          )

          const average = Number(
            faculty.averageRating ??
              faculty.overallAverage ??
              faculty.rating ??
              0
          )

          const facultyName =
            faculty.facultyName ||
            faculty.name ||
            'Faculty'

          return {
            name: facultyName.replace(
              /^(Dr\.|Prof\.)\s*/,
              ''
            ),

            rating: average,

            responses: responseCount,
          }
        })
        .filter(
          (faculty) =>
            faculty.responses > 0 &&
            faculty.rating > 0
        )
    : []

  if (!data.length) {
    return (
      <p className="table-empty-note">
        No faculty data to chart yet.
      </p>
    )
  }

  return (
    <ResponsiveContainer
      width="100%"
      height={280}
    >
      <BarChart
        data={data}
        margin={{
          top: 8,
          right: 16,
          left: 0,
          bottom: 32,
        }}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke={c.grid}
          vertical={false}
        />

        <XAxis
          dataKey="name"
          tick={{
            fontSize: 11,
            fill: c.axis,
          }}
          angle={-25}
          textAnchor="end"
          interval={0}
        />

        <YAxis
          domain={[0, 5]}
          tick={{
            fontSize: 12,
            fill: c.axis,
          }}
        />

        <Tooltip
          formatter={(value, name) => {
            if (name === 'Average Rating') {
              return [
                `${Number(value).toFixed(2)} / 5`,
                name,
              ]
            }

            return [value, name]
          }}
          labelFormatter={(label) =>
            `Faculty: ${label}`
          }
          contentStyle={{
            background: c.tooltipBg,
            border: `1px solid ${c.grid}`,
            color: c.tooltipText,
          }}
        />

        <Bar
          dataKey="rating"
          name="Average Rating"
          fill={c.primary}
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  )
}


// ==========================================================
// PARAMETER COMPARISON CHART
// ==========================================================

export function ParameterComparisonChart({
  overallParamStats = {},
  isDark = false,
}) {
  const c = palette(isDark)

  const data = PARAMS.map((parameter) => {
    const value = Number(
      overallParamStats?.[parameter] ?? 0
    )

    return {
      name:
        PARAM_LABELS[parameter] ||
        parameter,

      rating: value,
    }
  })

  return (
    <ResponsiveContainer
      width="100%"
      height={280}
    >
      <BarChart
        data={data}
        layout="vertical"
        margin={{
          top: 8,
          right: 24,
          left: 24,
          bottom: 8,
        }}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke={c.grid}
          horizontal={false}
        />

        <XAxis
          type="number"
          domain={[0, 5]}
          tick={{
            fontSize: 12,
            fill: c.axis,
          }}
        />

        <YAxis
          type="category"
          dataKey="name"
          width={140}
          tick={{
            fontSize: 12,
            fill: c.axis,
          }}
        />

        <Tooltip
          formatter={(value) => [
            `${Number(value).toFixed(2)} / 5`,
            'Average Rating',
          ]}
          contentStyle={{
            background: c.tooltipBg,
            border: `1px solid ${c.grid}`,
            color: c.tooltipText,
          }}
        />

        <Bar
          dataKey="rating"
          name="Average Rating"
          fill={c.success}
          radius={[0, 4, 4, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  )
}


// ==========================================================
// FEEDBACK TREND CHART
// ==========================================================

export function TrendChart({
  trendData = [],
  isDark = false,
}) {
  const c = palette(isDark)

  if (
    !Array.isArray(trendData) ||
    trendData.length < 2
  ) {
    return (
      <p className="table-empty-note">
        Trend appears once feedback spans
        multiple days.
      </p>
    )
  }

  return (
    <ResponsiveContainer
      width="100%"
      height={240}
    >
      <BarChart
        data={trendData}
        margin={{
          top: 8,
          right: 16,
          left: 0,
          bottom: 8,
        }}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke={c.grid}
          vertical={false}
        />

        <XAxis
          dataKey="date"
          tick={{
            fontSize: 11,
            fill: c.axis,
          }}
        />

        <YAxis
          domain={[0, 5]}
          tick={{
            fontSize: 12,
            fill: c.axis,
          }}
        />

        <Tooltip
          formatter={(value) => [
            `${Number(value).toFixed(2)} / 5`,
            'Average Rating',
          ]}
          contentStyle={{
            background: c.tooltipBg,
            border: `1px solid ${c.grid}`,
            color: c.tooltipText,
          }}
        />

        <Legend />

        <Bar
          dataKey="averageRating"
          name="Avg. Rating"
          fill={c.warning}
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  )
}


// ==========================================================
// SEMESTER PERFORMANCE CHART
// ==========================================================

export function SemesterPerformanceChart({
  semesterData = [],
  isDark = false,
}) {
  const c = palette(isDark)

  const data = Array.isArray(semesterData)
    ? semesterData
        .map((item) => ({
          semester: `Sem ${item.semester}`,
          rating: Number(
            item.averageRating || 0
          ),
          responses: Number(
            item.totalFeedback || 0
          ),
        }))
        .filter(
          (item) =>
            item.rating > 0
        )
    : []

  if (!data.length) {
    return (
      <p className="table-empty-note">
        No semester data available yet.
      </p>
    )
  }

  return (
    <ResponsiveContainer
      width="100%"
      height={280}
    >
      <BarChart
        data={data}
        margin={{
          top: 8,
          right: 16,
          left: 0,
          bottom: 8,
        }}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke={c.grid}
          vertical={false}
        />

        <XAxis
          dataKey="semester"
          tick={{
            fontSize: 12,
            fill: c.axis,
          }}
        />

        <YAxis
          domain={[0, 5]}
          tick={{
            fontSize: 12,
            fill: c.axis,
          }}
        />

        <Tooltip
          formatter={(value, name) => {
            if (name === 'Average Rating') {
              return [
                `${Number(value).toFixed(2)} / 5`,
                name,
              ]
            }

            return [value, name]
          }}
          labelFormatter={(label) =>
            `Semester: ${label.replace(
              'Sem ',
              ''
            )}`
          }
          contentStyle={{
            background: c.tooltipBg,
            border: `1px solid ${c.grid}`,
            color: c.tooltipText,
          }}
        />

        <Legend />

        <Bar
          dataKey="rating"
          name="Average Rating"
          fill={c.secondary}
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  )
}


// ==========================================================
// SUBJECT PERFORMANCE CHART
// ==========================================================

export function SubjectPerformanceChart({
  subjectData = [],
  isDark = false,
}) {
  const c = palette(isDark)

  const data = Array.isArray(subjectData)
    ? subjectData
        .map((item) => ({
          subject:
            item.subjectCode ||
            item.subjectName ||
            'Subject',

          name:
            item.subjectName ||
            item.subjectCode ||
            'Subject',

          rating: Number(
            item.averageRating || 0
          ),

          responses: Number(
            item.totalFeedback || 0
          ),
        }))
        .filter(
          (item) =>
            item.rating > 0
        )
    : []

  if (!data.length) {
    return (
      <p className="table-empty-note">
        No subject data available yet.
      </p>
    )
  }

  return (
    <ResponsiveContainer
      width="100%"
      height={320}
    >
      <BarChart
        data={data}
        layout="vertical"
        margin={{
          top: 8,
          right: 24,
          left: 16,
          bottom: 8,
        }}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke={c.grid}
          horizontal={false}
        />

        <XAxis
          type="number"
          domain={[0, 5]}
          tick={{
            fontSize: 12,
            fill: c.axis,
          }}
        />

        <YAxis
          type="category"
          dataKey="subject"
          width={80}
          tick={{
            fontSize: 12,
            fill: c.axis,
          }}
        />

        <Tooltip
          formatter={(value) => [
            `${Number(value).toFixed(2)} / 5`,
            'Average Rating',
          ]}
          labelFormatter={(label) => {
            const item = data.find(
              (entry) =>
                entry.subject === label
            )

            return item
              ? `${item.subject} — ${item.name}`
              : label
          }}
          contentStyle={{
            background: c.tooltipBg,
            border: `1px solid ${c.grid}`,
            color: c.tooltipText,
          }}
        />

        <Bar
          dataKey="rating"
          name="Average Rating"
          fill={c.primary}
          radius={[0, 4, 4, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  )
}