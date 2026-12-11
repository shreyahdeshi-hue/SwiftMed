import { useCallback, useEffect, useState } from "react";
import DepartmentAdminLayout from "../layouts/DepartmentAdminLayout";
import {
  assignAmbulanceApi,
  createAmbulanceApi,
  getAdminEmergenciesApi,
  getAmbulancesApi,
  getDeptDashboardApi,
  updateEmergencyStatusApi,
} from "../services/api";

export default function DepartmentEmergencyPage() {
  const [emergencies, setEmergencies] = useState([]);
  const [ambulances, setAmbulances] = useState([]);
  const [deptInfo, setDeptInfo] = useState(null);
  const [selectedAmb, setSelectedAmb] = useState({});
  const [ambForm, setAmbForm] = useState({
    vehicleNumber: "",
    driverName: "",
    driverPhone: "",
    type: "Basic",
  });
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    try {
      const [dashRes, emgRes, ambRes] = await Promise.all([
        getDeptDashboardApi(),
        getAdminEmergenciesApi(),
        getAmbulancesApi(),
      ]);
      setDeptInfo(dashRes.data);
      setEmergencies(emgRes.data || []);
      setAmbulances(ambRes.data || []);
    } catch {
      setError("Failed to load emergency dispatch data.");
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAddAmbulance = async (e) => {
    e.preventDefault();
    setMsg("");
    setError("");
    try {
      await createAmbulanceApi(ambForm);
      setMsg("Ambulance added to hospital fleet.");
      setAmbForm({
        vehicleNumber: "",
        driverName: "",
        driverPhone: "",
        type: "Basic",
      });
      await loadData();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to add ambulance.");
    }
  };

  const handleAssign = async (emgId) => {
    setMsg("");
    setError("");
    try {
      await assignAmbulanceApi(emgId, selectedAmb[emgId]);
      setMsg("Ambulance assigned and dispatched.");
      await loadData();
    } catch (err) {
      setError(err?.response?.data?.message || "Assignment failed.");
    }
  };

  const handleStatus = async (emgId, status) => {
    setMsg("");
    setError("");
    try {
      await updateEmergencyStatusApi(emgId, status);
      setMsg(`Emergency status updated to ${status}.`);
      await loadData();
    } catch (err) {
      setError(err?.response?.data?.message || "Status update failed.");
    }
  };

  const availableAmbulances = ambulances.filter(
    (a) => a.availabilityStatus === "Available"
  );

  return (
    <DepartmentAdminLayout
      title="Emergency & Ambulance Dispatch"
      departmentName={deptInfo?.department?.name}
      hospitalName={deptInfo?.hospital?.name}
    >
      <div className="flex flex-col gap-6">
        {msg && (
          <div className="rounded-md bg-accent-container text-on-accent-container px-4 py-3 text-body-md">
            {msg}
          </div>
        )}
        {error && (
          <div className="rounded-md bg-emergency-container text-on-emergency-container px-4 py-3 text-body-md">
            {error}
          </div>
        )}

        {/* Add Ambulance */}
        <form
          onSubmit={handleAddAmbulance}
          className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
        >
          <input
            required
            placeholder="Vehicle # (KA-09-G-4102)"
            value={ambForm.vehicleNumber}
            onChange={(e) =>
              setAmbForm({ ...ambForm, vehicleNumber: e.target.value })
            }
            className="px-3 py-2 rounded-md border border-outline-variant text-body-md"
          />
          <input
            required
            placeholder="Driver Name"
            value={ambForm.driverName}
            onChange={(e) =>
              setAmbForm({ ...ambForm, driverName: e.target.value })
            }
            className="px-3 py-2 rounded-md border border-outline-variant text-body-md"
          />
          <input
            required
            placeholder="Driver Phone"
            value={ambForm.driverPhone}
            onChange={(e) =>
              setAmbForm({ ...ambForm, driverPhone: e.target.value })
            }
            className="px-3 py-2 rounded-md border border-outline-variant text-body-md"
          />
          <select
            value={ambForm.type}
            onChange={(e) => setAmbForm({ ...ambForm, type: e.target.value })}
            className="px-3 py-2 rounded-md border border-outline-variant text-body-md"
          >
            <option value="Basic">Basic</option>
            <option value="ALS/ICU">ALS/ICU</option>
          </select>
          <button
            type="submit"
            className="px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"
          >
            + Add Ambulance
          </button>
        </form>

        {/* Active Emergency Queue */}
        <section className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm space-y-4">
          <h2 className="font-headline text-title-lg">Emergency Requests</h2>
          {emergencies.length === 0 ? (
            <p className="text-body-md text-on-surface-variant">
              No emergency requests found.
            </p>
          ) : (
            emergencies.map((emg) => (
              <div
                key={emg._id}
                className="p-4 rounded-lg bg-surface-container-low border border-outline-variant flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-mono-md text-primary">
                      {emg.requestCode}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emergency-container text-on-emergency-container font-label text-label-sm">
                      {emg.status}
                    </span>
                  </div>
                  <p className="font-label text-label-lg">
                    {emg.emergencyType} &middot; {emg.patientSnapshot?.name} (
                    {emg.patientSnapshot?.phone})
                  </p>
                  <p className="text-body-md text-on-surface-variant">
                    Guardian: {emg.guardianContact?.name} (
                    {emg.guardianContact?.phone}) &bull;{" "}
                    {emg.location?.manualAddress ||
                      `GPS: ${emg.location?.lat}, ${emg.location?.lng}`}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {!emg.ambulanceId && availableAmbulances.length > 0 && (
                    <>
                      <select
                        value={selectedAmb[emg._id] || ""}
                        onChange={(e) =>
                          setSelectedAmb({
                            ...selectedAmb,
                            [emg._id]: e.target.value,
                          })
                        }
                        className="px-3 py-2 rounded-md border border-outline-variant bg-surface text-label-md"
                      >
                        <option value="">Select Ambulance</option>
                        {availableAmbulances.map((a) => (
                          <option key={a._id} value={a._id}>
                            {a.vehicleNumber} ({a.type})
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        disabled={!selectedAmb[emg._id]}
                        onClick={() => handleAssign(emg._id)}
                        className="px-3.5 py-2 rounded-md bg-primary text-on-primary font-label text-label-md disabled:opacity-50"
                      >
                        Assign
                      </button>
                    </>
                  )}
                  <select
                    value={emg.status}
                    onChange={(e) => handleStatus(emg._id, e.target.value)}
                    className="px-3 py-2 rounded-md border border-outline-variant bg-surface text-label-md"
                  >
                    {[
                      "Requested",
                      "Admin Notified",
                      "Ambulance Assigned",
                      "On the Way",
                      "Patient Picked Up",
                      "Completed",
                      "Cancelled",
                    ].map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))
          )}
        </section>
      </div>
    </DepartmentAdminLayout>
  );
}
