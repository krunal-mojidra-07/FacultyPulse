import { useState } from 'react'
import { apiRequest } from '../../api/api'
import './Login.css'

export default function Login({
  onLogin,
  onRegister,
}) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const [showPassword, setShowPassword] = useState(false)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    const trimmedEmail = email.trim().toLowerCase()

    if (!trimmedEmail || !password) {
      setError(
        'Please enter your email and password.'
      )
      return
    }

    setLoading(true)

    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: trimmedEmail,
          password,
        }),
      })

      localStorage.setItem(
        'token',
        data.token
      )

      localStorage.setItem(
        'user',
        JSON.stringify(data.user)
      )

      onLogin(data.user)
    } catch (err) {
      setError(
        err.message ||
          'Invalid email or password.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">

      <div className="login-bg-shape login-bg-shape-one" />
      <div className="login-bg-shape login-bg-shape-two" />

      <main className="login-container">

        {/* BRAND */}
        <div className="login-brand">
          <div className="login-brand-mark">
            FA
          </div>

          <div className="login-brand-text">
            <strong>FacultyPulse</strong>
            <span>
              Faculty Feedback &amp; Analytics
            </span>
          </div>
        </div>

        {/* LOGIN CARD */}
        <section className="login-card">

          {/* HEADING */}
          <div className="login-heading">
            <span className="login-eyebrow">
              SECURE ACCESS
            </span>

            <h1>Welcome back</h1>

            <p>
              Sign in to access your FacultyPulse workspace.
            </p>
          </div>

          {/* ERROR */}
          {error && (
            <div
              className="login-error"
              role="alert"
            >
              <span className="login-error-icon">
                !
              </span>

              <span>{error}</span>
            </div>
          )}

          {/* FORM */}
          <form
            className="login-form"
            onSubmit={handleSubmit}
          >

            {/* EMAIL */}
            <div className="login-field">
              <label htmlFor="login-email">
                Email address
              </label>

              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) =>
                  setEmail(e.target.value)
                }
                placeholder="you@example.com"
                autoComplete="email"
                required
                disabled={loading}
              />
            </div>

            {/* PASSWORD */}
            <div className="login-field">

              <div className="login-label-row">
                <label htmlFor="login-password">
                  Password
                </label>
              </div>

              <div className="password-input-wrapper">
                <input
                  id="login-password"
                  type={
                    showPassword
                      ? 'text'
                      : 'password'
                  }
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  disabled={loading}
                />

                <button
                  type="button"
                  className="password-toggle"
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

            {/* SIGN IN */}
            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="login-spinner" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in
                  <span>→</span>
                </>
              )}
            </button>

          </form>

          {/* STUDENT REGISTRATION */}
          <div className="login-register">
            <span>
              Don't have a student account?
            </span>

            <button
              type="button"
              onClick={onRegister}
              disabled={loading}
            >
              Create Student Account
            </button>
          </div>

          {/* SECURITY */}
          <div className="login-security">
            <div className="login-security-icon">
              🔒
            </div>

            <div>
              <strong>
                Secure role-based access
              </strong>

              <span>
                Your account determines which
                FacultyPulse features you can access.
              </span>
            </div>
          </div>

        </section>

        {/* FOOTER */}
        <div className="login-footer">
          <span>Anonymous feedback</span>
          <span>•</span>
          <span>Privacy focused</span>
          <span>•</span>
          <span>FacultyPulse</span>
        </div>

      </main>
    </div>
  )
}