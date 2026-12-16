
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Plus, Users } from "lucide-react";
import { toast } from "sonner";

import PatientFilters from "../components/patients/PatientFilters";
import PatientTable from "../components/patients/PatientTable";
import PatientForm from "../components/patients/PatientForm";
import PatientDetails from "../components/patients/PatientDetails";

import usePatients from "../hooks/usePatients";
import { getAllWards } from "../services/wardService";

const getText = (value) => {
  if (!value) return "";

  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }

  return value.name || value.departmentName || value.wardName || "";
};

function Patients() {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    patients,
    loading,
    error,
    createPatient,
    editPatient,
    removePatient,
  } = usePatients();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [ward, setWard] = useState("ALL");
  const [department, setDepartment] = useState("ALL");
  const [doctor, setDoctor] = useState("ALL");

  const [wardOptions, setWardOptions] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [editingPatient, setEditingPatient] = useState(null);

  // Load all wards directly from Ward API
  useEffect(() => {
    const loadWards = async () => {
      try {
        const response = await getAllWards();
        const data = response.data;

        const wards = Array.isArray(data)
          ? data
          : data?.data || [];

        setWardOptions(
          wards
            .map((item) => getText(item.wardName))
            .filter(Boolean)
            .sort((a, b) => a.localeCompare(b))
        );
      } catch (error) {
        console.error("Failed to load ward filters:", error);
      }
    };

    loadWards();
  }, []);

  // Receive patient selected from Navbar search
  useEffect(() => {
    const selectedPatientId = location.state?.selectedPatientId;
    const initialSearch = location.state?.search;

    if (initialSearch) {
      setSearch(initialSearch);
    }

    if (selectedPatientId == null || loading) return;

    const patient = patients.find(
      (item) => String(item.id) === String(selectedPatientId)
    );

    if (patient) {
      setSelectedPatient(patient);
    }

    navigate(location.pathname, {
      replace: true,
      state: null,
    });
  }, [location.state, location.pathname, navigate, patients, loading]);

  // Generate department and doctor filter options from patient records
  const filterOptions = useMemo(() => {
    const uniqueValues = (key) =>
      [
        ...new Set(
          patients
            .map((patient) => getText(patient[key]).trim())
            .filter(Boolean)
        ),
      ].sort((a, b) => a.localeCompare(b));

    return {
      departments: uniqueValues("department"),
      doctors: uniqueValues("doctor"),
    };
  }, [patients]);

  // Filter patient records
  const filteredPatients = useMemo(() => {
    return patients.filter((patient) => {
      const searchTerm = search.trim().toLowerCase();

      const patientWard = getText(patient.ward);
      const patientDepartment = getText(patient.department);
      const patientDoctor = getText(patient.doctor);

      const searchableFields = [
        patient.patientCode,
        patient.name,
        patientDepartment,
        patientDoctor,
        patientWard,
      ];

      const matchesSearch =
        !searchTerm ||
        searchableFields.some((field) =>
          String(field || "").toLowerCase().includes(searchTerm)
        );

      const matchesStatus =
        status === "ALL" || patient.status === status;

      const matchesWard =
        ward === "ALL" || patientWard === ward;

      const matchesDepartment =
        department === "ALL" || patientDepartment === department;

      const matchesDoctor =
        doctor === "ALL" || patientDoctor === doctor;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesWard &&
        matchesDepartment &&
        matchesDoctor
      );
    });
  }, [patients, search, status, ward, department, doctor]);

  const handleSubmit = async (formData) => {
    try {
      const success = editingPatient
        ? await editPatient(editingPatient.id, formData)
        : await createPatient(formData);

      if (success) {
        toast.success(
          editingPatient
            ? "Patient updated successfully."
            : "Patient registered successfully."
        );

        setShowForm(false);
        setEditingPatient(null);
        return true;
      }

      toast.error("Unable to save patient. Please check the details.");
      return false;
    } catch (err) {
      console.error("Patient save failed:", err);
      return false;
    }
  };

  const handleInpatient = (patient) => {
    navigate("/admissions/inpatient", {
      state: {
        patientId: patient.id,
        action: "admit",
      },
    });
  };

  const handleReadmission = (patient) => {
    navigate("/admissions/inpatient", {
      state: {
        patientId: patient.id,
        action: "readmit",
      },
    });
  };

  const handleDischarge = (patient) => {
    navigate("/admissions/discharge", {
      state: {
        patientId: patient.id,
        action: "discharge",
      },
    });
  };

  const handleDelete = async (patient) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${patient.name}?`
    );

    if (!confirmed) return;

    const success = await removePatient(patient.id);

    if (success) {
      toast.success("Patient deleted successfully.");
    } else {
      toast.error("Unable to delete patient.");
    }
  };

  return (
    <div>
      {/* Page Header */}
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-slate-500">
            Patient management
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Patients
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage patient records and admission information.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingPatient(null);
            setShowForm(true);
          }}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 text-sm font-semibold text-white hover:bg-teal-800"
        >
          <Plus size={17} />
          Register patient
        </button>
      </section>

      {/* Patient Count */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
            <Users size={20} />
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Total patient records
            </p>

            <p className="text-xl font-bold text-slate-900">
              {patients.length}
            </p>
          </div>
        </div>
      </section>

      {/* Search and Filters */}
      <div className="mt-6">
        <PatientFilters
          search={search}
          setSearch={setSearch}
          status={status}
          setStatus={setStatus}
          ward={ward}
          setWard={setWard}
          department={department}
          setDepartment={setDepartment}
          doctor={doctor}
          setDoctor={setDoctor}
          wards={wardOptions}
          departments={filterOptions.departments}
          doctors={filterOptions.doctors}
        />
      </div>

      {/* Patient List */}
      <div className="mt-5">
        {error && (
          <p className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </p>
        )}

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center text-sm text-slate-500">
            Loading patient records...
          </div>
        ) : (
          <PatientTable
            patients={filteredPatients}
            onView={setSelectedPatient}
            onEdit={(patient) => {
              setEditingPatient(patient);
              setShowForm(true);
            }}
            onInpatient={handleInpatient}
            onReadmit={handleReadmission}
            onDischarge={handleDischarge}
            onDelete={handleDelete}
          />
        )}
      </div>

      {/* Add/Edit Patient */}
      {showForm && (
        <PatientForm
          patient={editingPatient}
          onSubmit={handleSubmit}
          onClose={() => {
            setShowForm(false);
            setEditingPatient(null);
          }}
        />
      )}

      {/* Patient Details */}
      {selectedPatient && (
        <PatientDetails
          patient={selectedPatient}
          onClose={() => setSelectedPatient(null)}
        />
      )}
    </div>
  );
}

export default Patients;
