import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:8080/api/admissions",
  headers: {
    "Content-Type": "application/json",
  },
});

export const getPatientAdmissionHistory = (patientId) =>
  API.get(`/patient/${patientId}`);

export const readmitPatient = (patientCode, admissionDetails) =>
  API.post(`/readmit/${patientCode}`, admissionDetails);