
import { Search, Bell, Sun, Moon } from "lucide-react";

function Header({ theme, toggleTheme }) {
  return (
    <header className="h-16 flex items-center justify-between
      border-b border-[#E9E2D8] dark:border-[#48443D]
      px-6 lg:px-8
      bg-[#F8F6F2] dark:bg-[#242321]">

      <div>
        <p className="text-xs text-[#958B80] dark:text-[#B8AFA3]">
          Friday, December 11
        </p>
        <h2 className="text-sm font-semibold text-[#292621] dark:text-[#F5F1EB]">
          Personal Dashboard
        </h2>
      </div>

      <div className="flex items-center gap-4">
        <button className="text-[#77716A] dark:text-[#B8AFA3]">
          <Search size={19} />
        </button>

        <button className="text-[#77716A] dark:text-[#B8AFA3]">
          <Bell size={19} />
        </button>

        <button
          onClick={toggleTheme}
          className="rounded-xl p-2 text-[#77716A] dark:text-[#F5F1EB]
            hover:bg-[#EEE8DF] dark:hover:bg-[#393630]"
          title="Toggle theme"
        >
          {theme === "light" ? <Moon size={20} /> : <Sun size={20} />}
        </button>

        <div className="w-9 h-9 rounded-full bg-[#E5D7C6]
          flex items-center justify-center text-sm font-semibold text-[#715B43]">
          S
        </div>
      </div>
    </header>
  );
}

export default Header;
