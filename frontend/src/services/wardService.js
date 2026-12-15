
import axios from "axios";

const API = axios.create({
  baseURL: `${
    import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"
  }/api/wards`,
  headers: {
    "Content-Type": "application/json",
  },
});

export const getAllWards = () => API.get("");

export const getActiveWards = () => API.get("/active");

export const getWardById = (id) => API.get(`/${id}`);

export const getWardsByDepartment = (departmentId) =>
  API.get(`/department/${departmentId}`);

export const createWard = (ward) => API.post("", ward);

export const updateWard = (id, ward) =>
  API.put(`/${id}`, ward);

export const updateWardStatus = (id, status) =>
  API.put(`/${id}/status`, { status });
