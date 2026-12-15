
import {
  Users,
  BedDouble,
  ClipboardList,
  CalendarDays,
  Plus,
} from "lucide-react";

import DashboardLayout from "../components/layout/DashboardLayout";
import StatCard from "../components/dashboard/StatCard";
import RecentPatients from "../components/dashboard/RecentPatients";

function Dashboard() {
  const stats = [
    {
      title: "Total patients",
      value: "—",
      description: "Registered records",
      icon: Users,
    },
    {
      title: "Currently admitted",
      value: "—",
      description: "Active admissions",
      icon: BedDouble,
    },
    {
      title: "Discharged",
      value: "—",
      description: "Completed admissions",
      icon: ClipboardList,
    },
    {
      title: "Today's admissions",
      value: "—",
      description: "New patient entries",
      icon: CalendarDays,
    },
  ];

  return (
    <DashboardLayout>
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-slate-500">Welcome back</p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Patient care overview
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Monitor admissions and manage patient records.
          </p>
        </div>

        <button
          type="button"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
        >
          <Plus size={17} />
          Register patient
        </button>
      </section>

      <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </section>

      <div className="mt-8">
        <RecentPatients />
      </div>

      <p className="mt-8 text-center text-xs text-slate-400">
        JeevCare · Patient Management System
      </p>
    </DashboardLayout>
  );
}

export default Dashboard;
