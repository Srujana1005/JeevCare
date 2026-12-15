
import { useCallback, useState } from "react";

import {
  getAllDepartments,
  getActiveDepartments,
  createDepartment,
  updateDepartment,
  updateDepartmentStatus,
} from "../services/departmentService";

function useDepartments() {
  const [departments, setDepartments] = useState([]);
  const [activeDepartments, setActiveDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchDepartments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllDepartments();

      const data = Array.isArray(response.data)
        ? response.data
        : [];

      setDepartments(data);

      return data;
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load departments."
      );
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchActiveDepartments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getActiveDepartments();

      const data = Array.isArray(response.data)
        ? response.data
        : [];

      setActiveDepartments(data);

      return data;
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load active departments."
      );
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const addDepartment = async (department) => {
    const response = await createDepartment(department);

    await Promise.all([
      fetchDepartments(),
      fetchActiveDepartments(),
    ]);

    return response.data;
  };

  const editDepartment = async (id, department) => {
    const response = await updateDepartment(id, department);

    await Promise.all([
      fetchDepartments(),
      fetchActiveDepartments(),
    ]);

    return response.data;
  };

  const changeDepartmentStatus = async (id, status) => {
    const response = await updateDepartmentStatus(id, status);

    await Promise.all([
      fetchDepartments(),
      fetchActiveDepartments(),
    ]);

    return response.data;
  };

  return {
    departments,
    activeDepartments,
    loading,
    error,
    fetchDepartments,
    fetchActiveDepartments,
    addDepartment,
    editDepartment,
    changeDepartmentStatus,
  };
}

export default useDepartments;
