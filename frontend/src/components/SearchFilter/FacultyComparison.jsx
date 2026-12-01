import { useState } from 'react'

import {
  PARAMS,
  PARAM_LABELS,
  formatNumber,
} from '../../utils/analytics.js'

import Card from '../common/Card.jsx'


export default function FacultyComparison({
  facultyStatsById = {},
}) {

  const [facultyAId, setFacultyAId] =
    useState('')

  const [facultyBId, setFacultyBId] =
    useState('')


  // ==========================================================
  // GET REAL BACKEND FACULTY
  // ==========================================================

  const facultyList =
    Object.values(facultyStatsById)


  const statsA =
    facultyAId
      ? facultyStatsById[facultyAId]
      : null


  const statsB =
    facultyBId
      ? facultyStatsById[facultyBId]
      : null


  return (

    <Card
      title="Faculty Comparison"
      subtitle="Compare two faculty members side by side"
    >

      {/* ====================================================
          FACULTY SELECTORS
          ==================================================== */}

      <div className="compare-selectors">

        <select
          value={facultyAId}
          onChange={(e) =>
            setFacultyAId(
              e.target.value
            )
          }
        >

          <option value="">
            Select first faculty member
          </option>

          {facultyList.map(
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


        <span className="compare-vs">
          vs
        </span>


        <select
          value={facultyBId}
          onChange={(e) =>
            setFacultyBId(
              e.target.value
            )
          }
        >

          <option value="">
            Select second faculty member
          </option>

          {facultyList.map(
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


      {/* ====================================================
          COMPARISON TABLE
          ==================================================== */}

      {statsA && statsB ? (

        <div className="table-scroll">

          <table className="data-table compare-table">

            <thead>

              <tr>

                <th>
                  Parameter
                </th>

                <th>
                  {statsA.name}
                </th>

                <th>
                  {statsB.name}
                </th>

              </tr>

            </thead>


            <tbody>

              {/* --------------------------------------------
                  PARAMETERS
                  -------------------------------------------- */}

              {PARAMS.map(
                (parameter) => (

                  <tr
                    key={parameter}
                  >

                    <td>
                      {
                        PARAM_LABELS[
                          parameter
                        ]
                      }
                    </td>

                    <td>

                      {statsA.count
                        ? formatNumber(
                            statsA
                              .paramAverages?.[
                              parameter
                            ] ??
                            statsA[
                              parameter
                            ]
                          )
                        : '—'}

                    </td>

                    <td>

                      {statsB.count
                        ? formatNumber(
                            statsB
                              .paramAverages?.[
                              parameter
                            ] ??
                            statsB[
                              parameter
                            ]
                          )
                        : '—'}

                    </td>

                  </tr>

                )
              )}


              {/* --------------------------------------------
                  OVERALL AVERAGE
                  -------------------------------------------- */}

              <tr className="compare-overall-row">

                <td>
                  Overall Average
                </td>

                <td>

                  {statsA.count
                    ? `${formatNumber(
                        statsA.overallAverage ??
                        statsA.averageRating
                      )} / 5`
                    : 'No data'}

                </td>

                <td>

                  {statsB.count
                    ? `${formatNumber(
                        statsB.overallAverage ??
                        statsB.averageRating
                      )} / 5`
                    : 'No data'}

                </td>

              </tr>


              {/* --------------------------------------------
                  RESPONSES
                  -------------------------------------------- */}

              <tr>

                <td>
                  Responses
                </td>

                <td>
                  {statsA.count ??
                    statsA.totalFeedback ??
                    0}
                </td>

                <td>
                  {statsB.count ??
                    statsB.totalFeedback ??
                    0}
                </td>

              </tr>

            </tbody>

          </table>

        </div>

      ) : (

        <p className="table-empty-note">
          Select two faculty members to
          compare their ratings.
        </p>

      )}

    </Card>

  )
}