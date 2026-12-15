
import { useState, useCallback } from "react";
import {
  getAllWards,
  getActiveWards,
  getWardById,
  getWardsByDepartment,
  createWard,
  updateWard,
  updateWardStatus,
} from "../services/wardService";

export function useWards() {
  const [wards, setWards] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchWards = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await getAllWards();
      setWards(response.data);

      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch wards");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchActiveWards = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await getActiveWards();
      setWards(response.data);

      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch active wards");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchWardById = async (id) => {
    const response = await getWardById(id);
    return response.data;
  };

  const fetchWardsByDepartment = async (departmentId) => {
    const response = await getWardsByDepartment(departmentId);
    return response.data;
  };

  const addWard = async (ward) => {
    const response = await createWard(ward);
    await fetchWards();
    return response.data;
  };

  const editWard = async (id, ward) => {
    const response = await updateWard(id, ward);
    await fetchWards();
    return response.data;
  };

  const changeWardStatus = async (id, status) => {
    const response = await updateWardStatus(id, status);
    await fetchWards();
    return response.data;
  };

  return {
    wards,
    loading,
    error,
    fetchWards,
    fetchActiveWards,
    fetchWardById,
    fetchWardsByDepartment,
    addWard,
    editWard,
    changeWardStatus,
  };
}
