
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  BedDouble,
  Settings,
  HeartPulse,
} from "lucide-react";

const menuItems = [
  { label: "Overview", icon: LayoutDashboard, path: "/" },
  { label: "Patients", icon: Users, path: "/patients" },
  { label: "Admissions", icon: ClipboardList, path: "/admissions" },
  { label: "Departments", icon: BedDouble, path: "/departments" },
];

function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-slate-200 bg-white px-5 py-7 lg:flex">
      <div className="flex items-center gap-3 px-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 text-white">
          <HeartPulse size={22} />
        </div>

        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            JeevCare
          </h1>
          <p className="text-xs text-slate-400">Patient Management</p>
        </div>
      </div>

      <div className="mt-12">
        <p className="mb-4 px-3 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
          Workspace
        </p>

        <nav className="space-y-1">
          {menuItems.map(({ label, icon: Icon, path }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-teal-50 text-teal-700"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="mt-auto">
        <button
          type="button"
          className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-500 transition hover:bg-slate-50"
        >
          <Settings size={18} />
          Settings
        </button>

        <div className="mt-5 rounded-2xl bg-teal-50 p-4">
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
  );
}

export default Sidebar;
