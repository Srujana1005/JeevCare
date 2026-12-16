
import { useEffect, useState } from "react";
import { Search, RotateCcw, Trash2, Loader2, Users } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

const API = axios.create({
  baseURL: `${
    import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"
  }/api/patients`,
});

function DeletedPatients() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [restoringId, setRestoringId] = useState(null);

  const fetchDeletedPatients = async () => {
    try {
      setLoading(true);
      const response = await API.get("/deleted");
      setPatients(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      toast.error(
        error.response?.data?.error || "Unable to load deleted patients."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeletedPatients();
  }, []);

  const filteredPatients = patients.filter((patient) =>
    [
      patient.name,
      patient.patientCode,
      patient.department,
      patient.doctor,
      patient.ward,
    ].some((value) =>
      String(value || "").toLowerCase().includes(search.toLowerCase().trim())
    )
  );

  const handleRestore = async (patient) => {
    const confirmed = window.confirm(
      `Restore ${patient.name} (${patient.patientCode})?`
    );

    if (!confirmed) return;

    try {
      setRestoringId(patient.id);

      await API.patch(`/${patient.id}/restore`);

      setPatients((previous) =>
        previous.filter((item) => item.id !== patient.id)
      );

      toast.success(`${patient.name} restored successfully.`);
    } catch (error) {
      toast.error(
        error.response?.data?.error ||
          error.response?.data?.message ||
          "Unable to restore patient."
      );
    } finally {
      setRestoringId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Deleted Patients
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View and restore previously deleted patient records.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl bg-teal-50 px-4 py-3">
          <Users size={18} className="text-teal-700" />
          <span className="text-sm font-semibold text-teal-800">
            {patients.length} deleted patients
          </span>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="relative max-w-md">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name, patient ID, department..."
            className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10"
          />
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 size={26} className="animate-spin text-teal-700" />
          </div>
        ) : filteredPatients.length === 0 ? (
          <div className="py-16 text-center">
            <Trash2 size={32} className="mx-auto text-slate-300" />
            <h3 className="mt-3 font-semibold text-slate-800">
              No deleted patients found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {search
                ? "Try another search term."
                : "Deleted patient records will appear here."}
            </p>
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                  <th className="px-4 py-4 font-semibold">Patient</th>
                  <th className="px-4 py-4 font-semibold">Age / Gender</th>
                  <th className="px-4 py-4 font-semibold">Department</th>
                  <th className="px-4 py-4 font-semibold">Ward</th>
                  <th className="px-4 py-4 font-semibold">Doctor</th>
                  <th className="px-4 py-4 text-right font-semibold">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredPatients.map((patient) => (
                  <tr
                    key={patient.id}
                    className="border-b border-slate-50 transition hover:bg-slate-50/70"
                  >
                    <td className="px-4 py-4">
                      <p className="font-semibold text-slate-800">
                        {patient.name}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {patient.patientCode || `ID: ${patient.id}`}
                      </p>
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      {patient.age} / {patient.gender}
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      {patient.department || "—"}
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      {patient.ward || "—"}
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      {patient.doctor || "—"}
                    </td>

                    <td className="px-4 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleRestore(patient)}
                        disabled={restoringId === patient.id}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {restoringId === patient.id ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <RotateCcw size={14} />
                        )}
                        {restoringId === patient.id
                          ? "Restoring..."
                          : "Restore"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default DeletedPatients;
