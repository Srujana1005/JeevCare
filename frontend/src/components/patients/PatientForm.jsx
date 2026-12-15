
import { useState } from "react";
import { X } from "lucide-react";

const initialForm = {
  name: "",
  age: "",
  gender: "",
  ward: "",
  department: "",
  doctor: "",
  admissionDate: new Date().toISOString().split("T")[0],
};

function PatientForm({ patient, onSubmit, onClose }) {
  const [form, setForm] = useState(() => ({
    ...initialForm,
    ...(patient || {}),
    age: patient?.age?.toString() || "",
    admissionDate:
      patient?.admissionDate || initialForm.admissionDate,
  }));

  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (Number(form.age) < 0 || Number(form.age) > 120) {
      setError("Age must be between 0 and 120.");
      return;
    }

    setError("");
    onSubmit?.({
      ...form,
      age: Number(form.age),
    });
  };

  const fields = [
    { name: "name", label: "Patient name", placeholder: "Enter full name" },
    { name: "age", label: "Age", placeholder: "Enter age", type: "number" },
    { name: "ward", label: "Ward", placeholder: "Enter ward" },
    { name: "department", label: "Department", placeholder: "Enter department" },
    { name: "doctor", label: "Doctor", placeholder: "Enter doctor name" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {patient ? "Edit patient" : "Register new patient"}
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Enter the patient's admission details.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close form"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {fields.map((field) => (
            <div key={field.name}>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                {field.label}
              </label>

              <input
                required
                name={field.name}
                type={field.type || "text"}
                min={field.type === "number" ? 0 : undefined}
                max={field.type === "number" ? 120 : undefined}
                value={form[field.name]}
                onChange={handleChange}
                placeholder={field.placeholder}
                className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
              />
            </div>
          ))}

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Gender
            </label>

            <select
              required
              name="gender"
              value={form.gender}
              onChange={handleChange}
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            >
              <option value="">Select gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Admission date
            </label>

            <input
              required
              type="date"
              name="admissionDate"
              max={initialForm.admissionDate}
              value={form.admissionDate}
              onChange={handleChange}
              className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            />
          </div>

          {error && (
            <p className="text-sm text-red-600">{error}</p>
          )}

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
              className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
            >
              {patient ? "Save changes" : "Register patient"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default PatientForm;
