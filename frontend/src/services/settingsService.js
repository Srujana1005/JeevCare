
import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:8080/api/settings",
  headers: {
    "Content-Type": "application/json",
  },
});

export const getSettings = () => API.get("");

export const updateSettings = (settings) => API.put("", settings);
