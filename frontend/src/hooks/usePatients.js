
import { useCallback, useEffect, useState } from "react";

import {
  getAllPatients,
  addPatient,
  updatePatient,
  deletePatient,
  dischargePatient as dischargePatientApi,
} from "../services/patientService";

function getErrorMessage(err, fallback) {
  const data = err.response?.data;

  if (typeof data === "string") return data;
  if (data?.message) return data.message;
  if (data?.error) return data.error;

  if (data && typeof data === "object") {
    const firstError = Object.values(data).find(
      (value) => typeof value === "string"
    );

    if (firstError) return firstError;
  }

  return fallback;
}

function usePatients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPatients = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllPatients();
      setPatients(response.data || []);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load patient records."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPatients();
  }, [fetchPatients]);

  const createPatient = async (patient) => {
    try {
      setError("");
      await addPatient(patient);
      await fetchPatients();
      return true;
    } catch (err) {
      const message = getErrorMessage(err, "Unable to register patient.");
      setError(message);
      throw err;
    }
  };

  const editPatient = async (id, patient) => {
    try {
      setError("");
      await updatePatient(id, patient);
      await fetchPatients();
      return true;
    } catch (err) {
      const message = getErrorMessage(err, "Unable to update patient.");
      setError(message);
      throw err;
    }
  };

  const removePatient = async (id) => {
    try {
      setError("");
      await deletePatient(id);
      await fetchPatients();
      return true;
    } catch (err) {
      setError(getErrorMessage(err, "Unable to delete patient."));
      return false;
    }
  };

  const dischargePatientRecord = async (id) => {
    try {
      setError("");
      await dischargePatientApi(id);
      await fetchPatients();
      return true;
    } catch (err) {
      setError(getErrorMessage(err, "Unable to discharge patient."));
      return false;
    }
  };

  const admitPatientRecord = async (patient) => {
    try {
      setError("");

      await updatePatient(patient.id, {
        name: patient.name,
        age: patient.age,
        gender: patient.gender,
        ward: patient.ward,
        department: patient.department,
        doctor: patient.doctor,
        admissionDate: patient.admissionDate,
        status: "ADMITTED",
      });

      await fetchPatients();
      return true;
    } catch (err) {
      setError(getErrorMessage(err, "Unable to admit patient."));
      return false;
    }
  };

  return {
    patients,
    loading,
    error,
    fetchPatients,
    createPatient,
    editPatient,
    removePatient,
    dischargePatientRecord,
    admitPatientRecord,
  };
}

export default usePatients;
