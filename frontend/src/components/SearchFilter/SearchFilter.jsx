import { useEffect, useMemo, useState } from 'react'

import { apiRequest } from '../../api/api.js'

import {
  formatNumber,
} from '../../utils/analytics.js'

import Card from '../common/Card.jsx'
import EmptyState from '../common/EmptyState.jsx'
import Avatar from '../common/Avatar.jsx'

import FacultyComparison from './FacultyComparison.jsx'

import './SearchFilter.css'


// ============================================================
// HELPER: EXTRACT ARRAY FROM DIFFERENT API RESPONSE SHAPES
// ============================================================

function extractArray(data, keys = []) {
  if (Array.isArray(data)) {
    return data
  }

  for (const key of keys) {
    if (Array.isArray(data?.[key])) {
      return data[key]
    }
  }

  return []
}


// ============================================================
// SEARCH & FILTER
// ============================================================

export default function SearchFilter() {

  // ==========================================================
  // FILTER STATE
  // ==========================================================

  const [searchText, setSearchText] =
    useState('')

  const [department, setDepartment] =
    useState('')

  const [facultyId, setFacultyId] =
    useState('')

  const [subjectId, setSubjectId] =
    useState('')

  const [minRating, setMinRating] =
    useState(0)

  const [maxRating, setMaxRating] =
    useState(5)


  // ==========================================================
  // BACKEND DATA
  // ==========================================================

  const [facultyList, setFacultyList] =
    useState([])

  const [departments, setDepartments] =
    useState([])

  const [subjects, setSubjects] =
    useState([])

  const [assignments, setAssignments] =
    useState([])

  const [facultyPerformance, setFacultyPerformance] =
    useState([])


  // ==========================================================
  // LOADING / ERROR
  // ==========================================================

  const [loading, setLoading] =
    useState(true)

  const [error, setError] =
    useState('')


  // ==========================================================
  // LOAD BACKEND DATA
  // ==========================================================

  useEffect(() => {

    async function loadData() {

      try {

        setLoading(true)
        setError('')

        const [
          facultyData,
          departmentData,
          assignmentData,
          performanceData,
        ] = await Promise.all([

          apiRequest('/faculty'),

          apiRequest('/departments'),

          apiRequest('/teaching-assignments'),

          apiRequest('/analytics/faculty'),

        ])


        console.log(
          'SEARCH FACULTY:',
          JSON.stringify(
            facultyData,
            null,
            2
          )
        )

        console.log(
          'SEARCH DEPARTMENTS:',
          JSON.stringify(
            departmentData,
            null,
            2
          )
        )

        console.log(
          'SEARCH ASSIGNMENTS:',
          JSON.stringify(
            assignmentData,
            null,
            2
          )
        )

        console.log(
          'SEARCH PERFORMANCE:',
          JSON.stringify(
            performanceData,
            null,
            2
          )
        )


        // ----------------------------------------------------
        // FACULTY
        // ----------------------------------------------------

        setFacultyList(
          extractArray(
            facultyData,
            [
              'faculty',
              'results',
              'data',
            ]
          )
        )


        // ----------------------------------------------------
        // DEPARTMENTS
        // ----------------------------------------------------

        setDepartments(
          extractArray(
            departmentData,
            [
              'departments',
              'results',
              'data',
            ]
          )
        )


        // ----------------------------------------------------
        // TEACHING ASSIGNMENTS
        // ----------------------------------------------------

        setAssignments(
          extractArray(
            assignmentData,
            [
              'assignments',
              'results',
              'data',
            ]
          )
        )


        // ----------------------------------------------------
        // FACULTY PERFORMANCE
        // ----------------------------------------------------

        setFacultyPerformance(
          extractArray(
            performanceData,
            [
              'performance',
              'results',
              'data',
            ]
          )
        )

      } catch (err) {

        console.error(
          'Failed to load Search & Compare data:',
          err
        )

        setError(
          err.message ||
          'Failed to load faculty data.'
        )

      } finally {

        setLoading(false)

      }
    }


    loadData()

  }, [])


  // ==========================================================
  // CREATE FACULTY PERFORMANCE MAP
  // ==========================================================

  const performanceByFacultyId =
    useMemo(() => {

      const map = {}

      facultyPerformance.forEach(
        (faculty) => {

          if (!faculty.facultyId) {
            return
          }

          map[faculty.facultyId] =
            faculty

        }
      )

      return map

    }, [facultyPerformance])


  // ==========================================================
  // NORMALIZE FACULTY DATA
  // ==========================================================

  const normalizedFaculty =
    useMemo(() => {

      return facultyList.map(
        (faculty) => {

          const performance =
            performanceByFacultyId[
              faculty._id
            ] || {}

          const facultyAssignments =
            assignments.filter(
              (assignment) => {

                const assignmentFaculty =
                  assignment.faculty

                const assignmentFacultyId =
                  assignmentFaculty?._id ||
                  assignmentFaculty

                return (
                  String(
                    assignmentFacultyId
                  ) ===
                  String(faculty._id)
                )

              }
            )


          const facultySubjects =
            facultyAssignments
              .map(
                (assignment) => {

                  const subject =
                    assignment.subject

                  if (!subject) {
                    return null
                  }

                  return {
                    id:
                      subject._id ||
                      subject,

                    name:
                      subject.name ||
                      subject.code ||
                      'Subject',
                  }

                }
              )
              .filter(Boolean)


          const uniqueSubjects = []

          facultySubjects.forEach(
            (subject) => {

              const exists =
                uniqueSubjects.some(
                  (item) =>
                    String(item.id) ===
                    String(subject.id)
                )

              if (!exists) {
                uniqueSubjects.push(
                  subject
                )
              }

            }
          )


          const totalFeedback =
            Number(
              performance.totalFeedback ||
              0
            )

          const averageRating =
            Number(
              performance.averageRating ||
              0
            )


          return {

            facultyId:
              faculty._id,

            name:
              faculty.name ||
              'Faculty',

            employeeId:
              faculty.employeeId ||
              '',

            department:
              faculty.department?.name ||
              faculty.department?.code ||
              faculty.department ||
              '—',

            departmentId:
              faculty.department?._id ||
              faculty.department ||
              '',

            designation:
              faculty.designation ||
              'Faculty',

            subjects:
              uniqueSubjects,

            count:
              totalFeedback,

            totalFeedback,

            overallAverage:
              averageRating,

            averageRating,

            overallPercentage:
              (averageRating / 5) *
              100,

            knowledge:
              Number(
                performance.knowledge ||
                0
              ),

            clarity:
              Number(
                performance.clarity ||
                0
              ),

            engagement:
              Number(
                performance.engagement ||
                0
              ),

            punctuality:
              Number(
                performance.punctuality ||
                0
              ),

            satisfaction:
              Number(
                performance.satisfaction ||
                0
              ),

          }

        }
      )

    }, [
      facultyList,
      assignments,
      performanceByFacultyId,
    ])


  // ==========================================================
  // AVAILABLE SUBJECTS
  // ==========================================================

  const availableSubjects =
    useMemo(() => {

      if (facultyId) {

        const selectedFaculty =
          normalizedFaculty.find(
            (faculty) =>
              String(
                faculty.facultyId
              ) ===
              String(facultyId)
          )

        return selectedFaculty?.subjects ||
          []

      }


      const allSubjects = []

      assignments.forEach(
        (assignment) => {

          const subject =
            assignment.subject

          if (!subject) {
            return
          }

          const id =
            subject._id ||
            subject

          const name =
            subject.name ||
            subject.code ||
            'Subject'

          const exists =
            allSubjects.some(
              (item) =>
                String(item.id) ===
                String(id)
            )

          if (!exists) {

            allSubjects.push({
              id,
              name,
            })

          }

        }
      )

      return allSubjects

    }, [
      facultyId,
      normalizedFaculty,
      assignments,
    ])


  // ==========================================================
  // FILTER FACULTY
  // ==========================================================

  const filteredFaculty =
    useMemo(() => {

      return normalizedFaculty.filter(
        (faculty) => {

          // -----------------------------------------------
          // SEARCH
          // -----------------------------------------------

          if (searchText.trim()) {

            const query =
              searchText
                .trim()
                .toLowerCase()

            const matchesName =
              faculty.name
                .toLowerCase()
                .includes(query)

            const matchesSubject =
              faculty.subjects.some(
                (subject) =>
                  subject.name
                    .toLowerCase()
                    .includes(query)
              )

            if (
              !matchesName &&
              !matchesSubject
            ) {
              return false
            }

          }


          // -----------------------------------------------
          // DEPARTMENT
          // -----------------------------------------------

          if (department) {

            const matchesDepartment =
              String(
                faculty.departmentId
              ) ===
              String(department)

            const matchesName =
              faculty.department ===
              department

            const matchesCode =
              faculty.department ===
              department

            if (
              !matchesDepartment &&
              !matchesName &&
              !matchesCode
            ) {
              return false
            }

          }


          // -----------------------------------------------
          // FACULTY
          // -----------------------------------------------

          if (
            facultyId &&
            String(
              faculty.facultyId
            ) !==
            String(facultyId)
          ) {
            return false
          }


          // -----------------------------------------------
          // SUBJECT
          // -----------------------------------------------

          if (subjectId) {

            const teachesSubject =
              faculty.subjects.some(
                (subject) =>
                  String(
                    subject.id
                  ) ===
                  String(subjectId)
              )

            if (!teachesSubject) {
              return false
            }

          }


          // -----------------------------------------------
          // RATING RANGE
          // -----------------------------------------------

          if (
            faculty.count > 0 &&
            (
              faculty.overallAverage <
                minRating ||
              faculty.overallAverage >
                maxRating
            )
          ) {
            return false
          }


          if (
            faculty.count === 0 &&
            minRating > 0
          ) {
            return false
          }


          return true

        }
      )

    }, [
      normalizedFaculty,
      searchText,
      department,
      facultyId,
      subjectId,
      minRating,
      maxRating,
    ])


  // ==========================================================
  // FACULTY MAP FOR COMPARISON COMPONENT
  // ==========================================================

  const facultyStatsById =
    useMemo(() => {

      const map = {}

      normalizedFaculty.forEach(
        (faculty) => {

          map[
            faculty.facultyId
          ] = faculty

        }
      )

      return map

    }, [normalizedFaculty])


  // ==========================================================
  // CLEAR FILTERS
  // ==========================================================

  function clearFilters() {

    setSearchText('')
    setDepartment('')
    setFacultyId('')
    setSubjectId('')
    setMinRating(0)
    setMaxRating(5)

  }


  // ==========================================================
  // LOADING
  // ==========================================================

  if (loading) {

    return (
      <div className="search-page">

        <EmptyState
          title="Loading faculty data..."
          message="Fetching faculty, subjects and performance data from MongoDB."
        />

      </div>
    )

  }


  // ==========================================================
  // ERROR
  // ==========================================================

  if (error) {

    return (
      <div className="search-page">

        <EmptyState
          title="Unable to load faculty data"
          message={error}
        />

      </div>
    )

  }


  // ==========================================================
  // MAIN UI
  // ==========================================================

  return (

    <div className="search-page">


      {/* ====================================================
          SEARCH & FILTER
          ==================================================== */}

      <Card
        title="Search &amp; Filter Faculty"
      >

        <div className="filter-grid">


          {/* SEARCH */}

          <div className="form-field">

            <label htmlFor="search">
              Search by name or subject
            </label>

            <input
              id="search"
              type="text"
              placeholder="e.g. Sharma, Cloud Computing"
              value={searchText}
              onChange={(e) =>
                setSearchText(
                  e.target.value
                )
              }
            />

          </div>


          {/* DEPARTMENT */}

          <div className="form-field">

            <label htmlFor="filter-department">
              Department
            </label>

            <select
              id="filter-department"
              value={department}
              onChange={(e) => {

                setDepartment(
                  e.target.value
                )

                setFacultyId('')
                setSubjectId('')

              }}
            >

              <option value="">
                All departments
              </option>

              {departments.map(
                (dept) => (

                  <option
                    key={
                      dept._id ||
                      dept.id ||
                      dept.code
                    }
                    value={
                      dept._id ||
                      dept.id ||
                      dept.code
                    }
                  >
                    {dept.name ||
                      dept.code}
                  </option>

                )
              )}

            </select>

          </div>


          {/* FACULTY */}

          <div className="form-field">

            <label htmlFor="filter-faculty">
              Faculty
            </label>

            <select
              id="filter-faculty"
              value={facultyId}
              onChange={(e) => {

                setFacultyId(
                  e.target.value
                )

                setSubjectId('')

              }}
            >

              <option value="">
                All faculty
              </option>

              {normalizedFaculty.map(
                (faculty) => (

                  <option
                    key={
                      faculty.facultyId
                    }
                    value={
                      faculty.facultyId
                    }
                  >
                    {faculty.name}
                  </option>

                )
              )}

            </select>

          </div>


          {/* SUBJECT */}

          <div className="form-field">

            <label htmlFor="filter-subject">
              Subject
            </label>

            <select
              id="filter-subject"
              value={subjectId}
              onChange={(e) =>
                setSubjectId(
                  e.target.value
                )
              }
            >

              <option value="">
                All subjects
              </option>

              {availableSubjects.map(
                (subject) => (

                  <option
                    key={
                      subject.id
                    }
                    value={
                      subject.id
                    }
                  >
                    {subject.name}
                  </option>

                )
              )}

            </select>

          </div>


          {/* RATING RANGE */}

          <div className="form-field rating-range-field">

            <label>
              Rating range (
              {formatNumber(
                minRating,
                1
              )}
              {' – '}
              {formatNumber(
                maxRating,
                1
              )}
              )
            </label>

            <div className="range-inputs">

              <input
                type="range"
                min="0"
                max="5"
                step="0.5"
                value={minRating}
                onChange={(e) =>
                  setMinRating(
                    Math.min(
                      Number(
                        e.target.value
                      ),
                      maxRating
                    )
                  )
                }
              />

              <input
                type="range"
                min="0"
                max="5"
                step="0.5"
                value={maxRating}
                onChange={(e) =>
                  setMaxRating(
                    Math.max(
                      Number(
                        e.target.value
                      ),
                      minRating
                    )
                  )
                }
              />

            </div>

          </div>


          {/* CLEAR */}

          <div className="form-field filter-clear-field">

            <button
              type="button"
              className="btn btn-ghost"
              onClick={
                clearFilters
              }
            >
              Clear filters
            </button>

          </div>


        </div>

      </Card>


      {/* ====================================================
          RESULTS
          ==================================================== */}

      <Card
        title={`Results (${filteredFaculty.length})`}
      >

        {filteredFaculty.length ? (

          <div className="table-scroll">

            <table className="data-table">

              <thead>

                <tr>

                  <th>
                    Faculty
                  </th>

                  <th>
                    Department
                  </th>

                  <th>
                    Responses
                  </th>

                  <th>
                    Avg. Rating
                  </th>

                  <th>
                    Percentage
                  </th>

                </tr>

              </thead>


              <tbody>

                {filteredFaculty.map(
                  (faculty) => (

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
                              faculty.name
                            }
                          />

                          {faculty.name}

                        </span>

                      </td>


                      <td>
                        {faculty.department}
                      </td>


                      <td>
                        {faculty.count}
                      </td>


                      <td>
                        {faculty.count
                          ? `${formatNumber(
                              faculty.overallAverage
                            )} / 5`
                          : 'No data'}
                      </td>


                      <td>
                        {faculty.count
                          ? `${formatNumber(
                              faculty.overallPercentage,
                              1
                            )}%`
                          : '—'}
                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>

        ) : (

          <EmptyState
            title="No faculty match these filters"
            message="Try widening the rating range or clearing a filter."
          />

        )}

      </Card>


      {/* ====================================================
          FACULTY COMPARISON
          ==================================================== */}

      <FacultyComparison
        facultyStatsById={
          facultyStatsById
        }
      />

    </div>

  )
}