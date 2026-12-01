
import { useCallback, useEffect, useState } from "react";

import Navbar from "./components/Navbar.jsx";
import FeedbackForm from "./components/FeedbackForm/FeedbackForm.jsx";
import Dashboard from "./components/Dashboard/Dashboard.jsx";
import Reports from "./components/Reports/Reports.jsx";
import SearchFilter from "./components/SearchFilter/SearchFilter.jsx";
import AdminPanel from "./components/Admin/AdminPanel.jsx";

import Login from "./components/Auth/Login.jsx";
import Register from "./components/Auth/Register.jsx";

import { getFeedbacks, resetAllData } from "./utils/storage.js";
import { seedDemoData } from "./utils/seedDemoData.js";
import { apiRequest } from "./api/api.js";

import "./App.css";

const THEME_KEY = "ffas_theme_v1";

export default function App() {
  // ==================================================
  // AUTHENTICATION STATE
  // ==================================================

  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [showRegister, setShowRegister] = useState(false);

  // ==================================================
  // APP STATE
  // ==================================================

  const [activeTab, setActiveTab] = useState("feedback");

  const [feedbacks, setFeedbacks] = useState(() =>
    getFeedbacks()
  );

  const [feedbackCount, setFeedbackCount] = useState(0);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);

  // ==================================================
  // THEME
  // ==================================================

  const [theme, setTheme] = useState(
    () => localStorage.getItem(THEME_KEY) || "light"
  );

  // ==================================================
  // RESTORE LOGIN SESSION
  // ==================================================

  useEffect(() => {
    async function restoreSession() {
      const token = localStorage.getItem("token");

      if (!token) {
        setAuthChecking(false);
        return;
      }

      try {
        const data = await apiRequest("/auth/me");

        setUser(data.user);

        localStorage.setItem(
          "user",
          JSON.stringify(data.user)
        );
      } catch (error) {
        console.log("Session expired or invalid.");

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setUser(null);
      } finally {
        setAuthChecking(false);
      }
    }

    restoreSession();
  }, []);

  // ==================================================
  // FETCH ANALYTICS
  // ==================================================

  const refreshAnalytics = useCallback(async () => {
    try {
      setAnalyticsLoading(true);

      const data = await apiRequest("/analytics/overview");

      console.log(
        "ANALYTICS OVERVIEW JSON:",
        JSON.stringify(data, null, 2)
      );

      const total = Number(
        data.analytics?.totalFeedback || 0
      );

      setFeedbackCount(total);
    } catch (error) {
      console.error("Failed to load analytics:", error);
      setFeedbackCount(0);
    } finally {
      setAnalyticsLoading(false);
    }
  }, []);

  // ==================================================
  // LOAD ANALYTICS ONLY FOR ADMIN AND FACULTY
  // ==================================================

  useEffect(() => {
    if (!user) return;

    if (
      user.role !== "admin" &&
      user.role !== "faculty"
    ) {
      setFeedbackCount(0);
      return;
    }

    refreshAnalytics();
  }, [user, refreshAnalytics]);

  // ==================================================
  // THEME MANAGEMENT
  // ==================================================

  useEffect(() => {
    document.documentElement.setAttribute(
      "data-theme",
      theme
    );

    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  function toggleTheme() {
    setTheme((currentTheme) =>
      currentTheme === "dark" ? "light" : "dark"
    );
  }

  // ==================================================
  // LOGIN AND REGISTRATION SUCCESS
  // ==================================================

  function handleLogin(loggedInUser) {
    setUser(loggedInUser);
    setShowRegister(false);
    setActiveTab("feedback");
  }

  // ==================================================
  // LOGOUT
  // ==================================================

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
    setShowRegister(false);
    setActiveTab("feedback");
    setFeedbackCount(0);
  }

  // ==================================================
  // REFRESH LOCAL FEEDBACK
  // ==================================================

  const refreshFeedbacks = useCallback(() => {
    setFeedbacks(getFeedbacks());
  }, []);

  // ==================================================
  // AFTER FEEDBACK SUBMISSION
  // ==================================================

  const handleFeedbackSubmitted = useCallback(async () => {
    refreshFeedbacks();

    if (
      user?.role === "admin" ||
      user?.role === "faculty"
    ) {
      await refreshAnalytics();
    }
  }, [refreshFeedbacks, refreshAnalytics, user]);

  // ==================================================
  // LOAD DEMO DATA
  // ==================================================

  function handleSeedDemo() {
    const updated = seedDemoData();

    setFeedbacks(updated);
    setActiveTab("dashboard");
  }

  // ==================================================
  // RESET LOCAL DATA
  // ==================================================

  function handleReset() {
    const confirmed = window.confirm(
      "This will permanently delete all locally stored feedback on this device. Continue?"
    );

    if (!confirmed) return;

    resetAllData();
    setFeedbacks([]);

    if (
      user?.role === "admin" ||
      user?.role === "faculty"
    ) {
      refreshAnalytics();
    }
  }

  // ==================================================
  // SESSION LOADING
  // ==================================================

  if (authChecking) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "18px",
        }}
      >
        Checking your session...
      </div>
    );
  }

  // ==================================================
  // LOGIN AND STUDENT REGISTRATION
  // ==================================================

  if (!user) {
    if (showRegister) {
      return (
        <Register
          onRegister={handleLogin}
          onBackToLogin={() => setShowRegister(false)}
        />
      );
    }

    return (
      <Login
        onLogin={handleLogin}
        onRegister={() => setShowRegister(true)}
      />
    );
  }

  // ==================================================
  // MAIN APPLICATION
  // ==================================================

  return (
    <div className="app-shell">

      {/* NAVBAR */}

      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onSeedDemo={handleSeedDemo}
        onReset={handleReset}
        feedbackCount={
          analyticsLoading ? "..." : feedbackCount
        }
        theme={theme}
        onToggleTheme={toggleTheme}
        user={user}
      />

      {/* MAIN CONTENT */}

      <main className="app-content">
        <div
          key={activeTab}
          className="page-transition"
        >

          {/* STUDENT FEEDBACK */}

          {activeTab === "feedback" && (
            <FeedbackForm
              user={user}
              onSubmitted={handleFeedbackSubmitted}
            />
          )}

          {/* DASHBOARD */}

          {activeTab === "dashboard" &&
            (user.role === "admin" ||
              user.role === "faculty") && (
              <Dashboard
                feedbacks={feedbacks}
                onSeedDemo={handleSeedDemo}
                isDark={theme === "dark"}
              />
            )}

          {/* REPORTS */}

          {activeTab === "reports" &&
            (user.role === "admin" ||
              user.role === "faculty") && (
              <Reports
                feedbacks={feedbacks}
                isDark={theme === "dark"}
              />
            )}

          {/* SEARCH AND COMPARE */}

          {activeTab === "explore" &&
            (user.role === "admin" ||
              user.role === "faculty") && (
              <SearchFilter
                feedbacks={feedbacks}
              />
            )}

          {/* ADMIN PANEL */}

          {activeTab === "admin" &&
            user.role === "admin" && (
              <AdminPanel />
            )}

        </div>
      </main>

      {/* FOOTER */}

      <footer className="app-footer no-print">

        <div className="app-footer-brand">
          <div className="app-footer-mark">
            FA
          </div>

          <div>
            <strong>FacultyPulse</strong>
            <span>
              Faculty Feedback &amp; Performance Analytics
            </span>
          </div>
        </div>

        <div className="app-footer-privacy">
          <span className="footer-lock">🔒</span>
          <span>
            Student identity is never stored with feedback.
          </span>
        </div>

        <div className="app-footer-user">
          <div className="app-footer-user-info">
            <strong>{user?.name || "User"}</strong>

            <span>
              {user?.role
                ? user.role.charAt(0).toUpperCase() +
                  user.role.slice(1)
                : "User"}
            </span>
          </div>

          <button
            type="button"
            className="app-footer-logout"
            onClick={handleLogout}
          >
            <span>↪</span>
            Logout
          </button>
        </div>

      </footer>

    </div>
  );
}
