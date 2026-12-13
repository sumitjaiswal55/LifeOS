
import { useState, useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";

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

  return (
    <div className="min-h-screen bg-[#F5F1EB] dark:bg-[#242321]">
      <Sidebar />

      <main className="lg:ml-64">
        <Header theme={theme} toggleTheme={toggleTheme} />

        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/timeline" element={<Timeline />} />
          <Route path="*" element={<ComingSoon />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/career" element={<Career />} />
          <Route path="/health" element={<Health />} />
          <Route path="/wellness" element={<Wellness />} />
          <Route path="/relationships" element={<Relationships />} />
          <Route path="/finance" element={<Finance />} />
          <Route path="/reading" element={<Reading />} />
          <Route path="/goals" element={<Goals />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
