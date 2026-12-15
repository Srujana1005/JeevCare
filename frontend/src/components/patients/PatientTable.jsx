
import {
  Eye,
  Pencil,
  Trash2,
  LogIn,
  LogOut,
} from "lucide-react";

function PatientTable({
  patients = [],
  onView,
  onEdit,
  onDelete,
  onReadmit,
  onDischarge,
}) {
  if (patients.length === 0) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-5 text-center">
        <p className="font-semibold text-slate-800">
          No patients found
        </p>
        <p className="mt-2 text-sm text-slate-400">
          Try changing your search or filter.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
            <tr>
              <th className="px-5 py-4">Patient</th>
              <th className="px-5 py-4">Age / Gender</th>
              <th className="px-5 py-4">Department</th>
              <th className="px-5 py-4">Doctor</th>
              <th className="px-5 py-4">Ward</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {patients.map((patient) => {
              const admitted = patient.status === "ADMITTED";

              return (
                <tr
                  key={patient.id}
                  className="hover:bg-slate-50/70"
                >
                  <td className="px-5 py-4 font-medium text-slate-800">
                    <div>{patient.name}</div>
                    <p className="mt-1 text-xs text-slate-400">
                      {patient.patientCode}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-slate-500">
                    {patient.age} / {patient.gender}
                  </td>

                  <td className="px-5 py-4 text-slate-500">
                    {patient.department}
                  </td>

                  <td className="px-5 py-4 text-slate-500">
                    {patient.doctor}
                  </td>

                  <td className="px-5 py-4 text-slate-500">
                    {patient.ward}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        admitted
                          ? "bg-teal-50 text-teal-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {patient.status}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onView?.(patient)}
                        title="View patient"
                        className="rounded-lg p-2 text-slate-400 hover:bg-teal-50 hover:text-teal-700"
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        type="button"
                        onClick={() => onEdit?.(patient)}
                        title="Edit patient"
                        className="rounded-lg p-2 text-slate-400 hover:bg-blue-50 hover:text-blue-700"
                      >
                        <Pencil size={16} />
                      </button>

                      {admitted ? (
                        <button
                          type="button"
                          onClick={() => onDischarge?.(patient)}
                          title="Discharge patient"
                          className="rounded-lg p-2 text-amber-600 hover:bg-amber-50"
                        >
                          <LogOut size={16} />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onReadmit?.(patient)}
                          title="Readmit patient"
                          className="rounded-lg p-2 text-teal-700 hover:bg-teal-50"
                        >
                          <LogIn size={16} />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onDelete?.(patient)}
                        title="Delete patient"
                        className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default PatientTable;
