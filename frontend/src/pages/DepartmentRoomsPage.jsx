import { useCallback, useEffect, useState } from "react";
import DepartmentAdminLayout from "../layouts/DepartmentAdminLayout";
import {
  getAdminRoomRequestsApi,
  getDeptDashboardApi,
  getRoomAvailabilityApi,
  reviewRoomRequestApi,
  upsertRoomInventoryApi,
} from "../services/api";

const CATEGORIES = [
  "General Ward",
  "Semi-Private",
  "Private",
  "ICU",
  "Emergency Bed",
];

export default function DepartmentRoomsPage() {
  const [rooms, setRooms] = useState([]);
  const [requests, setRequests] = useState([]);
  const [deptInfo, setDeptInfo] = useState(null);
  const [category, setCategory] = useState("General Ward");
  const [totalBeds, setTotalBeds] = useState(10);
  const [bedInputs, setBedInputs] = useState({});
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    try {
      const dashRes = await getDeptDashboardApi();
      const dept = dashRes.data?.department;
      setDeptInfo(dashRes.data);

      const [roomRes, reqRes] = await Promise.all([
        getRoomAvailabilityApi(dept ? { departmentId: dept._id } : {}),
        getAdminRoomRequestsApi(),
      ]);
      setRooms(roomRes.data || []);
      setRequests(reqRes.data || []);
    } catch {
      setError("Failed to load department room data.");
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSaveRoom = async (e) => {
    e.preventDefault();
    setMsg("");
    setError("");
    try {
      await upsertRoomInventoryApi({ category, totalBeds: Number(totalBeds) });
      setMsg(`Saved ${category} capacity.`);
      await loadData();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to update room inventory.");
    }
  };

  const handleReview = async (reqId, action) => {
    setMsg("");
    setError("");
    try {
      await reviewRoomRequestApi(reqId, {
        action,
        assignedBedNumber: bedInputs[reqId] || undefined,
      });
      setMsg(`Room request ${action}d.`);
      await loadData();
    } catch (err) {
      setError(err?.response?.data?.message || "Action failed.");
    }
  };

  return (
    <DepartmentAdminLayout
      title="Rooms & Bed Allotments"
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

        {/* Configure Department Room Inventory */}
        <form
          onSubmit={handleSaveRoom}
          className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm flex flex-wrap items-end gap-4"
        >
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Room Category</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-3.5 py-2.5 rounded-md border border-outline-variant text-body-md"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Total Beds</span>
            <input
              type="number"
              min={0}
              value={totalBeds}
              onChange={(e) => setTotalBeds(e.target.value)}
              className="px-3.5 py-2.5 rounded-md border border-outline-variant text-body-md w-32"
            />
          </label>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-lg"
          >
            Save Room Capacity
          </button>
        </form>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm space-y-3">
            <h2 className="font-headline text-title-lg">Department Bed Inventory</h2>
            {rooms.length === 0 ? (
              <p className="text-body-md text-on-surface-variant">
                No room categories configured yet.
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
                      Occupied: {r.occupiedBeds} &bull; Total: {r.totalBeds}
                    </p>
                  </div>
                  <span className="font-mono text-mono-md text-on-accent-container bg-accent-container px-3 py-1 rounded-full">
                    {r.availableBeds} Available
                  </span>
                </div>
              ))
            )}
          </section>

          <section className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm space-y-3">
            <h2 className="font-headline text-title-lg">Allotment Requests</h2>
            {requests.length === 0 ? (
              <p className="text-body-md text-on-surface-variant">
                No room allotment requests for your department.
              </p>
            ) : (
              requests.map((req) => (
                <div
                  key={req._id}
                  className="p-4 rounded-lg bg-surface-container-low border border-outline-variant space-y-2"
                >
                  <div className="flex justify-between items-center">
                    <p className="font-label text-label-lg">
                      {req.patientId?.userId?.name || "Patient"} &middot;{" "}
                      {req.roomCategory}
                    </p>
                    <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
                      {req.status}
                    </span>
                  </div>
                  <p className="text-body-md text-on-surface-variant">
                    Reason: {req.reason} ({req.urgency})
                  </p>
                  {req.status === "Pending" && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      <input
                        type="text"
                        placeholder="Bed # (e.g. ICU-04)"
                        value={bedInputs[req._id] || ""}
                        onChange={(e) =>
                          setBedInputs({
                            ...bedInputs,
                            [req._id]: e.target.value,
                          })
                        }
                        className="px-3 py-1.5 rounded-md border border-outline-variant bg-surface text-body-md w-40"
                      />
                      <button
                        type="button"
                        onClick={() => handleReview(req._id, "approve")}
                        className="px-3.5 py-1.5 rounded-md bg-accent text-on-accent font-label text-label-md"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReview(req._id, "reject")}
                        className="px-3.5 py-1.5 rounded-md border border-emergency text-emergency font-label text-label-md"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                  {req.status === "Approved" && (
                    <div className="flex items-center justify-between pt-1">
                      <span className="font-mono text-mono-md text-primary">
                        Bed: {req.assignedBedNumber}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleReview(req._id, "release")}
                        className="px-3.5 py-1.5 rounded-md border border-primary text-primary font-label text-label-md"
                      >
                        Release Bed
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </section>
        </div>
      </div>
    </DepartmentAdminLayout>
  );
}
