import { useState } from 'react'
import { apiRequest } from '../../api/api'
import './Register.css'

export default function Register({ onRegister, onBackToLogin }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    const cleanName = name.trim()
    const cleanEmail = email.trim().toLowerCase()

    if (!cleanName || !cleanEmail || !password || !confirmPassword) {
      setError('Please fill in all required fields.')
      return
    }

    if (cleanName.length < 2) {
      setError('Name must contain at least 2 characters.')
      return
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)

    try {
      const data = await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          password,
        }),
      })

      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))

      onRegister(data.user)
    } catch (err) {
      setError(
        err.message ||
        'Registration failed. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="register-page">

      <div className="register-bg-shape register-bg-shape-one" />
      <div className="register-bg-shape register-bg-shape-two" />

      <main className="register-container">

        {/* BRAND */}

        <div className="register-brand">

          <div className="register-brand-mark">
            FA
          </div>

          <div className="register-brand-text">
            <strong>
              FacultyPulse
            </strong>

            <span>
              Faculty Feedback &amp; Analytics
            </span>
          </div>

        </div>

        {/* CARD */}

        <section className="register-card">

          <div className="register-heading">

            <span className="register-eyebrow">
              STUDENT REGISTRATION
            </span>

            <h1>
              Create your account
            </h1>

            <p>
              Register as a student to submit anonymous faculty feedback.
            </p>

          </div>

          {/* PRIVACY NOTICE */}

          <div className="register-privacy">

            <div className="register-privacy-icon">
              🔒
            </div>

            <div>
              <strong>
                Your feedback remains anonymous
              </strong>

              <span>
                Your student account is used for login only.
                Your identity is not stored with submitted feedback.
              </span>
            </div>

          </div>

          {/* ERROR */}

          {error && (
            <div
              className="register-error"
              role="alert"
            >
              <span className="register-error-icon">
                !
              </span>

              <span>
                {error}
              </span>
            </div>
          )}

          {/* FORM */}

          <form
            className="register-form"
            onSubmit={handleSubmit}
          >

            {/* NAME */}

            <div className="register-field">

              <label htmlFor="register-name">
                Full name
              </label>

              <input
                id="register-name"
                type="text"
                value={name}
                onChange={(e) =>
                  setName(e.target.value)
                }
                placeholder="Enter your full name"
                autoComplete="name"
                disabled={loading}
                required
              />

            </div>

            {/* EMAIL */}

            <div className="register-field">

              <label htmlFor="register-email">
                Email address
              </label>

              <input
                id="register-email"
                type="email"
                value={email}
                onChange={(e) =>
                  setEmail(e.target.value)
                }
                placeholder="student@example.com"
                autoComplete="email"
                disabled={loading}
                required
              />

            </div>

            {/* PASSWORD */}

            <div className="register-field">

              <label htmlFor="register-password">
                Password
              </label>

              <div className="register-password-wrapper">

                <input
                  id="register-password"
                  type={
                    showPassword
                      ? 'text'
                      : 'password'
                  }
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                  placeholder="Minimum 8 characters"
                  autoComplete="new-password"
                  disabled={loading}
                  required
                />

                <button
                  type="button"
                  className="register-password-toggle"
                  onClick={() =>
                    setShowPassword(
                      (current) => !current
                    )
                  }
                  disabled={loading}
                  aria-label={
                    showPassword
                      ? 'Hide password'
                      : 'Show password'
                  }
                >
                  {showPassword
                    ? 'Hide'
                    : 'Show'}
                </button>

              </div>

            </div>

            {/* CONFIRM PASSWORD */}

            <div className="register-field">

              <label htmlFor="register-confirm-password">
                Confirm password
              </label>

              <div className="register-password-wrapper">

                <input
                  id="register-confirm-password"
                  type={
                    showConfirmPassword
                      ? 'text'
                      : 'password'
                  }
                  value={confirmPassword}
                  onChange={(e) =>
                    setConfirmPassword(
                      e.target.value
                    )
                  }
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  disabled={loading}
                  required
                />

                <button
                  type="button"
                  className="register-password-toggle"
                  onClick={() =>
                    setShowConfirmPassword(
                      (current) => !current
                    )
                  }
                  disabled={loading}
                  aria-label={
                    showConfirmPassword
                      ? 'Hide password'
                      : 'Show password'
                  }
                >
                  {showConfirmPassword
                    ? 'Hide'
                    : 'Show'}
                </button>

              </div>

            </div>

            {/* SUBMIT */}

            <button
              type="submit"
              className="register-submit"
              disabled={loading}
            >

              {loading ? (
                <>
                  <span className="register-spinner" />
                  Creating account...
                </>
              ) : (
                <>
                  Create student account
                  <span>→</span>
                </>
              )}

            </button>

          </form>

          {/* LOGIN */}

          <div className="register-login">

            <span>
              Already have an account?
            </span>

            <button
              type="button"
              onClick={onBackToLogin}
              disabled={loading}
            >
              Sign in
            </button>

          </div>

        </section>

        {/* FOOTER */}

        <div className="register-footer">

          <span>
            Anonymous feedback
          </span>

          <span>•</span>

          <span>
            Privacy focused
          </span>

          <span>•</span>

          <span>
            FacultyPulse
          </span>

        </div>

      </main>

    </div>
  )
}