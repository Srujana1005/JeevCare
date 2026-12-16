
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { getAllWards } from "../../services/wardService";

const WARD_CATEGORIES = [
  { name: "General Ward", type: "Basic Inpatient / Multi-bed Care" },
  { name: "Emergency / Casualty Ward", type: "Acute Trauma & Triage Care" },
  { name: "Intensive Care Unit (ICU)", type: "Critical / Life-Support Care" },
  { name: "Intensive Coronary Care Unit (ICCU / CCU)", type: "Critical Cardiac Care" },
  { name: "Neonatal Intensive Care Unit (NICU)", type: "Critical Newborn Care" },
  { name: "Pediatric Intensive Care Unit (PICU)", type: "Critical Child Care" },
  { name: "High Dependency Unit (HDU)", type: "Step-Down / Intermediate Care" },
  { name: "Medical Ward", type: "General Non-Surgical Specialty Care" },
  { name: "Surgical Ward", type: "Pre- & Post-Surgery Specialty Care" },
  { name: "Post-Operative (Recovery) Ward", type: "Immediate Post-Anesthesia Monitoring" },
  { name: "Maternity / Obstetrics & Gynecology Ward", type: "Maternal, Labor & Women's Health" },
  { name: "Pediatric Ward", type: "General Child & Adolescent Care" },
  { name: "Orthopedic Ward", type: "Bone, Joint & Trauma Specialty Care" },
  { name: "Cardiology Ward", type: "Heart & Vascular Specialty Care" },
  { name: "Neurology / Neurosurgery Ward", type: "Brain & Nervous System Care" },
  { name: "Oncology Ward", type: "Cancer Treatment & Monitoring" },
  { name: "Nephrology / Dialysis Ward", type: "Kidney & Renal Care" },
  { name: "Burns Ward", type: "Specialized Burn & Wound Care" },
  { name: "Isolation / Infectious Disease Ward", type: "Contagion Control / Quarantined Care" },
  { name: "Psychiatric / Mental Health Ward", type: "Behavioral & Mental Health Care" },
  { name: "Geriatric Ward", type: "Elderly / Age-Related Care" },
  { name: "Palliative Care / Hospice Ward", type: "End-of-Life & Comfort Care" },
];

const LEGACY_WARDS = [
  "Dermatology Ward",
  "ENT Ward",
  "Gynecology Ward",
  "Neurology Ward",
];

function WardForm({ ward, departments = [], onClose, onSubmit, submitting }) {
  const [formData, setFormData] = useState({
    wardNumber: "",
    wardName: "",
    wardType: "GENERAL",
    departmentId: "",
    floor: "",
    baseDailyRate: "",
  });

  const [formError, setFormError] = useState("");
  const [checkingWardNumber, setCheckingWardNumber] = useState(false);

  const isEditing = Boolean(ward);

  useEffect(() => {
    setFormData({
      wardNumber: ward?.wardNumber ?? "",
      wardName: ward?.wardName ?? "",
      wardType: ward?.wardType ?? "GENERAL",
      departmentId: String(ward?.departmentId ?? ward?.department?.id ?? ""),
      floor: ward?.floor ?? "",
      baseDailyRate: ward?.baseDailyRate ?? "",
    });

    setFormError("");
  }, [ward]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "wardName"
        ? {
            wardType:
              WARD_CATEGORIES.find((item) => item.name === value)?.type ??
              previous.wardType,
          }
        : {}),
    }));

    if (name === "wardNumber") {
      setFormError("");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const wardNumber = formData.wardNumber.trim();
    const wardName = formData.wardName.trim();

    const baseDailyRate =
      formData.baseDailyRate === ""
        ? null
        : Number(formData.baseDailyRate);

    if (!wardNumber || !wardName || !formData.wardType) {
      setFormError("Please complete all required fields.");
      return;
    }

    if (
      baseDailyRate !== null &&
      (!Number.isFinite(baseDailyRate) || baseDailyRate < 0)
    ) {
      setFormError("Daily rate must be a valid non-negative amount.");
      return;
    }

    try {
      setCheckingWardNumber(true);
      setFormError("");

      const response = await getAllWards();

      const wards = Array.isArray(response.data)
        ? response.data
        : response.data?.data || [];

      const isDuplicate = wards.some(
        (item) =>
          item.wardNumber?.trim().toLowerCase() ===
            wardNumber.toLowerCase() &&
          String(item.id) !== String(ward?.id)
      );

      if (isDuplicate) {
        setFormError(
          "This ward number already exists. Please enter a unique ward number."
        );
        return;
      }

      onSubmit({
        wardNumber,
        wardName,
        wardType: formData.wardType,
        departmentId: formData.departmentId
          ? Number(formData.departmentId)
          : null,
        floor: formData.floor.trim() || null,
        baseDailyRate,
      });
    } catch (error) {
      console.error("Ward number validation failed:", error);
      setFormError(
        "Unable to verify ward number. Please try again."
      );
    } finally {
      setCheckingWardNumber(false);
    }
  };

  const isLegacyWard =
    formData.wardName &&
    !WARD_CATEGORIES.some((item) => item.name === formData.wardName);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {isEditing ? "Edit Ward" : "Register Ward"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Configure an inpatient ward in your hospital.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting || checkingWardNumber}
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
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Ward Name <span className="text-rose-500">*</span>
              </label>
              <select
                name="wardName"
                value={formData.wardName}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
              >
                <option value="">Select ward category</option>

                {isLegacyWard && (
                  <option value={formData.wardName}>
                    {formData.wardName} (Existing)
                  </option>
                )}

                {WARD_CATEGORIES.map((item) => (
                  <option key={item.name} value={item.name}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Ward Type
              </label>
              <input
                type="text"
                value={formData.wardType}
                readOnly
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600"
              />
              <p className="mt-1 text-xs text-slate-400">
                Automatically determined by ward category.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Department
              </label>
              <select
                name="departmentId"
                value={formData.departmentId}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
              >
                <option value="">No specific department</option>
                {departments.map((department) => (
                  <option key={department.id} value={String(department.id)}>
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
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
              />
            </div>

            <div>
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
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
              />
            </div>
          </div>

          <div className="rounded-xl bg-teal-50 px-4 py-3">
            <p className="text-sm text-teal-800">
              Rooms and beds are managed separately through Bed Management.
              Department association is optional.
            </p>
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
              disabled={submitting || checkingWardNumber}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting || checkingWardNumber}
              className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {checkingWardNumber
                ? "Checking..."
                : submitting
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
