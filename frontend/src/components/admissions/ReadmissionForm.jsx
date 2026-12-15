
import { useState } from "react";
import { X, UserRoundPlus, BedDouble, Stethoscope } from "lucide-react";
import { toast } from "sonner";

import useAdmissions from "../../hooks/useAdmissions";

function ReadmissionForm({ patient, onClose, onSuccess }) {
  const { admitPatientAgain, loading } = useAdmissions();

  const [formData, setFormData] = useState({
    ward: "",
    department: "",
    doctor: "",
  });

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!patient?.patientCode) {
      toast.error("Patient ID is missing.");
      return;
    }

    try {
      await admitPatientAgain(patient.patientCode, formData);

      toast.success("Patient readmitted successfully.");

      onSuccess?.();
      onClose();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to readmit patient."
      );
    }
  };

  if (!patient) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">

        <div className="flex items-center justify-between border-b border-slate-100 p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
              New admission
            </p>

            <h2 className="mt-1 text-xl font-bold text-slate-900">
              Readmit patient
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">

          <div className="rounded-xl bg-slate-50 p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-teal-50 p-2 text-teal-700">
                <UserRoundPlus size={20} />
              </div>

              <div>
                <p className="font-semibold text-slate-900">
                  {patient.name}
                </p>

                <p className="text-xs text-slate-500">
                  {patient.patientCode}
                </p>
              </div>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Ward
            </label>

            <div className="relative">
              <BedDouble
                size={17}
                className="absolute left-3 top-3 text-slate-400"
              />

              <input
                name="ward"
                value={formData.ward}
                onChange={handleChange}
                placeholder="Enter ward"
                required
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Department
            </label>

            <div className="relative">
              <Stethoscope
                size={17}
                className="absolute left-3 top-3 text-slate-400"
              />

              <input
                name="department"
                value={formData.department}
                onChange={handleChange}
                placeholder="Enter department"
                required
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Doctor
            </label>

            <input
              name="doctor"
              value={formData.doctor}
              onChange={handleChange}
              placeholder="Enter doctor name"
              required
              className="w-full rounded-xl border border-slate-200 py-2.5 px-3 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Please Wait..." : "Confirm Readmission"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

export default ReadmissionForm;
