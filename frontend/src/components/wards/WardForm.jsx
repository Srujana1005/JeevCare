
import { useEffect, useState } from "react";
import { X } from "lucide-react";

const WARD_TYPES = [
  "GENERAL",
  "SEMI_PRIVATE",
  "PRIVATE",
  "DELUXE",
  "ISOLATION",
  "ICU",
  "HDU",
  "EMERGENCY",
  "MATERNITY",
  "PEDIATRIC",
  "NICU",
  "PICU",
  "CCU",
  "OTHER",
];

function WardForm({
  ward,
  departments = [],
  onClose,
  onSubmit,
  submitting,
}) {
  const [formData, setFormData] = useState({
    wardNumber: "",
    wardName: "",
    wardType: "GENERAL",
    departmentId: "",
    floor: "",
    baseDailyRate: "",
    totalCapacity: "",
  });

  const [formError, setFormError] = useState("");

  const isEditing = Boolean(ward);

  useEffect(() => {
    const departmentId =
      ward?.departmentId ??
      ward?.department?.id ??
      "";

    setFormData({
      wardNumber: ward?.wardNumber ?? "",
      wardName: ward?.wardName ?? "",
      wardType: ward?.wardType ?? "GENERAL",
      departmentId: departmentId.toString(),
      floor: ward?.floor ?? "",
      baseDailyRate: ward?.baseDailyRate ?? "",
      totalCapacity: ward?.totalCapacity ?? "",
    });

    setFormError("");
  }, [ward]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const wardNumber = formData.wardNumber.trim();
    const wardName = formData.wardName.trim();
    const totalCapacity = Number(formData.totalCapacity);

    const baseDailyRate =
      formData.baseDailyRate === ""
        ? null
        : Number(formData.baseDailyRate);

    if (!wardNumber || !wardName || !formData.wardType) {
      setFormError("Please complete all required fields.");
      return;
    }

    if (!Number.isInteger(totalCapacity) || totalCapacity <= 0) {
      setFormError("Total bed capacity must be a positive whole number.");
      return;
    }

    if (
      baseDailyRate !== null &&
      (!Number.isFinite(baseDailyRate) || baseDailyRate < 0)
    ) {
      setFormError("Daily rate must be a valid non-negative amount.");
      return;
    }

    setFormError("");

    onSubmit({
      wardNumber,
      wardName,
      wardType: formData.wardType,
      departmentId: formData.departmentId
        ? Number(formData.departmentId)
        : null,
      floor: formData.floor.trim() || null,
      baseDailyRate,
      totalCapacity,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {isEditing ? "Edit Ward" : "Register Ward"}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {isEditing
                ? "Update the ward's configuration."
                : "Configure a physical ward in your hospital."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Ward Number <span className="text-rose-500">*</span>
              </label>

              <input
                type="text"
                name="wardNumber"
                value={formData.wardNumber}
                onChange={handleChange}
                placeholder="e.g. W-101"
                maxLength={50}
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Ward Name <span className="text-rose-500">*</span>
              </label>

              <input
                type="text"
                name="wardName"
                value={formData.wardName}
                onChange={handleChange}
                placeholder="e.g. General Ward"
                maxLength={100}
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Ward Type <span className="text-rose-500">*</span>
              </label>

              <select
                name="wardType"
                value={formData.wardType}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
              >
                {WARD_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type.replaceAll("_", " ")}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Department
              </label>

              <select
                name="departmentId"
                value={formData.departmentId}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
              >
                <option value="">General / No department</option>

                {departments.map((department) => (
                  <option
                    key={department.id}
                    value={String(department.id)}
                  >
                    {department.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Floor
              </label>

              <input
                type="text"
                name="floor"
                value={formData.floor}
                onChange={handleChange}
                placeholder="e.g. Ground Floor"
                maxLength={50}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Total Bed Capacity <span className="text-rose-500">*</span>
              </label>

              <input
                type="number"
                name="totalCapacity"
                value={formData.totalCapacity}
                onChange={handleChange}
                placeholder="e.g. 20"
                min="1"
                step="1"
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Base Daily Rate
              </label>

              <input
                type="number"
                name="baseDailyRate"
                value={formData.baseDailyRate}
                onChange={handleChange}
                placeholder="e.g. 1500"
                min="0"
                step="0.01"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
              />

              <p className="mt-1 text-xs text-slate-400">
                Optional. Enter the base accommodation charge per day.
              </p>
            </div>
          </div>

          {formError && (
            <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">
              {formError}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? "Please Wait..."
                : isEditing
                  ? "Save Changes"
                  : "Register Ward"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default WardForm;
