
import {
  LayoutDashboard, CalendarDays, Clock3, Target,
  HeartPulse, Wallet, BookOpen, Settings, Brain,
  BriefcaseBusiness, CheckSquare, ChevronLeft,
} from "lucide-react";

import { NavLink } from "react-router-dom";

const navigation = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Timeline", path: "/timeline", icon: Clock3 },
  { name: "Calendar", path: "/calendar", icon: CalendarDays },
  { name: "Career & Academics", path: "/career", icon: BriefcaseBusiness },
  { name: "Health & Fitness", path: "/health", icon: HeartPulse },
  { name: "Mental Wellness", path: "/wellness", icon: Brain },
  { name: "Relationships", path: "/relationships", icon: HeartPulse },
  { name: "Finance", path: "/finance", icon: Wallet },
  { name: "Reading & Growth", path: "/reading", icon: BookOpen },
  { name: "Goals & Projects", path: "/goals", icon: Target },
  { name: "Tasks & Habits", path: "/tasks", icon: CheckSquare },
];

export default function Sidebar() {
  return (
    <aside className="hidden lg:flex fixed top-0 left-0 z-40 w-64 h-screen
      bg-white dark:bg-[#302E2A]
      border-r border-[#E9E2D8] dark:border-[#48443D]
      p-5 flex-col overflow-y-auto">

      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-xl font-bold text-[#292621] dark:text-[#F5F1EB]">
            My Life<span className="text-[#A88D70]">OS.</span>
          </h1>
          <p className="text-xs text-[#958B80] dark:text-[#B8AFA3] mt-1">
            Your personal space
          </p>
        </div>
        <ChevronLeft size={18} className="text-[#958B80] dark:text-[#B8AFA3]" />
      </div>

      <p className="text-xs font-semibold text-[#A49A8F] dark:text-[#B8AFA3]
        uppercase tracking-wider mb-3">
        Workspace
      </p>

      <nav className="space-y-1">
        {navigation.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={name}
            to={path}
            end={path === "/"}
            className={({ isActive }) =>
              `w-full flex items-center gap-3 px-3 py-2.5 rounded-xl
              text-sm transition ${
                isActive
                  ? "bg-[#F3EDE5] dark:bg-[#484137] text-[#8D7052] dark:text-[#D6B995] font-semibold"
                  : "text-[#77716A] dark:text-[#B8AFA3] hover:bg-[#F8F5F1] dark:hover:bg-[#393630]"
              }`
            }
          >
            <Icon size={18} />
            {name}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto pt-5 border-t border-[#E9E2D8] dark:border-[#48443D]">
        <button className="flex items-center gap-3 text-sm text-[#77716A] dark:text-[#B8AFA3]">
          <Settings size={18} />
          Settings
        </button>
      </div>
    </aside>
  );
}
