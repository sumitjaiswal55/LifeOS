
import { useState, useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Auth from "./pages/Auth";

import Sidebar from "./components/layout/Sidebar";
import Header from "./components/layout/Header";
import Dashboard from "./pages/Dashboard";
import Timeline from "./pages/Timeline";
import Tasks from "./pages/Tasks";
import Calendar from "./pages/Calendar";
import Career from "./pages/Career";
import Health from "./pages/Health";
import Wellness from "./pages/Wellness";
import Relationships from "./pages/Relationships";
import Finance from './pages/Finance';
import Reading from "./pages/Reading";
import Goals from "./pages/Goals";
import { useLifeOS } from "./context/LifeOSContext";

function ComingSoon() {
  const location = useLocation();

  return (
    <main className="min-h-screen p-8 bg-[#F5F1EB] dark:bg-[#242321]">
      <h1 className="text-3xl font-semibold text-[#292621] dark:text-[#F5F1EB]">
        {location.pathname.slice(1).replace("-", " ")}
      </h1>
      <p className="mt-2 text-[#8B8176] dark:text-[#B8AFA3]">
        This module is coming soon.
      </p>
    </main>
  );
}

function App() {
  const { status, isAuthenticated } = useAuth();
  const location = useLocation();
  const [theme, setTheme] = useState(
    () => localStorage.getItem("theme") || "light"
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((current) =>
      current === "light" ? "dark" : "light"
    );
  };

  if (status === "initializing") {
    return (
      <main className="grid min-h-screen place-items-center bg-[#F5F1EB] dark:bg-[#242321]">
        <p className="text-sm text-[#77716A] dark:text-[#B8AFA3]">Restoring session...</p>
      </main>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={!isAuthenticated ? <Auth mode="login" /> : <Navigate to="/" replace />} />
      <Route path="/register" element={!isAuthenticated ? <Auth mode="register" /> : <Navigate to="/" replace />} />
      <Route
        path="/*"
        element={
          isAuthenticated ? (
            <AuthenticatedApp theme={theme} toggleTheme={toggleTheme} />
          ) : (
            <Navigate to="/login" replace state={{ from: location }} />
          )
        }
      />
    </Routes>
  );
}

function AuthenticatedApp({ theme, toggleTheme }) {
  const { migrationPending, migrationStatus, migrateCaptures, capturesLoading, error } =
    useLifeOS();
  return (
    <div className="min-h-screen bg-[#F5F1EB] dark:bg-[#242321]">
      <Sidebar />

      <main className="lg:ml-64">
        <Header theme={theme} toggleTheme={toggleTheme} />
        {(migrationPending || migrationStatus !== "idle") && (
          <div className="mx-6 mt-4 rounded-xl border border-[#E9E2D8] bg-white p-4 text-sm dark:border-[#48443D] dark:bg-[#302E2A] lg:mx-8">
            {migrationStatus === "migrating" ? (
              <p>Importing local captures...</p>
            ) : migrationStatus === "error" ? (
              <p className="text-red-600">{error}</p>
            ) : migrationStatus === "complete" || migrationStatus === "complete-no-duplicates" ? (
              <p className="text-[#655B50] dark:text-[#D0C8BD]">Local capture migration complete. Your backup is preserved.</p>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-[#655B50] dark:text-[#D0C8BD]">
                  Local captures were found. Import them into this account?
                </p>
                <button
                  type="button"
                  onClick={migrateCaptures}
                  className="rounded-lg bg-[#A88D70] px-3 py-2 text-xs font-semibold text-white"
                >
                  Import captures
                </button>
              </div>
            )}
          </div>
        )}
        {capturesLoading && (
          <p className="mx-6 mt-3 text-xs text-[#958B80] lg:mx-8">Loading captures...</p>
        )}

        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/timeline" element={<Timeline />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/career" element={<Career />} />
          <Route path="/health" element={<Health />} />
          <Route path="/wellness" element={<Wellness />} />
          <Route path="/relationships" element={<Relationships />} />
          <Route path="/finance" element={<Finance />} />
          <Route path="/reading" element={<Reading />} />
          <Route path="/goals" element={<Goals />} />
          <Route path="*" element={<ComingSoon />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
