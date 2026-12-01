import { PARAMS, PARAM_LABELS, formatNumber } from '../../utils/analytics.js'

export default function ParameterTable({ overallParamStats, feedbackCount }) {
  if (!feedbackCount) {
    return <p className="table-empty-note">No feedback recorded yet.</p>
  }

  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead>
          <tr>
            <th>Evaluation Parameter</th>
            <th>Average Rating</th>
            <th>Out of 5</th>
          </tr>
        </thead>
        <tbody>
          {PARAMS.map((p) => (
            <tr key={p}>
              <td>{PARAM_LABELS[p]}</td>
              <td>{formatNumber(overallParamStats[p])}</td>
              <td>
                <div className="mini-bar-track">
                  <div
                    className="mini-bar-fill"
                    style={{ width: `${(overallParamStats[p] / 5) * 100}%` }}
                  />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
