
import { useEffect, useState } from "react";
import {
  X,
  UserRoundPlus,
  BedDouble,
  Stethoscope,
  Building2,
} from "lucide-react";
import { toast } from "sonner";

import useAdmissions from "../../hooks/useAdmissions";

import { getActiveDepartments } from "../../services/departmentService";
import { getActiveDoctorsByDepartment } from "../../services/doctorService";
import { getActiveWards } from "../../services/wardService";
import { getAvailableBeds } from "../../services/bedService";

function ReadmissionForm({ patient, onClose, onSuccess }) {
  const { admitPatientAgain, loading } = useAdmissions();

  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [wards, setWards] = useState([]);
  const [beds, setBeds] = useState([]);

  const [loadingDepartments, setLoadingDepartments] = useState(false);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [loadingWards, setLoadingWards] = useState(false);
  const [loadingBeds, setLoadingBeds] = useState(false);

  const [formData, setFormData] = useState({
    departmentId: "",
    doctorId: "",
    wardId: "",
    bedId: "",
  });

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        setLoadingDepartments(true);
        setLoadingWards(true);

        const [departmentResponse, wardResponse] = await Promise.all([
          getActiveDepartments(),
          getActiveWards(),
        ]);

        setDepartments(departmentResponse.data || []);
        setWards(wardResponse.data || []);
      } catch (error) {
        toast.error("Unable to load departments or wards.");
      } finally {
        setLoadingDepartments(false);
        setLoadingWards(false);
      }
    };

    loadInitialData();
  }, []);

  useEffect(() => {
    if (!formData.departmentId) {
      setDoctors([]);
      return;
    }

    const loadDoctors = async () => {
      try {
        setLoadingDoctors(true);

        const response = await getActiveDoctorsByDepartment(
          formData.departmentId
        );

        setDoctors(response.data || []);
      } catch (error) {
        setDoctors([]);
        toast.error("Unable to load doctors.");
      } finally {
        setLoadingDoctors(false);
      }
    };

    loadDoctors();
  }, [formData.departmentId]);

  useEffect(() => {
    if (!formData.wardId) {
      setBeds([]);
      return;
    }

    const loadBeds = async () => {
      try {
        setLoadingBeds(true);

        const response = await getAvailableBeds(formData.wardId);

        setBeds(response.data || []);
      } catch (error) {
        setBeds([]);
        toast.error("Unable to load available beds.");
      } finally {
        setLoadingBeds(false);
      }
    };

    loadBeds();
  }, [formData.wardId]);

  const handleDepartmentChange = (event) => {
    setFormData((previous) => ({
      ...previous,
      departmentId: event.target.value,
      doctorId: "",
      wardId: "",
      bedId: "",
    }));

    setBeds([]);
  };

  const handleDoctorChange = (event) => {
    setFormData((previous) => ({
      ...previous,
      doctorId: event.target.value,
    }));
  };

  const handleWardChange = (event) => {
    setFormData((previous) => ({
      ...previous,
      wardId: event.target.value,
      bedId: "",
    }));

    setBeds([]);
  };

  const handleBedChange = (event) => {
    setFormData((previous) => ({
      ...previous,
      bedId: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!patient?.patientCode) {
      toast.error("Patient ID is missing.");
      return;
    }

    if (
      !formData.departmentId ||
      !formData.doctorId ||
      !formData.wardId ||
      !formData.bedId
    ) {
      toast.error("Please complete all admission selections.");
      return;
    }

    const selectedDepartment = departments.find(
      (item) => String(item.id) === formData.departmentId
    );

    const selectedDoctor = doctors.find(
      (item) => String(item.id) === formData.doctorId
    );

    if (!selectedDepartment || !selectedDoctor) {
      toast.error("Invalid department or doctor selection.");
      return;
    }

    const admissionDetails = {
      bedId: Number(formData.bedId),
      department:
        selectedDepartment.departmentName || selectedDepartment.name,
      doctor: selectedDoctor.doctorName || selectedDoctor.name,
    };

    try {
      await admitPatientAgain(patient.patientCode, admissionDetails);

      toast.success("Patient admitted successfully.");

      onSuccess?.();
      onClose();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to admit patient. Please try again."
      );
    }
  };

  if (!patient) return null;

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400";

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4 backdrop-blur-sm">
      <div className="my-auto w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
              New admission
            </p>

            <h2 className="mt-1 text-xl font-bold text-slate-900">
              Admit patient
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
            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
              <Stethoscope size={16} />
              Department
            </label>

            <select
              value={formData.departmentId}
              onChange={handleDepartmentChange}
              disabled={loadingDepartments}
              required
              className={inputClass}
            >
              <option value="">
                {loadingDepartments
                  ? "Loading departments..."
                  : "Select department"}
              </option>

              {departments.map((department) => (
                <option key={department.id} value={department.id}>
                  {department.departmentName || department.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
              <Stethoscope size={16} />
              Doctor
            </label>

            <select
              value={formData.doctorId}
              onChange={handleDoctorChange}
              disabled={!formData.departmentId || loadingDoctors}
              required
              className={inputClass}
            >
              <option value="">
                {!formData.departmentId
                  ? "Select department first"
                  : loadingDoctors
                    ? "Loading doctors..."
                    : doctors.length === 0
                      ? "No active doctors available"
                      : "Select doctor"}
              </option>

              {doctors.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>
                  {doctor.doctorName || doctor.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
              <Building2 size={16} />
              Ward
            </label>

            <select
              value={formData.wardId}
              onChange={handleWardChange}
              disabled={loadingWards}
              required
              className={inputClass}
            >
              <option value="">
                {loadingWards ? "Loading wards..." : "Select ward"}
              </option>

              {wards.map((ward) => (
                <option key={ward.id} value={ward.id}>
                  {ward.wardName || ward.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
              <BedDouble size={16} />
              Available bed
            </label>

            <select
              value={formData.bedId}
              onChange={handleBedChange}
              disabled={!formData.wardId || loadingBeds}
              required
              className={inputClass}
            >
              <option value="">
                {!formData.wardId
                  ? "Select ward first"
                  : loadingBeds
                    ? "Loading available beds..."
                    : beds.length === 0
                      ? "No available beds in this ward"
                      : "Select bed"}
              </option>

              {beds.map((bed) => (
                <option key={bed.id} value={bed.id}>
                  {bed.bedCode ||
                    `Room ${bed.roomNumber} - Bed ${bed.bedNumber}`}
                </option>
              ))}
            </select>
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
              disabled={
                loading ||
                loadingDepartments ||
                loadingDoctors ||
                loadingWards ||
                loadingBeds
              }
              className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Please Wait..." : "Confirm Admission"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ReadmissionForm;
