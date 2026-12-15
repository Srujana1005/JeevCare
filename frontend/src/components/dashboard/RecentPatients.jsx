
import { ArrowUpRight, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";

function RecentPatients({ patients = [] }) {
  const navigate = useNavigate();

  const recentPatients = [...patients]
    .sort((a, b) => Number(b.id) - Number(a.id))
    .slice(0, 5);

  const getStatusStyle = (status) => {
    switch (String(status || "").toUpperCase()) {
      case "INPATIENT":
      case "ADMITTED":
        return "bg-emerald-50 text-emerald-700";
      case "DISCHARGED":
        return "bg-slate-100 text-slate-600";
      case "OUTPATIENT":
        return "bg-teal-50 text-teal-700";
      default:
        return "bg-amber-50 text-amber-700";
    }
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:px-6">
        <div>
          <h3 className="font-semibold text-slate-900">
            Recent patients
          </h3>
          <p className="mt-1 text-sm text-slate-400">
            Recently registered patient records
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/patients")}
          className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700 transition hover:text-teal-800"
        >
          View all patients
          <ArrowUpRight size={16} />
        </button>
      </div>

      {recentPatients.length === 0 ? (
        <div className="flex min-h-64 flex-col items-center justify-center px-5 py-12 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 text-slate-400">
            <Users size={25} />
          </div>

          <h4 className="mt-4 font-semibold text-slate-800">
            No patient records yet
          </h4>

          <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">
            Registered patients will appear here once records are available.
          </p>

          <button
            type="button"
            onClick={() => navigate("/patients")}
            className="mt-4 text-sm font-semibold text-teal-700 hover:text-teal-800"
          >
            Register your first patient
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-6 py-4 font-medium">Patient ID</th>
                <th className="px-6 py-4 font-medium">Patient</th>
                <th className="px-6 py-4 font-medium">Department</th>
                <th className="px-6 py-4 font-medium">Doctor</th>
                <th className="px-6 py-4 font-medium">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {recentPatients.map((patient) => (
                <tr
                  key={patient.id}
                  className="transition hover:bg-slate-50/70"
                >
                  <td className="px-6 py-4 font-medium text-teal-700">
                    {patient.patientCode || "—"}
                  </td>
                  <td className="px-6 py-4 font-medium text-slate-800">
                    {patient.name}
                  </td>
                  <td className="px-6 py-4 text-slate-500">
                    {patient.department || "—"}
                  </td>
                  <td className="px-6 py-4 text-slate-500">
                    {patient.doctor || "—"}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(
                        patient.status
                      )}`}
                    >
                      {patient.status || "Unknown"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default RecentPatients;
