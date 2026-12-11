import { useCallback, useEffect, useState } from "react";
import DepartmentAdminLayout from "../layouts/DepartmentAdminLayout";
import {
  getDeptAppointmentsApi,
  updateDeptAppointmentStatusApi,
} from "../services/api";

export default function DepartmentAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getDeptAppointmentsApi();
      setAppointments(res.data || []);
    } catch {
      setMessage("Failed to load department appointments.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const handleStatusChange = async (id, status) => {
    setMessage("");
    try {
      await updateDeptAppointmentStatusApi(id, { status });
      setMessage(`Appointment updated to ${status}.`);
      await loadAppointments();
    } catch (err) {
      setMessage(err?.response?.data?.message || "Update failed.");
    }
  };

  return (
    <DepartmentAdminLayout title="Department Appointments">
      <div className="flex flex-col gap-6">
        {message && (
          <div className="rounded-md bg-primary-container text-on-primary-container px-4 py-3 text-body-md">
            {message}
          </div>
        )}

        <section className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm">
          {loading ? (
            <p className="text-body-md text-on-surface-variant">
              Loading department appointments...
            </p>
          ) : appointments.length === 0 ? (
            <p className="text-body-md text-on-surface-variant">
              No appointments found in this department.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {appointments.map((appt) => (
                <div
                  key={appt._id}
                  className="p-4 rounded-lg bg-surface-container-low border border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-label text-label-lg text-on-surface">
                      {appt.patientId?.userId?.name || "Patient"} &rarr;{" "}
                      {appt.doctorId?.userId?.name || "Doctor"} &middot;{" "}
                      <span className="font-mono text-label-md text-primary">
                        {appt.bookingCode}
                      </span>
                    </p>
                    <p className="font-body text-body-md text-on-surface-variant">
                      {new Date(appt.appointmentDate).toLocaleDateString()} at{" "}
                      {appt.timeSlot} &bull; Status: {appt.status}
                    </p>
                  </div>
                  <select
                    value={appt.status}
                    onChange={(e) => handleStatusChange(appt._id, e.target.value)}
                    className="px-3 py-2 rounded-md border border-outline-variant bg-surface text-label-md"
                  >
                    <option value="Scheduled">Scheduled</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="No-Show">No-Show</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </DepartmentAdminLayout>
  );
}
