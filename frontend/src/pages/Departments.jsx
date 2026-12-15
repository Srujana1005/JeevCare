
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Building2, Search } from "lucide-react";

import useDepartments from "../hooks/userDepartments.js";
import DepartmentTable from "../components/departments/DepartmentTable";
import DepartmentForm from "../components/departments/DepartmentForm";

function Departments() {
  const {
    departments,
    loading,
    fetchDepartments,
    addDepartment,
    editDepartment,
    changeDepartmentStatus,
  } = useDepartments();

  const [showForm, setShowForm] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchDepartments().catch(() => {
      toast.error("Unable to load departments.");
    });
  }, [fetchDepartments]);

  const handleOpenCreate = () => {
    setSelectedDepartment(null);
    setShowForm(true);
  };

  const handleEdit = (department) => {
    setSelectedDepartment(department);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    if (submitting) return;

    setShowForm(false);
    setSelectedDepartment(null);
  };

  const handleSubmit = async (formData) => {
    try {
      setSubmitting(true);

      if (selectedDepartment) {
        await editDepartment(selectedDepartment.id, formData);
        toast.success("Department updated successfully.");
      } else {
        await addDepartment(formData);
        toast.success("Department created successfully.");
      }

      setShowForm(false);
      setSelectedDepartment(null);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Unable to save department."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (department) => {
    const nextStatus =
      department.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

    const confirmed = window.confirm(
      `${nextStatus === "INACTIVE" ? "Deactivate" : "Activate"} ${department.name}?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(department.id);

      await changeDepartmentStatus(department.id, nextStatus);

      toast.success(
        `${department.name} ${nextStatus === "ACTIVE" ? "activated" : "deactivated"} successfully.`
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Unable to update department status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredDepartments = departments.filter((department) => {
    const query = search.toLowerCase();

    return (
      department.name.toLowerCase().includes(query) ||
      department.departmentCode.toLowerCase().includes(query)
    );
  });

  const activeCount = departments.filter(
    (department) => department.status === "ACTIVE"
  ).length;

  const inactiveCount = departments.length - activeCount;

  return (
      <div className="space-y-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <span>Workspace</span>
              <span>/</span>
              <span className="text-teal-700">Departments</span>
            </div>

            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
              Department Management
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage hospital departments and their availability.
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
          >
            <Plus size={18} />
            Add Department
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Total Departments
              </p>
              <Building2 size={19} className="text-teal-700" />
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
              {departments.length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <p className="text-sm font-medium text-slate-500">
              Active Departments
            </p>
            <p className="mt-3 text-3xl font-semibold tracking-tight text-emerald-600">
              {activeCount}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <p className="text-sm font-medium text-slate-500">
              Inactive Departments
            </p>
            <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-500">
              {inactiveCount}
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                All Departments
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                View and manage your hospital departments.
              </p>
            </div>

            <div className="relative w-full sm:max-w-xs">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search departments..."
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
              />
            </div>
          </div>

          {loading && departments.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500">
              Loading departments...
            </div>
          ) : (
            <DepartmentTable
              departments={filteredDepartments}
              onEdit={handleEdit}
              onToggleStatus={handleToggleStatus}
              updatingId={updatingId}
            />
          )}

          <div className="border-t border-slate-100 px-5 py-4">
            <p className="text-xs text-slate-400">
              Showing {filteredDepartments.length} of {departments.length} departments
            </p>
          </div>
        </div>
      

      {showForm && (
        <DepartmentForm
          department={selectedDepartment}
          onClose={handleCloseForm}
          onSubmit={handleSubmit}
          submitting={submitting}
        />
      )}
    </div>
  );
}

export default Departments;
