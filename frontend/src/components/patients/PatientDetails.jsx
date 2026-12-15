
import { useEffect } from "react";
import {
  X,
  UserRound,
  CalendarDays,
  Stethoscope,
  BedDouble,
  Building2,
  Clock,
} from "lucide-react";

import useAdmissions from "../../hooks/useAdmissions";
import AdmissionHistory from "../admissions/AdmissionHistory";

function PatientDetails({ patient, onClose }) {
  const {
    admissions,
    loading,
    error,
    fetchAdmissionHistory,
  } = useAdmissions();

  useEffect(() => {
    if (patient?.id) {
      fetchAdmissionHistory(patient.id).catch(() => {});
    }
  }, [patient?.id, fetchAdmissionHistory]);

  if (!patient) return null;

  const details = [
    { label: "Patient name", value: patient.name, icon: UserRound },
    { label: "Patient ID", value: patient.patientCode, icon: UserRound },
    { label: "Age", value: `${patient.age} years`, icon: UserRound },
    { label: "Gender", value: patient.gender, icon: UserRound },
    { label: "Department", value: patient.department, icon: Building2 },
    { label: "Doctor", value: patient.doctor, icon: Stethoscope },
    { label: "Ward", value: patient.ward, icon: BedDouble },
    {
      label: "Current admission date",
      value: patient.admissionDate,
      icon: CalendarDays,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col rounded-2xl bg-slate-50 shadow-2xl">

        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-white p-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-teal-700">
              Patient record
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">
              Patient details
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close patient details"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={19} />
          </button>
        </div>

        <div className="overflow-y-auto p-6">
          <div className="grid grid-cols-1 gap-5 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-2">
            {details.map(({ label, value, icon: Icon }) => (
              <div key={label} className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                  <Icon size={18} />
                </div>

                <div>
                  <p className="text-xs text-slate-400">{label}</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {value || "—"}
                  </p>
                </div>
              </div>
            ))}

            <div className="border-t border-slate-100 pt-4 sm:col-span-2">
              <span
                className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                  patient.status === "ADMITTED"
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {patient.status}
              </span>
            </div>
          </div>

          <div className="mb-4 mt-8 flex items-center gap-2">
            <Clock size={19} className="text-teal-700" />
            <h3 className="text-lg font-semibold text-slate-900">
              Admission history
            </h3>
          </div>

          <AdmissionHistory
            admissions={admissions}
            loading={loading}
            error={error}
          />
        </div>
      </div>
    </div>
  );
}

export default PatientDetails;
