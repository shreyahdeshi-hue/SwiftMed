import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import DoctorLayout from "../layouts/DoctorLayout";
import {
  createDoctorPrescriptionApi,
  getDoctorAppointmentByIdApi,
  saveDoctorConsultationApi,
} from "../services/api";

const EMPTY_MED = {
  name: "",
  dosage: "",
  frequency: "",
  timing: "After Food",
  durationDays: 5,
  instructions: "",
};

export default function DoctorConsultationPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Consultation form state
  const [bp, setBp] = useState("");
  const [temp, setTemp] = useState("");
  const [pulse, setPulse] = useState("");
  const [spo2, setSpo2] = useState("");
  const [chiefComplaints, setChiefComplaints] = useState("");
  const [observations, setObservations] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [savingConsult, setSavingConsult] = useState(false);

  // Prescription form state
  const [medications, setMedications] = useState([{ ...EMPTY_MED }]);
  const [testsAdvised, setTestsAdvised] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");
  const [savingRx, setSavingRx] = useState(false);

  const loadAppointment = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getDoctorAppointmentByIdApi(id);
      const payload = res.data;
      setData(payload);

      if (payload?.consultation) {
        setBp(payload.consultation.vitals?.bp || "");
        setTemp(payload.consultation.vitals?.temp || "");
        setPulse(payload.consultation.vitals?.pulse || "");
        setSpo2(payload.consultation.vitals?.spo2 || "");
        setChiefComplaints(payload.consultation.chiefComplaints || "");
        setObservations(payload.consultation.observations || "");
        setDiagnosis(payload.consultation.diagnosis || "");
      } else if (payload?.appointment?.reason) {
        setChiefComplaints(payload.appointment.reason);
      }
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Could not load appointment details."
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadAppointment();
  }, [loadAppointment]);

  const handleSaveConsultation = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setSavingConsult(true);
    try {
      await saveDoctorConsultationApi(id, {
        vitals: { bp, temp, pulse, spo2 },
        chiefComplaints,
        observations,
        diagnosis,
      });
      setSuccessMsg("Consultation details saved.");
      await loadAppointment();
    } catch (err) {
      setError(
        err?.response?.data?.message || "Failed to save consultation."
      );
    } finally {
      setSavingConsult(false);
    }
  };

  const updateMed = (index, field, value) => {
    setMedications((prev) =>
      prev.map((m, i) => (i === index ? { ...m, [field]: value } : m))
    );
  };

  const handleCreatePrescription = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setSavingRx(true);
    try {
      const tests = testsAdvised
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      await createDoctorPrescriptionApi(id, {
        medications: medications.map((m) => ({
          ...m,
          durationDays: Number(m.durationDays) || 1,
        })),
        testsAdvised: tests,
        followUpDate: followUpDate || undefined,
      });
      setSuccessMsg("Digital prescription generated and appointment completed.");
      await loadAppointment();
    } catch (err) {
      setError(
        err?.response?.data?.message || "Failed to generate prescription."
      );
    } finally {
      setSavingRx(false);
    }
  };

  const appointment = data?.appointment;
  const patient = appointment?.patientId;
  const existingRx = data?.prescription;

  return (
    <DoctorLayout title="Consultation & Prescription">
      <div className="mb-4">
        <Link
          to="/doctor/dashboard"
          className="inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:underline"
        >
          <span className="material-symbols-outlined text-lg">arrow_back</span>
          Back to Doctor Dashboard
        </Link>
      </div>

      {loading ? (
        <p className="text-body-md text-on-surface-variant">
          Loading patient consultation...
        </p>
      ) : error && !appointment ? (
        <div className="rounded-lg bg-emergency-container text-on-emergency-container p-6 text-body-md">
          {error}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Pane: Patient Snapshot */}
          <aside className="lg:col-span-4 bg-surface rounded-xl border border-outline-variant p-6 shadow-sm flex flex-col gap-4">
            <div>
              <span className="px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-md">
                {appointment?.bookingCode}
              </span>
              <h2 className="font-headline text-title-lg text-on-surface mt-2">
                {patient?.userId?.name || "Patient"}
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                {patient?.gender || "N/A"} &bull; Blood Group:{" "}
                {patient?.bloodGroup || "N/A"}
              </p>
              <p className="font-mono text-mono-md text-on-surface-variant">
                Phone: {patient?.userId?.phone}
              </p>
            </div>

            <div className="pt-3 border-t border-outline-variant space-y-2 text-body-md text-on-surface-variant">
              <p>
                <strong>Allergies:</strong>{" "}
                {(patient?.medicalHistory?.allergies || []).join(", ") || "None"}
              </p>
              <p>
                <strong>Chronic Conditions:</strong>{" "}
                {(patient?.medicalHistory?.chronicConditions || []).join(", ") ||
                  "None"}
              </p>
              <p>
                <strong>Visit Reason:</strong>{" "}
                {appointment?.reason || "General consultation"}
              </p>
              {patient?.guardian?.name && (
                <p>
                  <strong>Guardian:</strong> {patient.guardian.name} (
                  {patient.guardian.phone})
                </p>
              )}
            </div>
          </aside>

          {/* Right Pane: Consultation & Prescription Forms */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            {error && (
              <div className="rounded-md bg-emergency-container text-on-emergency-container px-4 py-3 text-body-md">
                {error}
              </div>
            )}
            {successMsg && (
              <div className="rounded-md bg-accent-container text-on-accent-container px-4 py-3 text-body-md">
                {successMsg}
              </div>
            )}

            {/* Consultation Form */}
            <form
              onSubmit={handleSaveConsultation}
              className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm flex flex-col gap-4"
            >
              <h3 className="font-headline text-title-lg text-on-surface">
                1. Clinical Consultation &amp; Vitals
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">BP</span>
                  <input
                    type="text"
                    value={bp}
                    onChange={(e) => setBp(e.target.value)}
                    placeholder="120/80"
                    className="px-3 py-2 rounded-md border border-outline-variant text-body-md"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">Temp</span>
                  <input
                    type="text"
                    value={temp}
                    onChange={(e) => setTemp(e.target.value)}
                    placeholder="98.6 F"
                    className="px-3 py-2 rounded-md border border-outline-variant text-body-md"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">Pulse</span>
                  <input
                    type="text"
                    value={pulse}
                    onChange={(e) => setPulse(e.target.value)}
                    placeholder="74 bpm"
                    className="px-3 py-2 rounded-md border border-outline-variant text-body-md"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">SpO2</span>
                  <input
                    type="text"
                    value={spo2}
                    onChange={(e) => setSpo2(e.target.value)}
                    placeholder="98%"
                    className="px-3 py-2 rounded-md border border-outline-variant text-body-md"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg">
                  Chief Complaints *
                </span>
                <input
                  type="text"
                  required
                  value={chiefComplaints}
                  onChange={(e) => setChiefComplaints(e.target.value)}
                  className="px-4 py-2.5 rounded-md border border-outline-variant text-body-md"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg">Observations</span>
                <textarea
                  rows={2}
                  value={observations}
                  onChange={(e) => setObservations(e.target.value)}
                  className="px-4 py-2.5 rounded-md border border-outline-variant text-body-md"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg">Diagnosis *</span>
                <input
                  type="text"
                  required
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  className="px-4 py-2.5 rounded-md border border-outline-variant text-body-md"
                />
              </label>

              <button
                type="submit"
                disabled={savingConsult}
                className="self-start px-6 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg disabled:opacity-60"
              >
                {savingConsult ? "Saving..." : "Save Consultation"}
              </button>
            </form>

            {/* Prescription Section */}
            <section className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm flex flex-col gap-4">
              <h3 className="font-headline text-title-lg text-on-surface">
                2. Digital Prescription
              </h3>

              {existingRx ? (
                <div className="space-y-3">
                  <p className="font-mono text-mono-md text-primary">
                    Prescription #{existingRx.prescriptionNumber}
                  </p>
                  <div className="space-y-2">
                    {existingRx.medications.map((m, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-md bg-surface-container-low border border-outline-variant text-body-md"
                      >
                        <strong>{m.name}</strong> &middot; {m.dosage} &middot;{" "}
                        {m.frequency} ({m.durationDays} days)
                        {m.instructions ? ` — ${m.instructions}` : ""}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleCreatePrescription}
                  className="flex flex-col gap-4"
                >
                  {medications.map((med, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-lg bg-surface-container-low border border-outline-variant grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
                    >
                      <input
                        type="text"
                        required
                        placeholder="Medicine Name *"
                        value={med.name}
                        onChange={(e) => updateMed(idx, "name", e.target.value)}
                        className="sm:col-span-2 px-3 py-2 rounded-md border border-outline-variant bg-surface text-body-md"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Dosage (e.g. 500mg) *"
                        value={med.dosage}
                        onChange={(e) =>
                          updateMed(idx, "dosage", e.target.value)
                        }
                        className="px-3 py-2 rounded-md border border-outline-variant bg-surface text-body-md"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Frequency (1-0-1) *"
                        value={med.frequency}
                        onChange={(e) =>
                          updateMed(idx, "frequency", e.target.value)
                        }
                        className="px-3 py-2 rounded-md border border-outline-variant bg-surface text-body-md"
                      />
                      <input
                        type="number"
                        min={1}
                        required
                        placeholder="Days"
                        value={med.durationDays}
                        onChange={(e) =>
                          updateMed(idx, "durationDays", e.target.value)
                        }
                        className="px-3 py-2 rounded-md border border-outline-variant bg-surface text-body-md"
                      />
                      <input
                        type="text"
                        placeholder="Instructions (e.g. After food)"
                        value={med.instructions}
                        onChange={(e) =>
                          updateMed(idx, "instructions", e.target.value)
                        }
                        className="sm:col-span-3 px-3 py-2 rounded-md border border-outline-variant bg-surface text-body-md"
                      />
                    </div>
                  ))}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-md">
                        Tests Advised (comma-separated)
                      </span>
                      <input
                        type="text"
                        value={testsAdvised}
                        onChange={(e) => setTestsAdvised(e.target.value)}
                        placeholder="CBC, Blood Sugar"
                        className="px-3 py-2 rounded-md border border-outline-variant text-body-md"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-md">
                        Follow-up Date
                      </span>
                      <input
                        type="date"
                        value={followUpDate}
                        onChange={(e) => setFollowUpDate(e.target.value)}
                        className="px-3 py-2 rounded-md border border-outline-variant text-body-md"
                      />
                    </label>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="submit"
                      disabled={savingRx || !data?.consultation}
                      className="px-6 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg disabled:opacity-60"
                    >
                      {savingRx ? "Generating..." : "Generate Prescription"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setMedications((prev) => [...prev, { ...EMPTY_MED }])
                      }
                      className="px-4 py-2.5 rounded-md border border-outline-variant text-on-primary-container font-label text-label-lg"
                    >
                      Add Another Medicine
                    </button>
                  </div>
                  {!data?.consultation && (
                    <p className="text-label-md text-warning">
                      Save consultation details first before generating a
                      prescription.
                    </p>
                  )}
                </form>
              )}
            </section>
          </div>
        </div>
      )}
    </DoctorLayout>
  );
}
