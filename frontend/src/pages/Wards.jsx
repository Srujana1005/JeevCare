
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, BedDouble, Search } from "lucide-react";

import { useWards } from "../hooks/useWards";
import useDepartments from "../hooks/userDepartments.js";
import WardTable from "../components/wards/WardTable";
import WardForm from "../components/wards/WardForm";

function Wards() {
  const {
    wards,
    loading,
    fetchWards,
    addWard,
    editWard,
    changeWardStatus,
  } = useWards();

  const {
    departments,
    fetchDepartments,
  } = useDepartments();

  const [showForm, setShowForm] = useState(false);
  const [selectedWard, setSelectedWard] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchWards().catch(() => {
      toast.error("Unable to load wards.");
    });

    fetchDepartments().catch(() => {
      toast.error("Unable to load departments.");
    });
  }, [fetchWards, fetchDepartments]);

  const handleOpenCreate = () => {
    setSelectedWard(null);
    setShowForm(true);
  };

  const handleEdit = (ward) => {
    setSelectedWard(ward);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    if (submitting) return;

    setShowForm(false);
    setSelectedWard(null);
  };

  const handleSubmit = async (formData) => {
    try {
      setSubmitting(true);

      if (selectedWard) {
        await editWard(selectedWard.id, formData);
        toast.success("Ward updated successfully.");
      } else {
        await addWard(formData);
        toast.success("Ward registered successfully.");
      }

      setShowForm(false);
      setSelectedWard(null);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        error.message ||
        "Unable to save ward."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (ward) => {
    const nextStatus =
      ward.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

    const confirmed = window.confirm(
      `${nextStatus === "INACTIVE" ? "Deactivate" : "Activate"} ${ward.wardName}?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(ward.id);

      await changeWardStatus(ward.id, nextStatus);

      toast.success(
        `${ward.wardName} ${
          nextStatus === "ACTIVE" ? "activated" : "deactivated"
        } successfully.`
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        error.message ||
        "Unable to update ward status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredWards = wards.filter((ward) => {
    const query = search.toLowerCase();

    return (
      ward.wardName?.toLowerCase().includes(query) ||
      ward.wardNumber?.toLowerCase().includes(query) ||
      ward.wardCode?.toLowerCase().includes(query) ||
      ward.wardType?.toLowerCase().includes(query) ||
      ward.departmentName?.toLowerCase().includes(query) ||
      ward.department?.name?.toLowerCase().includes(query)
    );
  });

  const activeCount = wards.filter(
    (ward) => ward.status === "ACTIVE"
  ).length;

  const inactiveCount = wards.length - activeCount;

  const totalCapacity = wards.reduce(
    (total, ward) => total + (Number(ward.totalCapacity) || 0),
    0
  );

  const occupiedBeds = wards.reduce(
    (total, ward) => total + (Number(ward.occupiedBeds) || 0),
    0
  );

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <span>Workspace</span>
            <span>/</span>
            <span className="text-teal-700">Wards</span>
          </div>

          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
            Ward Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Configure hospital wards, capacity, and availability.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
        >
          <Plus size={18} />
          Register Ward
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Total Wards
            </p>
            <BedDouble size={19} className="text-teal-700" />
          </div>

          <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
            {wards.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <p className="text-sm font-medium text-slate-500">
            Active Wards
          </p>

          <p className="mt-3 text-3xl font-semibold tracking-tight text-emerald-600">
            {activeCount}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <p className="text-sm font-medium text-slate-500">
            Total Bed Capacity
          </p>

          <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
            {totalCapacity}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <p className="text-sm font-medium text-slate-500">
            Occupied Beds
          </p>

          <p className="mt-3 text-3xl font-semibold tracking-tight text-amber-600">
            {occupiedBeds}
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              All Wards
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              View and manage registered hospital wards.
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
              placeholder="Search wards..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
            />
          </div>
        </div>

        {loading && wards.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            Loading wards...
          </div>
        ) : (
          <WardTable
            wards={filteredWards}
            onEdit={handleEdit}
            onToggleStatus={handleToggleStatus}
            updatingId={updatingId}
          />
        )}

        <div className="border-t border-slate-100 px-5 py-4">
          <p className="text-xs text-slate-400">
            Showing {filteredWards.length} of {wards.length} wards
            {" · "}
            {inactiveCount} inactive
          </p>
        </div>
      </div>

      {showForm && (
        <WardForm
          ward={selectedWard}
          departments={departments}
          onClose={handleCloseForm}
          onSubmit={handleSubmit}
          submitting={submitting}
        />
      )}
    </div>
  );
}

export default Wards;
