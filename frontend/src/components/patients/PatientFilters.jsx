
import { Search, SlidersHorizontal, RotateCcw } from "lucide-react";

function PatientFilters({
  search,
  setSearch,
  status,
  setStatus,
  ward,
  setWard,
  department,
  setDepartment,
  doctor,
  setDoctor,
  wards = [],
  departments = [],
  doctors = [],
}) {
  const resetFilters = () => {
    setSearch("");
    setStatus("ALL");
    setWard("ALL");
    setDepartment("ALL");
    setDoctor("ALL");
  };

  const hasActiveFilters =
    search.trim() !== "" ||
    status !== "ALL" ||
    ward !== "ALL" ||
    department !== "ALL" ||
    doctor !== "ALL";

  const selectClass =
    "h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-600 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100";

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <SlidersHorizontal size={17} className="text-teal-700" />
        <h3 className="text-sm font-semibold text-slate-800">
          Search and filters
        </h3>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {/* Search by patient name */}
        <div className="relative sm:col-span-2 lg:col-span-3">
          <Search
            size={17}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search patients by name..."
            aria-label="Search patients by name"
            className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
          />
        </div>

        {/* Ward */}
        <select
          value={ward}
          onChange={(e) => setWard(e.target.value)}
          aria-label="Filter by ward"
          className={selectClass}
        >
          <option value="ALL">All wards</option>
          {wards.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        {/* Department */}
        <select
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          aria-label="Filter by department"
          className={selectClass}
        >
          <option value="ALL">All departments</option>
          {departments.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        {/* Doctor */}
        <select
          value={doctor}
          onChange={(e) => setDoctor(e.target.value)}
          aria-label="Filter by doctor"
          className={selectClass}
        >
          <option value="ALL">All doctors</option>
          {doctors.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        {/* Status */}
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          aria-label="Filter by patient status"
          className={selectClass}
        >
          <option value="ALL">All statuses</option>
          <option value="OUTPATIENT">Outpatient</option>
          <option value="INPATIENT">Inpatient</option>
          
          <option value="DISCHARGED">Discharged</option>
        </select>

        {/* Reset */}
        <button
          type="button"
          onClick={resetFilters}
          disabled={!hasActiveFilters}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-medium text-slate-600 transition hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <RotateCcw size={15} />
          Reset filters
        </button>
      </div>
    </div>
  );
}

export default PatientFilters;
