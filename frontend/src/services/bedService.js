
import axios from "axios";

const API = axios.create({
  baseURL: `${
    import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"
  }/api/beds`,
  headers: {
    "Content-Type": "application/json",
  },
});

export const getAllBeds = () => API.get("");

export const getBedsByWard = (wardId) =>
  API.get(`/ward/${wardId}`);

export const getAvailableBeds = (wardId) =>
  API.get(`/ward/${wardId}/available`);

export const getBedById = (id) => API.get(`/${id}`);

export const createBed = (bed) => API.post("", bed);
export const createBeds = (payload) =>
  API.post("/bulk", payload);

export const updateBedStatus = (id, status) =>
  API.put(`/${id}/status`, { status });
