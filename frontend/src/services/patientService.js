
import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:8080/api/patients",
  headers: {
    "Content-Type": "application/json",
  },
});

const departmentAPI = axios.create({
  baseURL: "http://localhost:8080/api/departments",
});

const doctorAPI = axios.create({
  baseURL: "http://localhost:8080/api/doctors",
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
