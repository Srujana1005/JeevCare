
import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

const API = axios.create({
  baseURL: `${API_BASE_URL}/api/patients`,
  headers: {
    "Content-Type": "application/json",
  },
});

const departmentAPI = axios.create({
  baseURL: `${API_BASE_URL}/api/departments`,
});

const doctorAPI = axios.create({
  baseURL: `${API_BASE_URL}/api/doctors`,
});

// Patient APIs
export const getAllPatients = () => API.get("");

export const getPatientById = (id) => API.get(`/${id}`);

export const addPatient = (patient) => API.post("", patient);

export const updatePatient = (id, patient) =>
  API.put(`/${id}`, patient);

export const deletePatient = (id) => API.delete(`/${id}`);

export const dischargePatient = (id) =>
  API.patch(`/${id}/discharge`);

// Department API
export const getActiveDepartments = () =>
  departmentAPI.get("/active");

// Doctors belonging to the selected department
export const getActiveDoctorsByDepartment = (departmentId) =>
  doctorAPI.get(`/department/${departmentId}/active`);
