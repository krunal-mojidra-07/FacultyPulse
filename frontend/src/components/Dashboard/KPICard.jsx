import { useCountUp } from '../../utils/useCountUp.js'

export default function KPICard({ label, value, format, sublabel, tone = 'default' }) {
  const isNumeric = typeof value === 'number'
  const animated = useCountUp(isNumeric ? value : 0)
  const displayValue = isNumeric ? (format ? format(animated) : Math.round(animated)) : value

  return (
    <div className={`kpi-card kpi-${tone}`}>
      <span className="kpi-label">{label}</span>
      <span className="kpi-value">{displayValue}</span>
      {sublabel && <span className="kpi-sublabel">{sublabel}</span>}
    </div>
  )
}
