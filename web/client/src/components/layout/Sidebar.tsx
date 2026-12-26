import {
  LayoutDashboard,
  CalendarDays,
  Clock3,
  Target,
  HeartPulse,
  Wallet,
  BookOpen,
  LogOut,
  Brain,
  BriefcaseBusiness,
  CheckSquare,
  ChevronLeft,
} from "lucide-react";

import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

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
  const { user, logout } = useAuth();

  return (
    <aside
      className="hidden lg:flex fixed top-0 left-0 z-40 w-64 h-screen
      bg-white dark:bg-[#11110F]
      border-r border-[#E9E2D8] dark:border-[#242420]
      p-5 flex-col overflow-y-auto"
    >
      {/* Brand */}
      <div className="flex items-center justify-between mb-9">
        <div>
          <h1 className="text-xl font-bold text-[#292621] dark:text-[#F5F1EB] tracking-tight">
            My Life<span className="text-[#D97706] dark:text-[#FACC15]">OS.</span>
          </h1>
          <p className="text-xs text-[#958B80] dark:text-[#78746B] mt-0.5">
            Your personal space
          </p>
        </div>
        <button
          className="p-1.5 rounded-lg text-[#958B80] dark:text-[#78746B]
          hover:bg-[#F5F1EB] dark:hover:bg-[#1C1C19] transition-colors cursor-pointer"
          title="Collapse sidebar"
        >
          <ChevronLeft size={16} />
        </button>
      </div>

      {/* Section Label */}
      <p
        className="text-[11px] font-semibold text-[#A49A8F] dark:text-[#635F57]
        uppercase tracking-wider px-3 mb-2.5"
      >
        Workspace
      </p>

      {/* Navigation */}
      <nav className="space-y-1">
        {navigation.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={name}
            to={path}
            end={path === "/"}
            className={({ isActive }) =>
              `w-full flex items-center gap-3 px-3 py-2.5 rounded-xl
              text-sm transition-all ${
                isActive
                  ? "bg-[#F3EDE5] dark:bg-[#FACC15]/10 text-[#8D7052] dark:text-[#FACC15] font-semibold border border-transparent dark:border-[#FACC15]/20"
                  : "text-[#77716A] dark:text-[#9E998E] hover:bg-[#F8F5F1] dark:hover:bg-[#1A1A17] hover:text-[#292621] dark:hover:text-[#F5F1EB] border border-transparent"
              }`
            }
          >
            <Icon size={17} />
            <span className="truncate">{name}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer Profile */}
      <div className="mt-auto pt-5 border-t border-[#E9E2D8] dark:border-[#242420]">
        <div className="flex items-center gap-3 mb-3 px-1">
          <div
            className="h-8 w-8 rounded-full bg-[#F3EDE5] dark:bg-[#1F1F1B]
            border border-[#E9E2D8] dark:border-[#2E2E28]
            flex items-center justify-center text-xs font-semibold
            text-[#715B43] dark:text-[#FACC15] shrink-0"
          >
            {(user?.name || "U").charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-[#292621] dark:text-[#F5F1EB] truncate">
              {user?.name || "User"}
            </p>
            <p className="truncate text-xs text-[#958B80] dark:text-[#78746B]">
              {user?.email || ""}
            </p>
          </div>
        </div>

        <button
          onClick={logout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl
          text-xs font-medium text-[#77716A] dark:text-[#8E897F]
          hover:bg-red-500/10 hover:text-red-500 dark:hover:text-red-400
          transition-colors cursor-pointer"
        >
          <LogOut size={15} />
          Logout
        </button>
      </div>
    </aside>
  );
}