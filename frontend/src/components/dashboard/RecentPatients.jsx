
import { ArrowUpRight, Users } from "lucide-react";

function RecentPatients({ patients = [] }) {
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
          className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:text-teal-800"
        >
          View all patients
          <ArrowUpRight size={16} />
        </button>
      </div>

      {patients.length === 0 ? (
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
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-6 py-4 font-medium">Patient</th>
                <th className="px-6 py-4 font-medium">Department</th>
                <th className="px-6 py-4 font-medium">Doctor</th>
                <th className="px-6 py-4 font-medium">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {patients.slice(0, 5).map((patient) => (
                <tr key={patient.id} className="hover:bg-slate-50/70">
                  <td className="px-6 py-4 font-medium text-slate-800">
                    {patient.name}
                  </td>
                  <td className="px-6 py-4 text-slate-500">
                    {patient.department}
                  </td>
                  <td className="px-6 py-4 text-slate-500">
                    {patient.doctor}
                  </td>
                  <td className="px-6 py-4">
                    <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700">
                      {patient.status}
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
