import {
  CalendarDays,
  Clock,
  Stethoscope,
  Building2,
  BedDouble,
} from "lucide-react";

function AdmissionHistory({ admissions = [], loading, error }) {
  if (loading) {
    return (
      <div className="rounded-xl border bg-white p-6 text-sm text-gray-500">
        Loading admission history...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
        {error}
      </div>
    );
  }

  if (!admissions.length) {
    return (
      <div className="rounded-xl border bg-white p-8 text-center">
        <Clock className="mx-auto mb-3 h-8 w-8 text-gray-400" />
        <p className="font-medium text-gray-700">
          No admission history found
        </p>
        <p className="mt-1 text-sm text-gray-500">
          Previous and current admissions will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {admissions.map((admission) => {
        const isActive = admission.status === "ADMITTED";

        return (
          <div
            key={admission.id}
            className="rounded-xl border border-gray-200 bg-white p-5 transition-shadow hover:shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-gray-900">
                  {admission.admissionCode}
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  Patient ID: {admission.patientCode}
                </p>
              </div>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  isActive
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                {admission.status}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Detail
                icon={CalendarDays}
                label="Admission Date"
                value={admission.admissionDate}
              />

              <Detail
                icon={CalendarDays}
                label="Discharge Date"
                value={admission.dischargeDate || "Not discharged"}
              />

              <Detail
                icon={BedDouble}
                label="Ward"
                value={admission.ward}
              />

              <Detail
                icon={Building2}
                label="Department"
                value={admission.department}
              />

              <Detail
                icon={Stethoscope}
                label="Doctor"
                value={admission.doctor}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Detail({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <div className="rounded-lg bg-gray-50 p-2">
        <Icon className="h-4 w-4 text-gray-500" />
      </div>

      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="mt-1 text-sm font-medium text-gray-800">
          {value}
        </p>
      </div>
    </div>
  );
}

export default AdmissionHistory;