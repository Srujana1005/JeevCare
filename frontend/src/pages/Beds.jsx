
import { useEffect, useMemo, useState } from "react";
import {
  BedDouble,
  Plus,
  RefreshCw,
  Search,
  Building2,
  CheckCircle2,
  X,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";

import {
  getAllBeds,
  createBeds,
  updateBedStatus,
} from "../services/bedService";
import { getActiveWards } from "../services/wardService";

const NEW_ROOM = "__NEW_ROOM__";

const STATUS_OPTIONS = [
  "AVAILABLE",
  "CLEANING",
  "MAINTENANCE",
];

function Beds() {
  const [beds, setBeds] = useState([]);
  const [wards, setWards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedWard, setSelectedWard] = useState("ALL");

  const [formData, setFormData] = useState({
    wardId: "",
    roomSelection: "",
    newRoomNumber: "",
    bedCount: "",
  });

  const loadData = async () => {
    try {
      setLoading(true);

      const [bedResponse, wardResponse] = await Promise.all([
        getAllBeds(),
        getActiveWards(),
      ]);

      setBeds(bedResponse.data || []);
      setWards(wardResponse.data || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to load beds and wards."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const roomsForSelectedWard = useMemo(() => {
    if (!formData.wardId) return [];

    return [
      ...new Set(
        beds
          .filter(
            (bed) =>
              String(bed.wardId) === String(formData.wardId)
          )
          .map((bed) => String(bed.roomNumber))
      ),
    ].sort((a, b) =>
      a.localeCompare(b, undefined, { numeric: true })
    );
  }, [beds, formData.wardId]);

  const filteredBeds = useMemo(() => {
    return beds.filter((bed) => {
      const matchesWard =
        selectedWard === "ALL" ||
        String(bed.wardId) === selectedWard;

      const searchText = search.toLowerCase();

      const matchesSearch =
        (bed.bedCode || "").toLowerCase().includes(searchText) ||
        (bed.roomNumber || "").toLowerCase().includes(searchText) ||
        (bed.bedNumber || "").toLowerCase().includes(searchText) ||
        (bed.wardName || "").toLowerCase().includes(searchText);

      return matchesWard && matchesSearch;
    });
  }, [beds, selectedWard, search]);

  const availableCount = beds.filter(
    (bed) => bed.status === "AVAILABLE"
  ).length;

  const occupiedCount = beds.filter(
    (bed) => bed.status === "OCCUPIED"
  ).length;

  const cleaningCount = beds.filter(
    (bed) => bed.status === "CLEANING"
  ).length;

  const maintenanceCount = beds.filter(
    (bed) => bed.status === "MAINTENANCE"
  ).length;

  const resetForm = () => {
    setFormData({
      wardId: "",
      roomSelection: "",
      newRoomNumber: "",
      bedCount: "",
    });
  };

  const closeForm = () => {
    if (saving) return;
    setShowForm(false);
    resetForm();
  };

  const handleWardChange = (event) => {
    setFormData({
      wardId: event.target.value,
      roomSelection: "",
      newRoomNumber: "",
      bedCount: "",
    });
  };

  const handleRoomChange = (event) => {
    setFormData((previous) => ({
      ...previous,
      roomSelection: event.target.value,
      newRoomNumber: "",
      bedCount: "",
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const roomNumber =
      formData.roomSelection === NEW_ROOM
        ? formData.newRoomNumber.trim()
        : formData.roomSelection;

    const bedCount = Number(formData.bedCount);

    if (!formData.wardId || !roomNumber) {
      toast.error("Please select a ward and room.");
      return;
    }

    if (
      formData.roomSelection === NEW_ROOM &&
      roomsForSelectedWard.some(
        (room) => room.toLowerCase() === roomNumber.toLowerCase()
      )
    ) {
      toast.error(
        "This room already exists. Select it from the room list instead."
      );
      return;
    }

    if (
      !Number.isInteger(bedCount) ||
      bedCount <= 0
    ) {
      toast.error("Enter a valid positive number of beds.");
      return;
    }

    try {
      setSaving(true);

      const response = await createBeds({
        wardId: Number(formData.wardId),
        roomNumber,
        bedCount,
      });

      const createdCount = response.data?.length ?? bedCount;

      toast.success(
        `${createdCount} bed(s) added to Room ${roomNumber}.`
      );

      setShowForm(false);
      resetForm();

      await loadData();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to add beds. Please check the room and bed details."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (bedId, newStatus) => {
    try {
      await updateBedStatus(bedId, newStatus);

      toast.success("Bed status updated successfully.");

      await loadData();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to update bed status."
      );
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "AVAILABLE":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "OCCUPIED":
        return "bg-rose-50 text-rose-700 border-rose-200";
      case "CLEANING":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "MAINTENANCE":
        return "bg-slate-100 text-slate-600 border-slate-200";
      default:
        return "bg-slate-100 text-slate-600 border-slate-200";
    }
  };

  const groupedBeds = useMemo(() => {
    const groups = {};

    filteredBeds.forEach((bed) => {
      const key = `${bed.wardId}-${bed.roomNumber}`;

      if (!groups[key]) {
        groups[key] = {
          wardName: bed.wardName,
          roomNumber: bed.roomNumber,
          beds: [],
        };
      }

      groups[key].beds.push(bed);
    });

    return Object.entries(groups).sort((a, b) => {
      const wardCompare = (a[1].wardName || "").localeCompare(
        b[1].wardName || ""
      );

      if (wardCompare !== 0) return wardCompare;

      return String(a[1].roomNumber).localeCompare(
        String(b[1].roomNumber),
        undefined,
        { numeric: true }
      );
    });
  }, [filteredBeds]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Bed Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage ward rooms, beds and their availability.
          </p>
        </div>

        <button
          onClick={() => setShowForm(true)}
          className="flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800"
        >
          <Plus size={18} />
          Add Beds
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          {
            label: "Total Beds",
            value: beds.length,
            icon: BedDouble,
            color: "text-slate-700",
          },
          {
            label: "Available",
            value: availableCount,
            icon: CheckCircle2,
            color: "text-emerald-600",
          },
          {
            label: "Occupied",
            value: occupiedCount,
            icon: Building2,
            color: "text-rose-600",
          },
          {
            label: "Cleaning",
            value: cleaningCount,
            icon: RefreshCw,
            color: "text-amber-600",
          },
          {
            label: "Maintenance",
            value: maintenanceCount,
            icon: Wrench,
            color: "text-slate-600",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {item.label}
                </p>
                <Icon size={20} className={item.color} />
              </div>

              <p className="mt-3 text-3xl font-bold text-slate-900">
                {item.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Search and Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-3 top-3 text-slate-400"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search ward, room or bed..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-teal-600"
            />
          </div>

          <select
            value={selectedWard}
            onChange={(event) =>
              setSelectedWard(event.target.value)
            }
            className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-600"
          >
            <option value="ALL">All wards</option>

            {wards.map((ward) => (
              <option key={ward.id} value={ward.id}>
                {ward.wardName || ward.name}
              </option>
            ))}
          </select>

          <button
            onClick={loadData}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>

      {/* Room and Bed Display */}
      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          Loading beds...
        </div>
      ) : groupedBeds.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <BedDouble
            size={38}
            className="mx-auto text-slate-300"
          />

          <h3 className="mt-4 font-semibold text-slate-800">
            No beds found
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Add beds to your wards to manage room availability.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {groupedBeds.map(([key, room]) => {
            const occupied = room.beds.filter(
              (bed) => bed.status === "OCCUPIED"
            ).length;

            const available = room.beds.filter(
              (bed) => bed.status === "AVAILABLE"
            ).length;

            const cleaning = room.beds.filter(
              (bed) => bed.status === "CLEANING"
            ).length;

            const maintenance = room.beds.filter(
              (bed) => bed.status === "MAINTENANCE"
            ).length;

            return (
              <div
                key={key}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="flex flex-col justify-between gap-3 border-b border-slate-100 bg-slate-50 p-5 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                      {room.wardName}
                    </p>

                    <h3 className="mt-1 text-lg font-bold text-slate-900">
                      Room {room.roomNumber}
                    </h3>
                  </div>

                  <div className="flex flex-wrap gap-2 text-xs font-medium">
                    <span className="rounded-lg bg-white px-3 py-2 text-slate-600">
                      Total: {room.beds.length}
                    </span>

                    <span className="rounded-lg bg-emerald-50 px-3 py-2 text-emerald-700">
                      Available: {available}
                    </span>

                    <span className="rounded-lg bg-rose-50 px-3 py-2 text-rose-700">
                      Occupied: {occupied}
                    </span>

                    <span className="rounded-lg bg-amber-50 px-3 py-2 text-amber-700">
                      Cleaning: {cleaning}
                    </span>

                    <span className="rounded-lg bg-slate-200 px-3 py-2 text-slate-700">
                      Maintenance: {maintenance}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3">
                  {room.beds
                    .slice()
                    .sort((a, b) =>
                      String(a.bedNumber).localeCompare(
                        String(b.bedNumber),
                        undefined,
                        { numeric: true }
                      )
                    )
                    .map((bed) => (
                      <div
                        key={bed.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-4"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="rounded-lg bg-teal-50 p-2 text-teal-700">
                            <BedDouble size={20} />
                          </div>

                          <div className="min-w-0">
                            <p className="font-semibold text-slate-800">
                              Bed {bed.bedNumber}
                            </p>

                            <p className="truncate text-xs text-slate-500">
                              {bed.bedCode}
                            </p>
                          </div>
                        </div>

                        <div className="shrink-0">
                          {bed.status === "OCCUPIED" ? (
                            <span
                              className={`rounded-full border px-2.5 py-1.5 text-[10px] font-semibold ${getStatusStyle(
                                bed.status
                              )}`}
                            >
                              OCCUPIED
                            </span>
                          ) : (
                            <select
                              value={bed.status}
                              onChange={(event) =>
                                handleStatusChange(
                                  bed.id,
                                  event.target.value
                                )
                              }
                              className={`max-w-[125px] rounded-lg border px-2 py-2 text-[10px] font-semibold outline-none ${getStatusStyle(
                                bed.status
                              )}`}
                            >
                              {STATUS_OPTIONS.map((status) => (
                                <option
                                  key={status}
                                  value={status}
                                >
                                  {status}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Beds Modal */}
      {showForm && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                  Bed configuration
                </p>

                <h2 className="mt-1 text-xl font-bold text-slate-900">
                  Add Beds to Room
                </h2>
              </div>

              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 disabled:opacity-50"
              >
                <X size={19} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-5 p-6"
            >
              {/* Ward */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  1. Select Ward
                </label>

                <select
                  value={formData.wardId}
                  onChange={handleWardChange}
                  required
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-600"
                >
                  <option value="">Choose ward</option>

                  {wards.map((ward) => (
                    <option key={ward.id} value={ward.id}>
                      {ward.wardName || ward.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Room */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  2. Select Room
                </label>

                <select
                  value={formData.roomSelection}
                  onChange={handleRoomChange}
                  disabled={!formData.wardId}
                  required
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-600 disabled:bg-slate-50"
                >
                  <option value="">Choose a room</option>

                  {roomsForSelectedWard.map((room) => (
                    <option key={room} value={room}>
                      Room {room}
                    </option>
                  ))}

                  <option value={NEW_ROOM}>
                    + Create new room
                  </option>
                </select>
              </div>

              {/* New Room Number */}
              {formData.roomSelection === NEW_ROOM && (
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    New Room Number
                  </label>

                  <input
                    value={formData.newRoomNumber}
                    onChange={(event) =>
                      setFormData((previous) => ({
                        ...previous,
                        newRoomNumber: event.target.value,
                      }))
                    }
                    placeholder="e.g. 104"
                    maxLength={50}
                    required
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-600"
                  />
                </div>
              )}

              {/* Bed Count */}
              {formData.roomSelection && (
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    3. Number of Beds to Add
                  </label>

                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={formData.bedCount}
                    onChange={(event) =>
                      setFormData((previous) => ({
                        ...previous,
                        bedCount: event.target.value,
                      }))
                    }
                    placeholder="e.g. 30"
                    required
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-600"
                  />

                  <p className="mt-2 text-xs text-slate-500">
                    Beds will be numbered automatically. Existing
                    bed numbers will not be duplicated.
                  </p>
                </div>
              )}

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    saving ||
                    !formData.roomSelection ||
                    !formData.bedCount ||
                    (
                      formData.roomSelection === NEW_ROOM &&
                      !formData.newRoomNumber.trim()
                    )
                  }
                  className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Please Wait..." : "Create Beds"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Beds;
