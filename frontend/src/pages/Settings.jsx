
import { useEffect, useState } from "react";
import {
  Building2,
  Bell,
  SlidersHorizontal,
  Save,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { getSettings, updateSettings } from "../services/settingsService";

const defaultSettings = {
  hospitalName: "",
  address: "",
  phone: "",
  email: "",
  notifyPatientRegistration: true,
  notifyAdmission: true,
  notifyDischarge: true,
  notifyReadmission: true,
  notifyBedUpdates: true,
  dateFormat: "dd-MM-yyyy",
  timeFormat: "12-hour",
  recordsPerPage: 10,
};

const notificationOptions = [
  { key: "notifyPatientRegistration", label: "Patient registration", description: "When a new patient is registered." },
  { key: "notifyAdmission", label: "Patient admission", description: "When a patient is admitted." },
  { key: "notifyDischarge", label: "Patient discharge", description: "When a patient is discharged." },
  { key: "notifyReadmission", label: "Patient readmission", description: "When a discharged patient is admitted again." },
  { key: "notifyBedUpdates", label: "Bed updates", description: "When a bed status is changed." },
];

function Settings() {
  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const response = await getSettings();
      setSettings({ ...defaultSettings, ...response.data });
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to load settings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setSettings((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSave = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      const payload = {
        ...settings,
        recordsPerPage: Number(settings.recordsPerPage),
      };

      const response = await updateSettings(payload);
      setSettings({ ...defaultSettings, ...response.data });
      toast.success("Settings saved successfully.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to save settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center gap-2 text-sm text-slate-500">
        <Loader2 className="animate-spin text-teal-700" size={20} />
        Loading settings...
      </div>
    );
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100";

  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-teal-700">System configuration</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Settings
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Manage hospital information and application preferences.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchSettings}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </section>

      <form onSubmit={handleSave} className="space-y-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-teal-50 p-3 text-teal-700">
              <Building2 size={20} />
            </div>
            <div>
              <h2 className="font-semibold text-slate-900">Hospital information</h2>
              <p className="text-sm text-slate-500">Basic hospital contact details.</p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="text-sm font-medium text-slate-700">
              Hospital name
              <input
                name="hospitalName"
                value={settings.hospitalName || ""}
                onChange={handleChange}
                placeholder="Enter hospital name"
                className={inputClass}
              />
            </label>

            <label className="text-sm font-medium text-slate-700">
              Contact number
              <input
                name="phone"
                value={settings.phone || ""}
                onChange={handleChange}
                placeholder="Enter contact number"
                maxLength={10}
                className={inputClass}
              />
            </label>

            <label className="text-sm font-medium text-slate-700 sm:col-span-2">
              Address
              <textarea
                name="address"
                value={settings.address || ""}
                onChange={handleChange}
                rows={3}
                placeholder="Enter hospital address"
                className={inputClass}
              />
            </label>

            <label className="text-sm font-medium text-slate-700 sm:col-span-2">
              Email address
              <input
                type="email"
                name="email"
                value={settings.email || ""}
                onChange={handleChange}
                placeholder="Enter hospital email"
                className={inputClass}
              />
            </label>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-teal-50 p-3 text-teal-700">
              <Bell size={20} />
            </div>
            <div>
              <h2 className="font-semibold text-slate-900">Notification preferences</h2>
              <p className="text-sm text-slate-500">Choose which events should generate notifications.</p>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {notificationOptions.map((option) => (
              <label
                key={option.key}
                className="flex cursor-pointer items-center justify-between gap-4 py-4"
              >
                <div>
                  <p className="text-sm font-medium text-slate-800">{option.label}</p>
                  <p className="mt-1 text-xs text-slate-500">{option.description}</p>
                </div>
                <input
                  type="checkbox"
                  name={option.key}
                  checked={Boolean(settings[option.key])}
                  onChange={handleChange}
                  className="h-5 w-5 accent-teal-700"
                />
              </label>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-teal-50 p-3 text-teal-700">
              <SlidersHorizontal size={20} />
            </div>
            <div>
              <h2 className="font-semibold text-slate-900">System preferences</h2>
              <p className="text-sm text-slate-500">Configure date, time, and list display preferences.</p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            <label className="text-sm font-medium text-slate-700">
              Date format
              <select
                name="dateFormat"
                value={settings.dateFormat}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="dd-MM-yyyy">DD-MM-YYYY</option>
                <option value="MM-dd-yyyy">MM-DD-YYYY</option>
                <option value="yyyy-MM-dd">YYYY-MM-DD</option>
              </select>
            </label>

            <label className="text-sm font-medium text-slate-700">
              Time format
              <select
                name="timeFormat"
                value={settings.timeFormat}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="12-hour">12-hour</option>
                <option value="24-hour">24-hour</option>
              </select>
            </label>

            <label className="text-sm font-medium text-slate-700">
              Records per page
              <select
                name="recordsPerPage"
                value={settings.recordsPerPage}
                onChange={handleChange}
                className={inputClass}
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </label>
          </div>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save size={17} />
                Save changes
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default Settings;
