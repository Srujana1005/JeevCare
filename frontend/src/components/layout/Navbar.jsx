
import { Bell, Search, Menu } from "lucide-react";
import { useLocation } from "react-router-dom";

const pageTitles = {
  "/": "Dashboard",
  "/patients": "Patients",
  "/admissions": "Admissions",
  "/departments": "Departments",
};

function Navbar({ onMenuClick }) {
  const location = useLocation();
  const currentPage = pageTitles[location.pathname] || "JeevCare";

  return (
    <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md sm:px-8">
      <div className="flex min-w-0 items-center gap-3">
        {/* Mobile menu button */}
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-50 lg:hidden"
        >
          <Menu size={20} />
        </button>

        <div className="min-w-0">
          <p className="hidden text-xs text-slate-400 sm:block">
            Workspace / {currentPage}
          </p>
          <h2 className="truncate text-lg font-semibold tracking-tight text-slate-900">
            {currentPage}
          </h2>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <div className="hidden h-10 items-center gap-2 rounded-xl border border-slate-200 px-3 text-sm text-slate-400 md:flex">
          <Search size={16} />
          <span>Search patients...</span>
        </div>

        <button
          type="button"
          aria-label="Notifications"
          className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50"
        >
          <Bell size={18} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-teal-500" />
        </button>

        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-100 text-sm font-semibold text-teal-800">
          JC
        </div>
      </div>
    </header>
  );
}

export default Navbar;
