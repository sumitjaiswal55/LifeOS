import { useState, useRef, useEffect } from "react";
import { Search, Bell, Sun, Moon, LogOut } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

function Header({ theme, toggleTheme }) {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const now = new Date();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header
      className="sticky top-0 z-30 h-16 flex items-center justify-between
      border-b border-[#E9E2D8] dark:border-[#242420]
      px-6 lg:px-8
      bg-[#F8F6F2]/90 dark:bg-[#0D0D0C]/90 backdrop-blur-md"
    >
      <div>
        <p className="text-[11px] text-[#958B80] dark:text-[#78746B]">
          {now.toLocaleDateString(undefined, {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </p>
        <h2 className="text-sm font-semibold text-[#292621] dark:text-[#F5F1EB]">
          Personal Dashboard
        </h2>
      </div>

      <div className="flex items-center gap-2">
        <button
          className="rounded-xl p-2 text-[#77716A] dark:text-[#9E998E]
          hover:bg-[#EEE8DF] dark:hover:bg-[#1A1A17] hover:text-[#292621] dark:hover:text-[#F5F1EB]
          transition-colors cursor-pointer"
          title="Search"
        >
          <Search size={18} />
        </button>

        <button
          className="rounded-xl p-2 text-[#77716A] dark:text-[#9E998E]
          hover:bg-[#EEE8DF] dark:hover:bg-[#1A1A17] hover:text-[#292621] dark:hover:text-[#F5F1EB]
          transition-colors cursor-pointer"
          title="Notifications"
        >
          <Bell size={18} />
        </button>

        <button
          onClick={toggleTheme}
          className="rounded-xl p-2 text-[#77716A] dark:text-[#FACC15]
          hover:bg-[#EEE8DF] dark:hover:bg-[#1A1A17]
          transition-colors cursor-pointer"
          title="Toggle theme"
        >
          {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        {/* Clean Avatar Dropdown (replaces the bright Logout pill) */}
        <div className="relative ml-1" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((prev) => !prev)}
            className="flex h-9 w-9 items-center justify-center rounded-full
            bg-[#E5D7C6] dark:bg-[#1E1E1A]
            border border-[#D6C6B2] dark:border-[#2E2E28]
            text-xs font-semibold text-[#715B43] dark:text-[#FACC15]
            hover:border-[#FACC15]/50 transition-colors cursor-pointer"
            title={user?.name || "Account"}
          >
            {(user?.name || "U").charAt(0).toUpperCase()}
          </button>

          {menuOpen && (
            <div
              className="absolute right-0 mt-2 w-48 rounded-xl p-1.5 shadow-xl
              bg-white dark:bg-[#161614]
              border border-[#E9E2D8] dark:border-[#262622]"
            >
              <div className="px-3 py-2 border-b border-[#E9E2D8] dark:border-[#242420] mb-1">
                <p className="text-xs font-semibold text-[#292621] dark:text-[#F5F1EB] truncate">
                  {user?.name || "User"}
                </p>
                <p className="text-[11px] text-[#958B80] dark:text-[#78746B] truncate">
                  {user?.email || ""}
                </p>
              </div>
              <button
                onClick={() => {
                  setMenuOpen(false);
                  logout();
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg
                text-xs font-medium text-red-500 dark:text-red-400
                hover:bg-red-500/10 transition-colors cursor-pointer"
              >
                <LogOut size={14} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;