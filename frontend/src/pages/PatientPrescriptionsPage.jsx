import { useEffect, useState } from "react";
import PatientLayout from "../layouts/PatientLayout";
import { getMyPrescriptionsApi } from "../services/api";

export default function PatientPrescriptionsPage() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyPrescriptionsApi()
      .then((res) => setPrescriptions(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <PatientLayout title="Digital Prescriptions">
      <div className="space-y-4">
        {loading ? (
          <p className="text-body-md text-on-surface-variant">
            Loading prescriptions...
          </p>
        ) : prescriptions.length === 0 ? (
          <div className="bg-surface rounded-xl border border-outline-variant p-8 text-center text-body-md text-on-surface-variant">
            No digital prescriptions issued yet.
          </div>
        ) : (
          prescriptions.map((rx) => (
            <article
              key={rx._id}
              className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-outline-variant">
                <div>
                  <span className="font-mono text-mono-md text-primary">
                    {rx.prescriptionNumber}
                  </span>
                  <h2 className="font-headline text-title-lg text-on-surface mt-1">
                    {rx.doctorId?.userId?.name || "Doctor"} (
                    {rx.doctorId?.specialization})
                  </h2>
                  <p className="text-body-md text-on-surface-variant">
                    {rx.doctorId?.departmentId?.name} &middot;{" "}
                    {rx.doctorId?.hospitalId?.name} &bull; Issued:{" "}
                    {new Date(rx.issuedAt).toLocaleDateString()}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-md border border-outline-variant text-primary hover:bg-primary-container font-label text-label-md"
                >
                  Print Prescription
                </button>
              </div>

              <div className="space-y-2">
                <h3 className="font-label text-label-lg text-on-surface">
                  Prescribed Medications
                </h3>
                {rx.medications.map((med, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg bg-surface-container-low border border-outline-variant text-body-md"
                  >
                    <strong>{med.name}</strong> &middot; {med.dosage} &middot;{" "}
                    {med.frequency} ({med.durationDays} days)
                    {med.instructions ? ` — ${med.instructions}` : ""}
                  </div>
                ))}
              </div>

              {rx.testsAdvised?.length > 0 && (
                <p className="text-body-md text-on-surface-variant">
                  <strong>Tests Advised:</strong> {rx.testsAdvised.join(", ")}
                </p>
              )}
              {rx.followUpDate && (
                <p className="text-body-md text-on-surface-variant">
                  <strong>Follow-up Date:</strong>{" "}
                  {new Date(rx.followUpDate).toLocaleDateString()}
                </p>
              )}
            </article>
          ))
        )}
      </div>
    </PatientLayout>
  );
}
