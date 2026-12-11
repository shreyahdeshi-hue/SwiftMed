import { useCallback, useEffect, useState } from "react";
import PatientLayout from "../layouts/PatientLayout";
import {
  createRoomRequestApi,
  getDepartmentsApi,
  getHospitalsApi,
  getMyRoomRequestsApi,
  getRoomAvailabilityApi,
} from "../services/api";

const CATEGORIES = [
  "General Ward",
  "Semi-Private",
  "Private",
  "ICU",
  "Emergency Bed",
];

export default function PatientRoomsPage() {
  const [rooms, setRooms] = useState([]);
  const [requests, setRequests] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState({
    hospitalId: "",
    departmentId: "",
    roomCategory: "General Ward",
    urgency: "Normal",
    reason: "",
  });
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [roomRes, reqRes, hospRes, deptRes] = await Promise.all([
        getRoomAvailabilityApi(),
        getMyRoomRequestsApi(),
        getHospitalsApi(),
        getDepartmentsApi(),
      ]);
      setRooms(roomRes.data || []);
      setRequests(reqRes.data || []);
      setHospitals(hospRes.data || []);
      setDepartments(deptRes.data || []);
    } catch {
      setError("Failed to load room availability.");
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredDepts = departments.filter(
    (d) => !form.hospitalId || d.hospitalId?._id === form.hospitalId
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg("");
    setError("");
    setSubmitting(true);
    try {
      await createRoomRequestApi(form);
      setMsg(
        "Room allotment request submitted. A bed is not confirmed until approved by the department administrator."
      );
      setForm({
        hospitalId: "",
        departmentId: "",
        roomCategory: "General Ward",
        urgency: "Normal",
        reason: "",
      });
      await loadData();
    } catch (err) {
      setError(
        err?.response?.data?.message || "Failed to submit room request."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PatientLayout title="Rooms & Bed Requests">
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

        {/* Request Room Allotment */}
        <form
          onSubmit={handleSubmit}
          className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm flex flex-col gap-4"
        >
          <h2 className="font-headline text-title-lg text-on-surface">
            Request Room / Bed Allotment
          </h2>
          <p className="font-body text-body-md text-on-surface-variant">
            Requests remain <strong>Pending</strong> until confirmed by an
            authorized Department or Super Admin.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <select
              required
              value={form.hospitalId}
              onChange={(e) =>
                setForm({
                  ...form,
                  hospitalId: e.target.value,
                  departmentId: "",
                })
              }
              className="px-3 py-2.5 rounded-md border border-outline-variant text-body-md"
            >
              <option value="">Select Hospital *</option>
              {hospitals.map((h) => (
                <option key={h._id} value={h._id}>
                  {h.name}
                </option>
              ))}
            </select>

            <select
              required
              value={form.departmentId}
              onChange={(e) =>
                setForm({ ...form, departmentId: e.target.value })
              }
              className="px-3 py-2.5 rounded-md border border-outline-variant text-body-md"
            >
              <option value="">Select Department *</option>
              {filteredDepts.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name}
                </option>
              ))}
            </select>

            <select
              value={form.roomCategory}
              onChange={(e) =>
                setForm({ ...form, roomCategory: e.target.value })
              }
              className="px-3 py-2.5 rounded-md border border-outline-variant text-body-md"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={form.urgency}
              onChange={(e) => setForm({ ...form, urgency: e.target.value })}
              className="px-3 py-2.5 rounded-md border border-outline-variant text-body-md"
            >
              <option value="Normal">Normal</option>
              <option value="Urgent">Urgent</option>
              <option value="Critical">Critical</option>
            </select>
          </div>

          <input
            type="text"
            required
            placeholder="Reason for admission *"
            value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })}
            className="px-4 py-2.5 rounded-md border border-outline-variant text-body-md"
          />

          <button
            type="submit"
            disabled={submitting}
            className="self-start px-6 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-lg disabled:opacity-60"
          >
            {submitting ? "Submitting..." : "Submit Room Request"}
          </button>
        </form>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Live Room Availability */}
          <section className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm space-y-3">
            <h3 className="font-headline text-title-lg text-on-surface">
              Available Hospital Rooms
            </h3>
            {rooms.length === 0 ? (
              <p className="text-body-md text-on-surface-variant">
                No room inventory configured yet.
              </p>
            ) : (
              rooms.map((r) => (
                <div
                  key={r._id}
                  className="p-4 rounded-lg bg-surface-container-low border border-outline-variant flex justify-between items-center"
                >
                  <div>
                    <p className="font-label text-label-lg">{r.category}</p>
                    <p className="text-body-md text-on-surface-variant">
                      {r.departmentId?.name} &middot; {r.hospitalId?.name}
                    </p>
                  </div>
                  <span className="font-mono text-mono-md text-on-accent-container bg-accent-container px-3 py-1 rounded-full">
                    {r.availableBeds} / {r.totalBeds} Free
                  </span>
                </div>
              ))
            )}
          </section>

          {/* My Room Requests */}
          <section className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm space-y-3">
            <h3 className="font-headline text-title-lg text-on-surface">
              My Allotment Requests
            </h3>
            {requests.length === 0 ? (
              <p className="text-body-md text-on-surface-variant">
                No room requests submitted yet.
              </p>
            ) : (
              requests.map((req) => (
                <div
                  key={req._id}
                  className="p-4 rounded-lg bg-surface-container-low border border-outline-variant space-y-1"
                >
                  <div className="flex justify-between items-center">
                    <p className="font-label text-label-lg">{req.roomCategory}</p>
                    <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
                      {req.status}
                    </span>
                  </div>
                  <p className="text-body-md text-on-surface-variant">
                    {req.departmentId?.name} &middot; {req.hospitalId?.name}
                  </p>
                  {req.assignedBedNumber && (
                    <p className="font-mono text-mono-md text-primary">
                      Assigned Bed: {req.assignedBedNumber}
                    </p>
                  )}
                </div>
              ))
            )}
          </section>
        </div>
      </div>
    </PatientLayout>
  );
}
