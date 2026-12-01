import { PARAM_LABELS, formatNumber } from '../../utils/analytics.js'
import Avatar from '../common/Avatar.jsx'

export default function FacultyTable({ stats }) {
  const rows = stats.filter((f) => f.count > 0)

  if (!rows.length) {
    return <p className="table-empty-note">No feedback recorded yet for any faculty member.</p>
  }

  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead>
          <tr>
            <th>Faculty</th>
            <th>Department</th>
            <th>Responses</th>
            <th>Avg. Rating</th>
            <th>Percentage</th>
            <th>Strongest Area</th>
            <th>Needs Focus</th>
          </tr>
        </thead>
        <tbody>
          {rows
            .sort((a, b) => b.overallAverage - a.overallAverage)
            .map((f) => (
              <tr key={f.facultyId}>
                <td>
                  <span className="name-cell">
                    <Avatar id={f.facultyId} name={f.name} />
                    {f.name}
                  </span>
                </td>
                <td>{f.department}</td>
                <td>{f.count}</td>
                <td>{formatNumber(f.overallAverage)} / 5</td>
                <td>{formatNumber(f.overallPercentage, 1)}%</td>
                <td>{PARAM_LABELS[f.highestParam]}</td>
                <td>{PARAM_LABELS[f.lowestParam]}</td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  )
}
