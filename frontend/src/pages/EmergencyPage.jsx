import { useEffect, useState } from "react";
import PublicHeader from "../components/PublicHeader";
import PublicFooter from "../components/PublicFooter";
import { useAuth } from "../context/AuthContext";
import {
  createEmergencyApi,
  getHospitalsApi,
  getMyEmergenciesApi,
  trackEmergencyApi,
} from "../services/api";

const STATUS_STEPS = [
  "Requested",
  "Admin Notified",
  "Ambulance Assigned",
  "On the Way",
  "Patient Picked Up",
  "Completed",
];

export default function EmergencyPage() {
  const { user, profile, isAuthenticated } = useAuth();
  const [hospitals, setHospitals] = useState([]);
  const [form, setForm] = useState({
    patientName: "",
    patientPhone: "",
    bloodGroup: "",
    guardianName: "",
    guardianPhone: "",
    hospitalId: "",
    emergencyType: "Cardiac / Chest Pain",
    description: "",
    lat: null,
    lng: null,
    manualAddress: "",
    isGps: false,
  });
  const [gpsMsg, setGpsMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [createdRequest, setCreatedRequest] = useState(null);
  const [trackCode, setTrackCode] = useState("");
  const [tracked, setTracked] = useState(null);
  const [myEmergencies, setMyEmergencies] = useState([]);

  useEffect(() => {
    getHospitalsApi()
      .then((res) => setHospitals(res.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (user && user.role === "patient") {
      setForm((prev) => ({
        ...prev,
        patientName: prev.patientName || user.name || "",
        patientPhone: prev.patientPhone || user.phone || "",
        bloodGroup: prev.bloodGroup || profile?.bloodGroup || "",
        guardianName: prev.guardianName || profile?.guardian?.name || "",
        guardianPhone: prev.guardianPhone || profile?.guardian?.phone || "",
      }));
      getMyEmergenciesApi()
        .then((res) => setMyEmergencies(res.data || []))
        .catch(() => {});
    }
  }, [user, profile]);

  const detectGps = () => {
    setGpsMsg("Requesting GPS permission...");
    if (!navigator.geolocation) {
      setGpsMsg("GPS not supported in this browser. Please enter address manually.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((prev) => ({
          ...prev,
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          isGps: true,
        }));
        setGpsMsg(
          `GPS captured (${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)})`
        );
      },
      () => {
        setGpsMsg("GPS permission denied. Please enter your location manually below.");
      }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await createEmergencyApi({
        patientName: form.patientName,
        patientPhone: form.patientPhone,
        bloodGroup: form.bloodGroup,
        guardianName: form.guardianName,
        guardianPhone: form.guardianPhone,
        hospitalId: form.hospitalId || undefined,
        emergencyType: form.emergencyType,
        description: form.description,
        location: {
          lat: form.lat,
          lng: form.lng,
          manualAddress: form.manualAddress,
          isGps: form.isGps,
        },
      });
      setCreatedRequest(res.data);
      setTracked(res.data);
      setTrackCode(res.data.requestCode);
    } catch (err) {
      setError(
        err?.response?.data?.message || "Failed to submit emergency request."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrack = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await trackEmergencyApi(trackCode);
      setTracked(res.data);
    } catch (err) {
      setTracked(null);
      setError(err?.response?.data?.message || "Emergency request not found.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface-secondary text-on-surface">
      <PublicHeader />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
        {/* Mandatory 112 Banner & Disclaimer */}
        <section className="rounded-xl bg-emergency text-on-emergency p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <h1 className="font-headline text-headline-sm">
              Medical Emergency &amp; Ambulance Assistance
            </h1>
            <p className="font-body text-body-md text-on-emergency/95">
              <strong>Important Notice:</strong> Submitting an emergency request
              through SwiftMed does not guarantee immediate ambulance dispatch
              and must <strong>NOT</strong> delay contacting emergency services
              directly.
            </p>
          </div>
          <a
            href="tel:112"
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-surface text-emergency font-headline text-title-md shadow-sm hover:bg-emergency-container shrink-0"
          >
            <span className="material-symbols-outlined text-2xl">call</span>
            Call 112 Now
          </a>
        </section>

        {error && (
          <div className="rounded-md bg-emergency-container text-on-emergency-container px-4 py-3 text-body-md">
            {error}
          </div>
        )}

        {createdRequest && (
          <div className="rounded-lg bg-accent-container text-on-accent-container p-4 text-body-md">
            Emergency request submitted! Tracking Code:{" "}
            <strong className="font-mono">{createdRequest.requestCode}</strong>{" "}
            (Status: {createdRequest.status})
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Request Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 bg-surface rounded-xl border border-outline-variant p-6 shadow-sm flex flex-col gap-4"
          >
            <h2 className="font-headline text-title-lg text-on-surface">
              Request Ambulance Dispatch
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                required
                placeholder="Patient Name *"
                value={form.patientName}
                onChange={(e) =>
                  setForm({ ...form, patientName: e.target.value })
                }
                className="px-3.5 py-2.5 rounded-md border border-outline-variant text-body-md"
              />
              <input
                required
                placeholder="Patient Phone *"
                value={form.patientPhone}
                onChange={(e) =>
                  setForm({ ...form, patientPhone: e.target.value })
                }
                className="px-3.5 py-2.5 rounded-md border border-outline-variant text-body-md"
              />
              <input
                required
                placeholder="Guardian Name *"
                value={form.guardianName}
                onChange={(e) =>
                  setForm({ ...form, guardianName: e.target.value })
                }
                className="px-3.5 py-2.5 rounded-md border border-outline-variant text-body-md"
              />
              <input
                required
                placeholder="Guardian Phone *"
                value={form.guardianPhone}
                onChange={(e) =>
                  setForm({ ...form, guardianPhone: e.target.value })
                }
                className="px-3.5 py-2.5 rounded-md border border-outline-variant text-body-md"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <select
                value={form.emergencyType}
                onChange={(e) =>
                  setForm({ ...form, emergencyType: e.target.value })
                }
                className="px-3.5 py-2.5 rounded-md border border-outline-variant text-body-md"
              >
                <option>Cardiac / Chest Pain</option>
                <option>Trauma / Road Accident</option>
                <option>Respiratory / Breathing Difficulty</option>
                <option>Obstetric / Maternity</option>
                <option>Other Medical Emergency</option>
              </select>

              <select
                value={form.hospitalId}
                onChange={(e) =>
                  setForm({ ...form, hospitalId: e.target.value })
                }
                className="px-3.5 py-2.5 rounded-md border border-outline-variant text-body-md"
              >
                <option value="">Nearest Available Hospital</option>
                {hospitals.map((h) => (
                  <option key={h._id} value={h._id}>
                    {h.name}
                  </option>
                ))}
              </select>
            </div>

            <textarea
              rows={2}
              placeholder="Brief emergency description..."
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className="px-3.5 py-2.5 rounded-md border border-outline-variant text-body-md"
            />

            <div className="p-4 rounded-lg bg-surface-container-low border border-outline-variant space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-label text-label-lg text-on-surface">
                  Pickup Location *
                </span>
                <button
                  type="button"
                  onClick={detectGps}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-primary-container text-on-primary-container font-label text-label-md"
                >
                  <span className="material-symbols-outlined text-base">
                    my_location
                  </span>
                  Use GPS Location
                </button>
              </div>
              {gpsMsg && (
                <p className="font-mono text-label-md text-primary">{gpsMsg}</p>
              )}
              <input
                type="text"
                placeholder="Manual address / village / landmark (if GPS unavailable)"
                value={form.manualAddress}
                onChange={(e) =>
                  setForm({ ...form, manualAddress: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-md border border-outline-variant bg-surface text-body-md"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-md bg-emergency text-on-emergency font-label text-label-lg hover:opacity-90 disabled:opacity-60"
            >
              {submitting ? "Submitting Request..." : "Submit Emergency Request"}
            </button>
          </form>

          {/* Live Tracking */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <section className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm space-y-4">
              <h2 className="font-headline text-title-lg text-on-surface">
                Track Emergency Request
              </h2>
              <form onSubmit={handleTrack} className="flex gap-2">
                <input
                  required
                  placeholder="Enter code (e.g. EMG-...)"
                  value={trackCode}
                  onChange={(e) => setTrackCode(e.target.value)}
                  className="flex-1 px-3.5 py-2 rounded-md border border-outline-variant font-mono text-body-md"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"
                >
                  Track
                </button>
              </form>

              {tracked && (
                <div className="pt-2 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="font-mono text-mono-md text-primary">
                      {tracked.requestCode}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-emergency-container text-on-emergency-container font-label text-label-sm">
                      {tracked.status}
                    </span>
                  </div>

                  {tracked.ambulanceId && (
                    <div className="p-3 rounded-md bg-surface-container-low border border-outline-variant text-body-md">
                      <strong>Ambulance:</strong>{" "}
                      {tracked.ambulanceId.vehicleNumber} (
                      {tracked.ambulanceId.type}) &bull; Driver:{" "}
                      {tracked.ambulanceId.driverName} (
                      {tracked.ambulanceId.driverPhone})
                    </div>
                  )}

                  <ol className="space-y-1.5 text-body-md">
                    {STATUS_STEPS.map((step) => {
                      const currentIdx = STATUS_STEPS.indexOf(tracked.status);
                      const stepIdx = STATUS_STEPS.indexOf(step);
                      const done =
                        tracked.status !== "Cancelled" && stepIdx <= currentIdx;
                      return (
                        <li
                          key={step}
                          className={`flex items-center gap-2 ${
                            done
                              ? "text-on-accent-container font-semibold"
                              : "text-outline"
                          }`}
                        >
                          <span className="material-symbols-outlined text-base">
                            {done ? "check_circle" : "radio_button_unchecked"}
                          </span>
                          {step}
                        </li>
                      );
                    })}
                  </ol>
                </div>
              )}
            </section>

            {isAuthenticated && myEmergencies.length > 0 && (
              <section className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm space-y-3">
                <h3 className="font-headline text-title-md">
                  My Recent Requests
                </h3>
                {myEmergencies.slice(0, 4).map((emg) => (
                  <button
                    key={emg._id}
                    type="button"
                    onClick={() => {
                      setTrackCode(emg.requestCode);
                      setTracked(emg);
                    }}
                    className="w-full text-left p-3 rounded-md bg-surface-container-low border border-outline-variant flex justify-between items-center hover:border-primary"
                  >
                    <span className="font-mono text-mono-md text-primary">
                      {emg.requestCode}
                    </span>
                    <span className="text-label-md">{emg.status}</span>
                  </button>
                ))}
              </section>
            )}
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
