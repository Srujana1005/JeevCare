
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  BedDouble,
  ClipboardList,
  CalendarDays,
  Plus,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

import StatCard from "../components/dashboard/StatCard";
import RecentPatients from "../components/dashboard/RecentPatients";
import {
  getDashboardSummary,
  getRecentPatients,
} from "../services/dashboardService";

function Dashboard() {
  const navigate = useNavigate();

  const [summary, setSummary] = useState({
    totalPatients: 0,
    currentlyAdmitted: 0,
    discharged: 0,
    todaysAdmissions: 0,
  });

  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const [summaryResponse, patientsResponse] = await Promise.all([
        getDashboardSummary(),
        getRecentPatients(),
      ]);

      setSummary(summaryResponse.data);
      setPatients(patientsResponse.data || []);
    } catch (error) {
      console.error("Dashboard loading failed:", error);
      toast.error("Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const stats = [
    {
      title: "Total patients",
      value: summary.totalPatients,
      description: "Registered patient records",
      icon: Users,
    },
    {
      title: "Currently admitted",
      value: summary.currentlyAdmitted,
      description: "Active admission records",
      icon: BedDouble,
    },
    {
      title: "Discharged",
      value: summary.discharged,
      description: "Completed admission records",
      icon: ClipboardList,
    },
    {
      title: "Today's admissions",
      value: summary.todaysAdmissions,
      description: "Admissions recorded today",
      icon: CalendarDays,
    },
  ];

  return (
    <div className="space-y-7">
      {/* Heading */}
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <span>Workspace</span>
            <span>/</span>
            <span className="text-teal-700">Overview</span>
          </div>

          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
            Patient care overview
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Monitor admissions and manage patient records.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={fetchDashboardData}
            disabled={loading}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => navigate("/patients")}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
          >
            <Plus size={17} />
            Register patient
          </button>
        </div>
      </section>

      {/* Statistics */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard
            key={stat.title}
            {...stat}
            value={loading ? "—" : stat.value}
          />
        ))}
      </section>

      {/* Recent patients */}
      <RecentPatients patients={loading ? [] : patients} />

      <p className="text-center text-xs text-slate-400">
        JeevCare · Patient Management System
      </p>
    </div>
  );
}

export default Dashboard;
