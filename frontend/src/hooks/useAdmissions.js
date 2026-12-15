import { useCallback, useState } from "react";
import {
  getPatientAdmissionHistory,
  readmitPatient,
} from "../services/admissionService";

function useAdmissions() {
  const [admissions, setAdmissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchAdmissionHistory = useCallback(async (patientId) => {
    try {
      setLoading(true);
      setError("");

      const response = await getPatientAdmissionHistory(patientId);
      setAdmissions(response.data);

      return response.data;
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Failed to load admission history.";

      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const admitPatientAgain = async (patientCode, admissionDetails) => {
    try {
      setLoading(true);
      setError("");

      const response = await readmitPatient(
        patientCode,
        admissionDetails
      );

      return response.data;
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Failed to readmit patient.";

      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    admissions,
    loading,
    error,
    fetchAdmissionHistory,
    admitPatientAgain,
  };
}

export default useAdmissions;