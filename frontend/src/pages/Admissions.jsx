
import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import {
  Users,
  BedDouble,
  Building2,
  ClipboardList,
  RefreshCw,
  UserCheck,
  UserRoundPlus,
  Search,
  CheckCircle2,
} from "lucide-react";

import { getActiveDepartments } from "../services/departmentService";
import { getActiveDoctorsByDepartment } from "../services/doctorService";
import { getActiveWards } from "../services/wardService";
import { getAllBeds } from "../services/bedService";

const API = axios.create({
  baseURL: `${
    import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"
  }/api`,
  headers: { "Content-Type": "application/json" },
});
const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-600/10 disabled:cursor-not-allowed disabled:bg-slate-50";

const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50";

const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50";

function Admissions() {
  const location = useLocation();
  const navigate = useNavigate();

  const navigationPatientId = location.state?.patientId;
  const navigationAction = location.state?.action;

  const activeTab = location.pathname.endsWith("/discharge")
    ? "discharge"
    : "inpatient";

  const [patients, setPatients] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [wards, setWards] = useState([]);
  const [beds, setBeds] = useState([]);

  const [selectedPatient, setSelectedPatient] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [selectedWard, setSelectedWard] = useState("");
  const [selectedRoom, setSelectedRoom] = useState("");
  const [selectedBed, setSelectedBed] = useState("");

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);

      const [
        patientResponse,
        departmentResponse,
        wardResponse,
        bedResponse,
      ] = await Promise.all([
        API.get("/patients"),
        getActiveDepartments(),
        getActiveWards(),
        getAllBeds(),
      ]);

      setPatients(patientResponse.data || []);
      setDepartments(departmentResponse.data || []);
      setWards(wardResponse.data || []);
      setBeds(bedResponse.data || []);
    } catch (error) {
      console.error("Admissions data loading failed:", error);
      toast.error(
        error.response?.data?.message || "Unable to load admissions data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const eligiblePatients = useMemo(
    () =>
      patients.filter((patient) =>
        ["OUTPATIENT", "DISCHARGED"].includes(
          String(patient.status || "").toUpperCase()
        )
      ),
    [patients]
  );

  const inpatientPatients = useMemo(
    () =>
      patients.filter((patient) =>
        ["INPATIENT", "ADMITTED"].includes(
          String(patient.status || "").toUpperCase()
        )
      ),
    [patients]
  );

  const filteredPatients = useMemo(() => {
    const source =
      activeTab === "inpatient"
        ? eligiblePatients
        : inpatientPatients;

    const query = search.trim().toLowerCase();

    if (!query) return source;

    return source.filter((patient) =>
      [
        patient.patientCode,
        patient.name,
        patient.department,
        patient.doctor,
        patient.ward,
      ]
        .filter(Boolean)
        .some((value) =>
          String(value).toLowerCase().includes(query)
        )
    );
  }, [activeTab, eligiblePatients, inpatientPatients, search]);

  const wardBeds = useMemo(
    () =>
      beds.filter(
        (bed) => String(bed.wardId) === String(selectedWard)
      ),
    [beds, selectedWard]
  );

  const rooms = useMemo(
    () =>
      [...new Set(
        wardBeds.map((bed) => bed.roomNumber).filter(Boolean)
      )],
    [wardBeds]
  );

  const roomBeds = useMemo(
    () =>
      wardBeds.filter(
        (bed) => bed.roomNumber === selectedRoom
      ),
    [wardBeds, selectedRoom]
  );

  const availableBeds = useMemo(
    () =>
      roomBeds.filter(
        (bed) =>
          String(bed.status).toUpperCase() === "AVAILABLE"
      ),
    [roomBeds]
  );

  const occupiedBeds = useMemo(
    () =>
      roomBeds.filter(
        (bed) =>
          String(bed.status).toUpperCase() === "OCCUPIED"
      ),
    [roomBeds]
  );

  // Preselect patient when navigating from Patients page.
  useEffect(() => {
    if (!navigationPatientId || patients.length === 0) return;

    const patient = patients.find(
      (item) => String(item.id) === String(navigationPatientId)
    );

    if (!patient) {
      toast.error("Selected patient was not found.");
    } else if (navigationAction === "discharge") {
      setSearch(patient.patientCode || patient.name || "");
    } else {
      setSelectedPatient(String(patient.id));
    }

    navigate(location.pathname, {
      replace: true,
      state: null,
    });
  }, [
    navigationPatientId,
    navigationAction,
    patients,
    navigate,
    location.pathname,
  ]);

  // Automatically load doctors for the selected patient's department.
  useEffect(() => {
    if (!selectedPatient || selectedDepartment) return;

    const patient = eligiblePatients.find(
      (item) => String(item.id) === String(selectedPatient)
    );

    if (!patient?.department) return;

    const department = departments.find(
      (item) =>
        String(item.name).toLowerCase() ===
        String(patient.department).toLowerCase()
    );

    if (department) {
      handleDepartmentChange(String(department.id));
    }
  }, [selectedPatient, eligiblePatients, departments]);

  const handleDepartmentChange = async (departmentId) => {
    setSelectedDepartment(departmentId);
    setSelectedDoctor("");
    setDoctors([]);

    if (!departmentId) return;

    try {
      const response =
        await getActiveDoctorsByDepartment(departmentId);

      setDoctors(response.data || []);
    } catch (error) {
      console.error("Doctor loading failed:", error);
      toast.error("Unable to load doctors.");
    }
  };

  const handleWardChange = (wardId) => {
    setSelectedWard(wardId);
    setSelectedRoom("");
    setSelectedBed("");
  };

  const handleRoomChange = (roomNumber) => {
    setSelectedRoom(roomNumber);
    setSelectedBed("");
  };

  const resetAdmissionForm = () => {
    setSelectedPatient("");
    setSelectedDepartment("");
    setSelectedDoctor("");
    setSelectedWard("");
    setSelectedRoom("");
    setSelectedBed("");
    setDoctors([]);
  };

  const handleAdmission = async (event) => {
    event.preventDefault();

    const patient = eligiblePatients.find(
      (item) => String(item.id) === String(selectedPatient)
    );

    const doctor = doctors.find(
      (item) => String(item.id) === String(selectedDoctor)
    );

    const department = departments.find(
      (item) => String(item.id) === String(selectedDepartment)
    );

    if (!patient) {
      toast.error("Please select a patient.");
      return;
    }

    if (!department || !doctor) {
      toast.error("Please select a department and doctor.");
      return;
    }

    if (!selectedWard || !selectedRoom || !selectedBed) {
      toast.error("Please select a ward, room and available bed.");
      return;
    }

    const bed = availableBeds.find(
      (item) => String(item.id) === String(selectedBed)
    );

    if (!bed) {
      toast.error("Selected bed is no longer available. Refresh and try again.");
      return;
    }

    try {
      setSaving(true);

      await API.post(
        `/admissions/readmit/${encodeURIComponent(patient.patientCode)}`,
        {
          bedId: bed.id,
          department: department.name,
          doctor: doctor.name,
        }
      );

      toast.success(
        String(patient.status).toUpperCase() === "DISCHARGED"
          ? "Patient readmitted successfully."
          : "Patient admitted successfully."
      );

      resetAdmissionForm();
      await loadData();
    } catch (error) {
      console.error("Admission failed:", error);
      toast.error(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Unable to admit patient."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDischarge = async (patient) => {
    const confirmed = window.confirm(
      `Discharge ${patient.name} (${patient.patientCode})?`
    );

    if (!confirmed) return;

    try {
      setSaving(true);

      await API.patch(`/patients/${patient.id}/discharge`);

      toast.success(`${patient.name} discharged successfully.`);
      await loadData();
    } catch (error) {
      console.error("Discharge failed:", error);
      toast.error(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Unable to discharge patient."
      );
    } finally {
      setSaving(false);
    }
  };

  const selectedPatientRecord = eligiblePatients.find(
    (patient) => String(patient.id) === String(selectedPatient)
  );

  const isReadmission =
    String(selectedPatientRecord?.status).toUpperCase() === "DISCHARGED";

  const totalAvailableBeds = beds.filter(
    (bed) => String(bed.status).toUpperCase() === "AVAILABLE"
  ).length;

  return (
    <div className="space-y-7">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <span>Workspace</span>
            <span>/</span>
            <span className="text-teal-700">Admissions</span>
          </div>

          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
            Admission Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage inpatient admissions, readmissions and discharges.
          </p>
        </div>

        <button
          type="button"
          onClick={loadData}
          disabled={loading}
          className={primaryButton}
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
          Refresh Data
        </button>
      </div>

      {/* Navigation tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => {
            navigate("/admissions/inpatient");
            setSearch("");
          }}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
            activeTab === "inpatient"
              ? "border-teal-700 text-teal-700"
              : "border-transparent text-slate-500 hover:text-teal-700"
          }`}
        >
          <ClipboardList size={18} />
          Inpatient
        </button>

        <button
          type="button"
          onClick={() => {
            navigate("/admissions/discharge");
            setSearch("");
          }}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
            activeTab === "discharge"
              ? "border-teal-700 text-teal-700"
              : "border-transparent text-slate-500 hover:text-teal-700"
          }`}
        >
          <UserCheck size={18} />
          Discharge
        </button>
      </div>

      {/* Search */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-xs">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search patients..."
            className={inputClass + " pl-10"}
          />
        </div>

        <p className="text-xs text-slate-400">
          {activeTab === "inpatient"
            ? `${filteredPatients.length} patients available for admission`
            : `${filteredPatients.length} currently admitted patients`}
        </p>
      </div>

      {activeTab === "inpatient" ? (
        <form
          onSubmit={handleAdmission}
          className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm"
        >
          {/* Form header */}
          <div className="flex items-center gap-3 border-b border-slate-100 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50">
              {isReadmission ? (
                <UserRoundPlus size={21} className="text-teal-700" />
              ) : (
                <UserCheck size={21} className="text-teal-700" />
              )}
            </div>

            <div>
              <h2 className="text-base font-semibold text-slate-900">
                {isReadmission ? "Readmit Patient" : "New Patient Admission"}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Enter admission details and assign a hospital bed.
              </p>
            </div>
          </div>

          <div className="space-y-6 p-5">
            {/* Patient details */}
            <div>
              <h3 className="mb-4 text-sm font-semibold text-slate-800">
                Patient & Medical Details
              </h3>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-600">
                    Patient <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={selectedPatient}
                    onChange={(event) => {
                      setSelectedPatient(event.target.value);
                      setSelectedDepartment("");
                      setSelectedDoctor("");
                      setDoctors([]);
                    }}
                    required
                    className={inputClass}
                  >
                    <option value="">Select patient</option>
                    {eligiblePatients.map((patient) => (
                      <option key={patient.id} value={patient.id}>
                        {patient.patientCode} — {patient.name} ({patient.status})
                      </option>
                    ))}
                  </select>
                  {eligiblePatients.length === 0 && (
                    <p className="mt-2 text-xs text-slate-400">
                      No outpatient or discharged patients available.
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-600">
                    Department <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={selectedDepartment}
                    onChange={(event) =>
                      handleDepartmentChange(event.target.value)
                    }
                    required
                    className={inputClass}
                  >
                    <option value="">Select department</option>
                    {departments.map((department) => (
                      <option key={department.id} value={department.id}>
                        {department.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-600">
                    Doctor <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={selectedDoctor}
                    onChange={(event) =>
                      setSelectedDoctor(event.target.value)
                    }
                    required
                    disabled={!selectedDepartment}
                    className={inputClass}
                  >
                    <option value="">Select doctor</option>
                    {doctors.map((doctor) => (
                      <option key={doctor.id} value={doctor.id}>
                        {doctor.name} — {doctor.specialization}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-600">
                    Ward <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={selectedWard}
                    onChange={(event) =>
                      handleWardChange(event.target.value)
                    }
                    required
                    className={inputClass}
                  >
                    <option value="">Select ward</option>
                    {wards.map((ward) => (
                      <option key={ward.id} value={ward.id}>
                        {ward.wardCode} — {ward.wardName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-600">
                    Room <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={selectedRoom}
                    onChange={(event) =>
                      handleRoomChange(event.target.value)
                    }
                    required
                    disabled={!selectedWard}
                    className={inputClass}
                  >
                    <option value="">Select room</option>
                    {rooms.map((room) => (
                      <option key={room} value={room}>
                        {room}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Bed selection */}
            {selectedRoom && (
              <div className="border-t border-slate-100 pt-6">
                <div className="mb-5">
                  <h3 className="text-sm font-semibold text-slate-800">
                    Room {selectedRoom} — Bed Availability
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Select an available bed to continue admission.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-slate-500">
                        Total Beds
                      </p>
                      <BedDouble size={19} className="text-teal-700" />
                    </div>
                    <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
                      {roomBeds.length}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
                    <p className="text-sm font-medium text-slate-500">
                      Occupied Beds
                    </p>
                    <p className="mt-3 text-3xl font-semibold tracking-tight text-amber-600">
                      {occupiedBeds.length}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
                    <p className="text-sm font-medium text-slate-500">
                      Available Beds
                    </p>
                    <p className="mt-3 text-3xl font-semibold tracking-tight text-emerald-600">
                      {availableBeds.length}
                    </p>
                  </div>
                </div>

                <div className="mt-5">
                  <p className="mb-3 text-sm font-semibold text-slate-700">
                    Choose Bed
                  </p>

                  {roomBeds.length === 0 ? (
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-center text-sm text-slate-500">
                      No beds registered in this room.
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
                      {roomBeds.map((bed) => {
                        const available =
                          String(bed.status).toUpperCase() === "AVAILABLE";
                        const selected =
                          String(selectedBed) === String(bed.id);

                        return (
                          <button
                            key={bed.id}
                            type="button"
                            disabled={!available}
                            onClick={() =>
                              setSelectedBed(String(bed.id))
                            }
                            className={`rounded-xl border p-4 text-left transition ${
                              selected
                                ? "border-teal-700 bg-teal-50 ring-4 ring-teal-600/10"
                                : available
                                ? "border-slate-200 bg-white hover:border-teal-600 hover:bg-teal-50/50"
                                : "cursor-not-allowed border-slate-200 bg-slate-50 opacity-70"
                            }`}
                          >
                            <BedDouble
                              size={20}
                              className={
                                available ? "text-teal-700" : "text-slate-400"
                              }
                            />
                            <p className="mt-3 text-sm font-semibold text-slate-800">
                              {bed.bedNumber}
                            </p>
                            <p
                              className={`mt-1 text-xs font-medium ${
                                available ? "text-emerald-600" : "text-slate-400"
                              }`}
                            >
                              {available ? "Available" : bed.status}
                            </p>
                            {selected && (
                              <CheckCircle2
                                size={17}
                                className="mt-2 text-teal-700"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Form footer */}
          <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 bg-slate-50/50 p-5">
            <button
              type="button"
              onClick={resetAdmissionForm}
              className={secondaryButton}
            >
              Clear
            </button>

            <button
              type="submit"
              disabled={saving || loading}
              className={primaryButton}
            >
              {saving
                ? "Please Wait..."
                : isReadmission
                ? "Readmit Patient"
                : "Admit Patient"}
            </button>
          </div>
        </form>
      ) : (
        /* Discharge section */
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Currently Admitted Patients
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Review inpatient records and manage patient discharge.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-teal-50 px-3 py-2">
              <UserCheck size={17} className="text-teal-700" />
              <span className="text-sm font-semibold text-teal-700">
                {inpatientPatients.length} Inpatients
              </span>
            </div>
          </div>

          {filteredPatients.length === 0 ? (
            <div className="p-12 text-center">
              <Users size={36} className="mx-auto text-slate-300" />
              <p className="mt-3 text-sm font-semibold text-slate-700">
                No admitted patients found
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Admitted patient records will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="border-b border-slate-100 bg-slate-50">
                  <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <th className="px-5 py-4">Patient ID</th>
                    <th className="px-5 py-4">Patient Name</th>
                    <th className="px-5 py-4">Department</th>
                    <th className="px-5 py-4">Doctor</th>
                    <th className="px-5 py-4">Ward</th>
                    <th className="px-5 py-4">Admission Date</th>
                    <th className="px-5 py-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredPatients.map((patient) => (
                    <tr
                      key={patient.id}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-4 text-sm font-semibold text-teal-700">
                        {patient.patientCode}
                      </td>
                      <td className="px-5 py-4 text-sm font-medium text-slate-800">
                        {patient.name}
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-500">
                        {patient.department || "—"}
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-500">
                        {patient.doctor || "—"}
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-500">
                        {patient.ward || "—"}
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-500">
                        {patient.admissionDate || "—"}
                      </td>
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleDischarge(patient)}
                          className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                        >
                          Discharge
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="border-t border-slate-100 px-5 py-4">
            <p className="text-xs text-slate-400">
              Showing {filteredPatients.length} of {inpatientPatients.length} admitted patients
            </p>
          </div>
        </div>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Total Patients
            </p>
            <Users size={19} className="text-teal-700" />
          </div>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
            {patients.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <p className="text-sm font-medium text-slate-500">
            Currently Inpatient
          </p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-emerald-600">
            {inpatientPatients.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <p className="text-sm font-medium text-slate-500">
            Available Beds
          </p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
            {totalAvailableBeds}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <p className="text-sm font-medium text-slate-500">
            Registered Wards
          </p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
            {wards.length}
          </p>
        </div>
      </div>
    </div>
  );
}

export default Admissions;
