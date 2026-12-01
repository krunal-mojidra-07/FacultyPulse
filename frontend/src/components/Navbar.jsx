const TABS = [
  { id: 'feedback', label: 'Give Feedback', roles: ['student', 'faculty', 'admin'] },
  { id: 'dashboard', label: 'Dashboard', roles: ['faculty', 'admin'] },
  { id: 'reports', label: 'Reports', roles: ['faculty', 'admin'] },
  { id: 'explore', label: 'Search & Compare', roles: ['faculty', 'admin'] },
  {
  id: 'admin',
  label: 'Admin',
  roles: ['admin'],
},
]

export default function Navbar({
  activeTab,
  onTabChange,
  onSeedDemo,
  onReset,
  feedbackCount,
  theme,
  onToggleTheme,
  user,
}) {
  const role = user?.role || 'student'

  const visibleTabs = TABS.filter((tab) =>
    tab.roles.includes(role)
  )

  return (
    <header className="navbar no-print">
      <div className="navbar-inner">

        <button
          type="button"
          className="navbar-brand"
          onClick={() => onTabChange('feedback')}
          aria-label="Go to feedback page"
        >
          <span className="brand-mark">
            FA
          </span>

          <span className="brand-text">
            <strong>FacultyPulse</strong>
            <span>
              Faculty Feedback &amp; Analytics
            </span>
          </span>
        </button>

        <nav
          className="navbar-tabs"
          aria-label="Primary navigation"
        >
          {visibleTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`navbar-tab ${
                activeTab === tab.id
                  ? 'is-active'
                  : ''
              }`}
              onClick={() =>
                onTabChange(tab.id)
              }
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="navbar-actions">

          <span
            className="feedback-count-pill"
            title="Total anonymous feedback responses"
          >
            <span className="status-dot" />
            {feedbackCount} responses
          </span>

          <button
            type="button"
            className="theme-toggle"
            onClick={onToggleTheme}
            aria-label={
              theme === 'dark'
                ? 'Switch to light mode'
                : 'Switch to dark mode'
            }
            title={
              theme === 'dark'
                ? 'Switch to light mode'
                : 'Switch to dark mode'
            }
          >
            {theme === 'dark' ? '☀' : '☾'}
          </button>

          {role === 'admin' && (
            <>
              <button
                type="button"
                className="btn btn-ghost demo-btn"
                onClick={onSeedDemo}
              >
                Load demo data
              </button>

              <button
                type="button"
                className="btn btn-ghost btn-danger-ghost"
                onClick={onReset}
              >
                Reset
              </button>
            </>
          )}

        </div>
      </div>
    </header>
  )
}