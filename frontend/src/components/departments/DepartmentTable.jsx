
import { Building2, Pencil, Power } from "lucide-react";

function DepartmentTable({
  departments = [],
  onEdit,
  onToggleStatus,
  updatingId,
}) {
  if (departments.length === 0) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center text-center">
        <Building2 size={36} className="text-slate-300" />

        <h3 className="mt-4 text-base font-semibold text-slate-800">
          No departments found
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Add your first department to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[650px] text-left">
        <thead>
          <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-400">
            <th className="px-5 py-4 font-semibold">Department</th>
            <th className="px-5 py-4 font-semibold">Department ID</th>
            <th className="px-5 py-4 font-semibold">Status</th>
            <th className="px-5 py-4 text-right font-semibold">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {departments.map((department) => {
            const isActive = department.status === "ACTIVE";
            const isUpdating = updatingId === department.id;

            return (
              <tr
                key={department.id}
                className="transition-colors hover:bg-slate-50/70"
              >
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                      <Building2 size={18} />
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        {department.name}
                      </p>

                      <p className="mt-0.5 max-w-xs truncate text-xs text-slate-500">
                        {department.description || "No description added"}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-5 py-4">
                  <span className="font-mono text-xs text-slate-500">
                    {department.departmentCode}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                      isActive
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isActive ? "bg-emerald-500" : "bg-slate-400"
                      }`}
                    />
                    {isActive ? "Active" : "Inactive"}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(department)}
                      title="Edit department"
                      className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() => onToggleStatus(department)}
                      title={isActive ? "Deactivate" : "Activate"}
                      className={`rounded-lg p-2 transition disabled:cursor-not-allowed disabled:opacity-50 ${
                        isActive
                          ? "text-rose-500 hover:bg-rose-50"
                          : "text-emerald-600 hover:bg-emerald-50"
                      }`}
                    >
                      <Power size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default DepartmentTable;
