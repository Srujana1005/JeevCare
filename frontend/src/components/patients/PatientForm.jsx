
import { useEffect, useState } from "react";
import { X } from "lucide-react";

import { getActiveDepartments } from "../../services/departmentService";
import {
  getAllDoctors,
  getActiveDoctorsByDepartment,
} from "../../services/doctorService";
import { getActiveWards } from "../../services/wardService";

const getLocalDate = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const today = getLocalDate();

function PatientForm({ patient, onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    name: "",
    phoneNumber: "",
    age: "",
    gender: "",
    ward: "",
    department: "",
    doctor: "",
    admissionDate: today,
  });

  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [wards, setWards] = useState([]);

  const [departmentId, setDepartmentId] = useState("");
  const [departmentLoading, setDepartmentLoading] = useState(true);
  const [doctorLoading, setDoctorLoading] = useState(false);
  const [wardLoading, setWardLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Initialize form when editing an existing patient.
  useEffect(() => {
    if (!patient) return;

    setFormData({
      name: patient.name || "",
      phoneNumber: patient.phoneNumber || "",
      age: patient.age ?? "",
      gender: patient.gender || "",
      ward:
        typeof patient.ward === "object"
          ? patient.ward?.wardName || ""
          : patient.ward || "",
      department:
        typeof patient.department === "object"
          ? patient.department?.name || ""
          : patient.department || "",
      doctor:
        typeof patient.doctor === "object"
          ? patient.doctor?.name || ""
          : patient.doctor || "",
      admissionDate: patient.admissionDate || today,
    });
  }, [patient]);

  // Load active departments.
  useEffect(() => {
    const loadDepartments = async () => {
      try {
        setDepartmentLoading(true);

        const response = await getActiveDepartments();
        const data = Array.isArray(response.data) ? response.data : [];

        setDepartments(data);

        if (patient?.department) {
          const patientDepartment =
            typeof patient.department === "object"
              ? patient.department.name
              : patient.department;

          const matchedDepartment = data.find(
            (department) => department.name === patientDepartment
          );

          if (matchedDepartment) {
            setDepartmentId(String(matchedDepartment.id));
          }
        }
      } catch (err) {
        console.error("Department loading failed:", err);
        setError("Unable to load departments.");
      } finally {
        setDepartmentLoading(false);
      }
    };

    loadDepartments();
  }, [patient]);

  // Load active wards.
  useEffect(() => {
    const loadWards = async () => {
      try {
        setWardLoading(true);

        const response = await getActiveWards();
        const data = Array.isArray(response.data) ? response.data : [];

        setWards(data);

        console.log("Loaded wards:", data);
      } catch (err) {
        console.error("Ward loading failed:", err);
        setError("Unable to load wards. Please refresh and try again.");
      } finally {
        setWardLoading(false);
      }
    };

    loadWards();
  }, []);

  // Load doctors according to the selected department.
  useEffect(() => {
    const loadDoctors = async () => {
      try {
        setDoctorLoading(true);

        const response = departmentId
          ? await getActiveDoctorsByDepartment(departmentId)
          : await getAllDoctors();

        const data = Array.isArray(response.data) ? response.data : [];

        const activeDoctors = data.filter(
          (doctor) =>
            doctor.status === "ACTIVE" &&
            (!departmentId ||
              String(doctor.departmentId) === String(departmentId))
        );

        setDoctors(activeDoctors);
      } catch (err) {
        console.error("Doctor loading failed:", err);
        setDoctors([]);
      } finally {
        setDoctorLoading(false);
      }
    };

    loadDoctors();
  }, [departmentId]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleDepartmentChange = (event) => {
    const selectedId = event.target.value;

    const selectedDepartment = departments.find(
      (department) => String(department.id) === selectedId
    );

    setDepartmentId(selectedId);

    setFormData((previous) => ({
      ...previous,
      department: selectedDepartment?.name || "",
      doctor: "",
    }));

    setError("");
  };

  const handlePhoneChange = (event) => {
    const value = event.target.value.replace(/\D/g, "").slice(0, 10);

    setFormData((previous) => ({
      ...previous,
      phoneNumber: value,
    }));

    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const name = formData.name.trim();

    if (!name) {
      setError("Patient name is required.");
      return;
    }

    if (!/^[a-zA-Z ]+$/.test(name)) {
      setError("Name must contain letters only.");
      return;
    }

    if (
      formData.phoneNumber &&
      !/^[6-9]\d{9}$/.test(formData.phoneNumber)
    ) {
      setError("Enter a valid 10-digit Indian mobile number.");
      return;
    }

    if (
      formData.age === "" ||
      !Number.isInteger(Number(formData.age)) ||
      Number(formData.age) < 0 ||
      Number(formData.age) > 120
    ) {
      setError("Age must be a number between 0 and 120.");
      return;
    }

    if (!formData.gender) {
      setError("Please select gender.");
      return;
    }

    if (!formData.ward) {
      setError("Please select a ward.");
      return;
    }

    if (!formData.department) {
      setError("Please select a department.");
      return;
    }

    if (!formData.doctor) {
      setError("Please select a doctor.");
      return;
    }

    if (!formData.admissionDate) {
      setError("Admission date is required.");
      return;
    }

    if (formData.admissionDate > today) {
      setError("Admission date cannot be in the future.");
      return;
    }

    const selectedDoctor = doctors.find(
      (doctor) => doctor.name === formData.doctor
    );

    if (
      !selectedDoctor ||
      String(selectedDoctor.departmentId) !== String(departmentId)
    ) {
      setError("Please select a doctor from the chosen department.");
      return;
    }

    const payload = {
      ...formData,
      name,
      age: Number(formData.age),
      phoneNumber: formData.phoneNumber,
      ward: formData.ward,
      department: formData.department,
      doctor: formData.doctor,
    };

    try {
      setSubmitting(true);

      await onSubmit(payload);
    } catch (err) {
      const responseData = err.response?.data;

      const message =
        typeof responseData === "string"
          ? responseData
          : responseData?.message ||
            responseData?.error ||
            (responseData && Object.values(responseData).find(
              (value) => typeof value === "string"
            )) ||
            err.message ||
            "Unable to save patient.";

      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const selectedWardExists = wards.some(
    (ward) => ward.wardName === formData.ward
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
          <div>
            <h2 className="text-xl font-bold text-gray-800">
              {patient ? "Edit Patient" : "Register New Patient"}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Enter the patient's information below.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
            aria-label="Close form"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Patient Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter patient name"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Phone Number
              </label>
              <input
                type="tel"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handlePhoneChange}
                maxLength={10}
                inputMode="numeric"
                placeholder="10-digit mobile number"
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Age *
              </label>
              <input
                type="number"
                name="age"
                value={formData.age}
                onChange={handleChange}
                min="0"
                max="120"
                required
                placeholder="Enter age"
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Gender *
              </label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Ward *
              </label>
              <select
                name="ward"
                value={formData.ward}
                onChange={handleChange}
                required
                disabled={wardLoading}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100 disabled:bg-gray-100"
              >
                <option value="">
                  {wardLoading ? "Loading wards..." : "Select Ward"}
                </option>

                {patient?.ward && !selectedWardExists && (
                  <option value={formData.ward}>{formData.ward}</option>
                )}

                {wards.map((ward) => (
                  <option key={ward.id} value={ward.wardName}>
                    {ward.wardName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Department *
              </label>
              <select
                value={departmentId}
                onChange={handleDepartmentChange}
                required
                disabled={departmentLoading}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100 disabled:bg-gray-100"
              >
                <option value="">
                  {departmentLoading
                    ? "Loading departments..."
                    : "Select Department"}
                </option>

                {departments.map((department) => (
                  <option key={department.id} value={department.id}>
                    {department.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Doctor *
              </label>
              <select
                name="doctor"
                value={formData.doctor}
                onChange={handleChange}
                required
                disabled={!departmentId || doctorLoading}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100 disabled:bg-gray-100"
              >
                <option value="">
                  {!departmentId
                    ? "Select department first"
                    : doctorLoading
                      ? "Loading doctors..."
                      : "Select Doctor"}
                </option>

                {doctors.map((doctor) => (
                  <option key={doctor.id} value={doctor.name}>
                    {doctor.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Admission Date *
              </label>
              <input
                type="date"
                name="admissionDate"
                value={formData.admissionDate}
                onChange={handleChange}
                max={today}
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
              />
            </div>
          </div>

          <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 pt-5 sm:flex-row">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting || wardLoading || departmentLoading}
              className="rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? "Please Wait..."
                : patient
                  ? "Update Patient"
                  : "Register Patient"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default PatientForm;
