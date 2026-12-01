const SCALE = [1, 2, 3, 4, 5]

export default function RatingInput({ label, value, onChange, error }) {
  return (
    <fieldset className={`rating-field ${error ? 'has-error' : ''}`}>
      <legend>{label}</legend>
      <div className="rating-scale" role="radiogroup" aria-label={label}>
        {SCALE.map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            className={`rating-btn ${value >= n ? 'is-filled' : ''}`}
            onClick={() => onChange(n)}
          >
            {n}
          </button>
        ))}
      </div>
      {error && <p className="field-error">{error}</p>}
    </fieldset>
  )
}
