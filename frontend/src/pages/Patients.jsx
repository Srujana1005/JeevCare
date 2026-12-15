
import { useMemo, useState } from "react";
import { Plus, Users } from "lucide-react";
import { toast } from "sonner";

import DashboardLayout from "../components/layout/DashboardLayout";
import PatientFilters from "../components/patients/PatientFilters";
import PatientTable from "../components/patients/PatientTable";
import PatientForm from "../components/patients/PatientForm";
import PatientDetails from "../components/patients/PatientDetails";
import ReadmissionForm from "../components/admissions/ReadmissionForm";

import usePatients from "../hooks/usePatients";

function Patients() {
  const {
    patients,
    loading,
    error,
    fetchPatients,
    createPatient,
    editPatient,
    removePatient,
    dischargePatientRecord,
  } = usePatients();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [showForm, setShowForm] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [editingPatient, setEditingPatient] = useState(null);
  const [readmittingPatient, setReadmittingPatient] = useState(null);

  const filteredPatients = useMemo(() => {
    return patients.filter((patient) => {
      const searchTerm = search.toLowerCase();

      const matchesSearch =
        patient.name?.toLowerCase().includes(searchTerm) ||
        patient.doctor?.toLowerCase().includes(searchTerm) ||
        patient.patientCode?.toLowerCase().includes(searchTerm);

      const matchesStatus =
        status === "ALL" || patient.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [patients, search, status]);

  const handleSubmit = async (formData) => {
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
    } else {
      toast.error("Unable to save patient. Please try again.");
    }
  };

  const handleDischarge = async (patient) => {
    const confirmed = window.confirm(
      `Are you sure you want to discharge ${patient.name}?`
    );

    if (!confirmed) return;

    const success = await dischargePatientRecord(patient.id);

    if (success) {
      toast.success(`${patient.name} discharged successfully.`);
    } else {
      toast.error("Unable to discharge patient.");
    }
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

  const handleReadmissionSuccess = async () => {
    setReadmittingPatient(null);

    await fetchPatients();

    toast.success("Patient readmitted successfully.");
  };

  return (
    <DashboardLayout>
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

      <div className="mt-6">
        <PatientFilters
          search={search}
          setSearch={setSearch}
          status={status}
          setStatus={setStatus}
        />
      </div>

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
            onDischarge={handleDischarge}
            onReadmit={(patient) => {
              setReadmittingPatient(patient);
            }}
            onDelete={handleDelete}
          />
        )}
      </div>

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

      {selectedPatient && (
        <PatientDetails
          patient={selectedPatient}
          onClose={() => setSelectedPatient(null)}
        />
      )}

      {readmittingPatient && (
        <ReadmissionForm
          patient={readmittingPatient}
          onClose={() => setReadmittingPatient(null)}
          onSuccess={handleReadmissionSuccess}
        />
      )}
    </DashboardLayout>
  );
}

export default Patients;
