
import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Stethoscope,
  Pencil,
  UserCheck,
  UserX,
  Loader2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  getAllDoctors,
  createDoctor,
  updateDoctor,
  updateDoctorStatus,
} from "../services/doctorService";
import { getActiveDepartments } from "../services/departmentService";

const emptyForm = {
  name: "",
  specialization: "",
  departmentId: "",
};

export default function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [doctorRes, departmentRes] = await Promise.all([
        getAllDoctors(),
        getActiveDepartments(),
      ]);
      setDoctors(doctorRes.data || []);
      setDepartments(departmentRes.data || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to load doctors."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredDoctors = useMemo(() => {
    return doctors.filter((doctor) => {
      const query = search.toLowerCase();

      const matchesSearch =
        doctor.name?.toLowerCase().includes(query) ||
        doctor.doctorCode?.toLowerCase().includes(query) ||
        doctor.specialization?.toLowerCase().includes(query);

      const matchesDepartment =
        departmentFilter === "ALL" ||
        String(doctor.departmentId) === departmentFilter;

      const matchesStatus =
        statusFilter === "ALL" || doctor.status === statusFilter;

      return matchesSearch && matchesDepartment && matchesStatus;
    });
  }, [doctors, search, departmentFilter, statusFilter]);

  const openAddModal = () => {
    setEditingDoctor(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEditModal = (doctor) => {
    setEditingDoctor(doctor);
    setForm({
      name: doctor.name || "",
      specialization: doctor.specialization || "",
      departmentId: String(doctor.departmentId || ""),
    });
    setModalOpen(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.name.trim() || !form.specialization.trim() || !form.departmentId) {
      toast.error("Please complete all required fields.");
      return;
    }

    if (!/^[a-zA-Z .'-]+$/.test(form.name.trim())) {
      toast.error("Doctor name must contain valid letters only.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      specialization: form.specialization.trim(),
      departmentId: Number(form.departmentId),
    };

    try {
      setSaving(true);

      if (editingDoctor) {
        await updateDoctor(editingDoctor.id, payload);
        toast.success("Doctor updated successfully.");
      } else {
        await createDoctor(payload);
        toast.success("Doctor added successfully.");
      }

      setModalOpen(false);
      setForm(emptyForm);
      setEditingDoctor(null);
      await fetchData();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Unable to save doctor."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (doctor) => {
    const nextStatus =
      doctor.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

    const confirmed = window.confirm(
      `${nextStatus === "ACTIVE" ? "Activate" : "Deactivate"} Dr. ${doctor.name}?`
    );

    if (!confirmed) return;

    try {
      await updateDoctorStatus(doctor.id, nextStatus);
      setDoctors((previous) =>
        previous.map((item) =>
          item.id === doctor.id
            ? { ...item, status: nextStatus }
            : item
        )
      );
      toast.success(`Doctor ${nextStatus.toLowerCase()} successfully.`);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to update doctor status."
      );
    }
  };

  const activeCount = doctors.filter(
    (doctor) => doctor.status === "ACTIVE"
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Doctor Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage doctors and their department assignments.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-800"
        >
          <Plus size={18} />
          Add Doctor
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Total Doctors" value={doctors.length} />
        <StatCard label="Active Doctors" value={activeCount} />
        <StatCard label="Inactive Doctors" value={doctors.length - activeCount} />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search doctor..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-teal-600"
            />
          </div>

          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-600"
          >
            <option value="ALL">All Departments</option>
            {departments.map((department) => (
              <option key={department.id} value={department.id}>
                {department.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-600"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="font-semibold text-slate-800">Doctors</h2>
          <span className="text-sm text-slate-500">
            {filteredDoctors.length} records
          </span>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="animate-spin text-teal-700" size={28} />
          </div>
        ) : filteredDoctors.length === 0 ? (
          <div className="py-16 text-center">
            <Stethoscope className="mx-auto text-slate-300" size={36} />
            <p className="mt-3 font-medium text-slate-700">
              No doctors found
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-4">Doctor</th>
                  <th className="px-5 py-4">Specialization</th>
                  <th className="px-5 py-4">Department</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDoctors.map((doctor) => (
                  <tr key={doctor.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">
                        {doctor.name}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {doctor.doctorCode}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {doctor.specialization}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {doctor.departmentName}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          doctor.status === "ACTIVE"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {doctor.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEditModal(doctor)}
                          title="Edit doctor"
                          className="rounded-lg p-2 text-slate-500 hover:bg-teal-50 hover:text-teal-700"
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          onClick={() => handleStatusChange(doctor)}
                          title={
                            doctor.status === "ACTIVE"
                              ? "Deactivate doctor"
                              : "Activate doctor"
                          }
                          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                        >
                          {doctor.status === "ACTIVE" ? (
                            <UserX size={17} />
                          ) : (
                            <UserCheck size={17} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingDoctor ? "Edit Doctor" : "Add Doctor"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Enter the doctor details below.
                </p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                aria-label="Close form"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Doctor Name *
                </label>
                <input
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  maxLength={100}
                  placeholder="Enter doctor name"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-600"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Specialization *
                </label>
                <input
                  value={form.specialization}
                  onChange={(e) =>
                    setForm({ ...form, specialization: e.target.value })
                  }
                  maxLength={100}
                  placeholder="e.g. Cardiologist"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-600"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Department *
                </label>
                <select
                  value={form.departmentId}
                  onChange={(e) =>
                    setForm({ ...form, departmentId: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-600"
                  required
                >
                  <option value="">Select department</option>
                  {departments.map((department) => (
                    <option key={department.id} value={department.id}>
                      {department.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
                >
                  {saving && <Loader2 size={16} className="animate-spin" />}
                  {saving
                    ? "Please Wait..."
                    : editingDoctor
                      ? "Save Changes"
                      : "Add Doctor"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
    </div>
  );
}
