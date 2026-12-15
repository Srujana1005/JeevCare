
import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:8080/api",
  headers: {
    "Content-Type": "application/json",
  },
});

export const getDashboardSummary = () =>
  API.get("/admissions/dashboard-summary");

export const getRecentPatients = () =>
  API.get("/patients");
