
import axios from "axios";

const API = axios.create({
  baseURL: `${
    import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"
  }/api/departments`,
  headers: {
    "Content-Type": "application/json",
  },
});

export const getAllDepartments = () => API.get("");

export const getActiveDepartments = () => API.get("/active");

export const getDepartmentById = (id) => API.get(`/${id}`);

export const createDepartment = (department) =>
  API.post("", department);

export const updateDepartment = (id, department) =>
  API.put(`/${id}`, department);

export const updateDepartmentStatus = (id, status) =>
  API.put(`/${id}/status`, { status });
