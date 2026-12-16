
import axios from "axios";

const API = axios.create({
  baseURL: `${
    import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"
  }/api/doctors`,
  headers: {
    "Content-Type": "application/json",
  },
});

export const getAllDoctors = () => API.get("");

export const getActiveDoctors = () => API.get("/active");

export const getDoctorsByDepartment = (departmentId) =>
  API.get(`/department/${departmentId}`);

export const getActiveDoctorsByDepartment = (departmentId) =>
  API.get(`/department/${departmentId}/active`);

export const getDoctorById = (id) => API.get(`/${id}`);

export const createDoctor = (doctor) =>
  API.post("", doctor);

export const updateDoctor = (id, doctor) =>
  API.put(`/${id}`, doctor);

export const updateDoctorStatus = (id, status) =>
  API.put(`/${id}/status`, { status });
