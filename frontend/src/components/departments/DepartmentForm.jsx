
import { useEffect, useState } from "react";
import { X } from "lucide-react";

function DepartmentForm({
  department,
  onClose,
  onSubmit,
  submitting,
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState("");

  const isEditing = Boolean(department);

  useEffect(() => {
    setName(department?.name || "");
    setDescription(department?.description || "");
    setFormError("");
  }, [department]);

  const handleSubmit = (event) => {
    event.preventDefault();

    const trimmedName = name.trim();

    if (!trimmedName) {
      setFormError("Department name is required.");
      return;
    }

    if (trimmedName.length > 100) {
      setFormError("Department name cannot exceed 100 characters.");
      return;
    }

    if (description.trim().length > 255) {
      setFormError("Description cannot exceed 255 characters.");
      return;
    }

    setFormError("");

    onSubmit({
      name: trimmedName,
      description: description.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {isEditing ? "Edit Department" : "Add Department"}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {isEditing
                ? "Update department information."
                : "Add a new department to your hospital."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Department Name <span className="text-rose-500">*</span>
            </label>

            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Cardiology"
              maxLength={100}
              required
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Description
            </label>

            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Briefly describe this department..."
              maxLength={255}
              rows={4}
              className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
            />

            <p className="mt-1 text-right text-xs text-slate-400">
              {description.length}/255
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
                  : "Create Department"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default DepartmentForm;
