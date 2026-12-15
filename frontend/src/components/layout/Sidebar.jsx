
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  BedDouble,
  Building2,
  Settings,
  HeartPulse,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

const menuItems = [
  { label: "Overview", icon: LayoutDashboard, path: "/" },
  { label: "Patients", icon: Users, path: "/patients" },
  { label: "Admissions", icon: ClipboardList, path: "/admissions" },
  { label: "Departments", icon: Building2, path: "/departments" },
  { label: "Wards", icon: BedDouble, path: "/wards" },
];

function Sidebar({
  collapsed,
  mobileOpen,
  onToggleCollapse,
  onCloseMobile,
}) {
  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          flex w-64 flex-col overflow-y-auto
          border-r border-slate-200 bg-white
          px-4 py-6 shadow-xl
          transition-[width,transform] duration-300
          lg:shadow-none
          ${collapsed ? "lg:w-20" : "lg:w-64"}
          ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        <div className="flex items-center justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-700 text-white">
              <HeartPulse size={22} />
            </div>

            <div className={collapsed ? "lg:hidden" : ""}>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                JeevCare
              </h1>
              <p className="text-xs text-slate-400">
                Patient Management
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close menu"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X size={19} />
          </button>

          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            className={`hidden rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:block ${
              collapsed ? "lg:hidden" : ""
            }`}
          >
            <ChevronLeft size={18} />
          </button>

          {collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              className="hidden rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:block"
            >
              <ChevronRight size={18} />
            </button>
          )}
        </div>

        <div className="mt-12">
          <p
            className={`mb-4 px-3 text-[11px] font-semibold uppercase tracking-widest text-slate-400 ${
              collapsed ? "lg:hidden" : ""
            }`}
          >
            Workspace
          </p>

          <nav className="space-y-1">
            {menuItems.map(({ label, icon: Icon, path }) => (
              <NavLink
                key={path}
                to={path}
                end={path === "/"}
                title={collapsed ? label : undefined}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                    collapsed ? "lg:justify-center" : ""
                  } ${
                    isActive
                      ? "bg-teal-50 text-teal-700"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                  }`
                }
              >
                <Icon size={19} className="shrink-0" />
                <span className={collapsed ? "lg:hidden" : ""}>
                  {label}
                </span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="mt-auto pt-8">
          <button
            type="button"
            title={collapsed ? "Settings" : undefined}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-500 transition hover:bg-slate-50 ${
              collapsed ? "lg:justify-center" : ""
            }`}
          >
            <Settings size={19} className="shrink-0" />
            <span className={collapsed ? "lg:hidden" : ""}>
              Settings
            </span>
          </button>

          <div
            className={`mt-5 rounded-2xl bg-teal-50 p-4 ${
              collapsed ? "lg:hidden" : ""
            }`}
          >
            <HeartPulse size={20} className="text-teal-700" />
            <p className="mt-3 text-sm font-semibold text-slate-800">
              Care that stays connected.
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Patient information, organized in one place.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
