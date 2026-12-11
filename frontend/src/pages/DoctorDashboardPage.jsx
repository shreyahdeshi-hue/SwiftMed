import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DoctorLayout from "../layouts/DoctorLayout";
import {
  getDoctorAppointmentsApi,
  getDoctorProfileApi,
  updateDoctorAppointmentStatusApi,
} from "../services/api";

export default function DoctorDashboardPage() {
  const [doctor, setDoctor] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [profRes, apptRes] = await Promise.all([
        getDoctorProfileApi(),
        getDoctorAppointmentsApi(),
      ]);
      setDoctor(profRes.data || null);
      setAppointments(apptRes.data || []);
    } catch {
      setStatusMessage("Failed to load doctor dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleStatusChange = async (id, status) => {
    setStatusMessage("");
    try {
      await updateDoctorAppointmentStatusApi(id, { status });
      setStatusMessage(`Appointment marked as ${status}.`);
      await loadData();
    } catch (err) {
      setStatusMessage(
        err?.response?.data?.message || "Could not update appointment status."
      );
    }
  };

  const scheduledCount = appointments.filter(
    (a) => a.status === "Scheduled"
  ).length;
  const inProgressCount = appointments.filter(
    (a) => a.status === "In Progress"
  ).length;
  const completedCount = appointments.filter(
    (a) => a.status === "Completed"
  ).length;

  return (
    <DoctorLayout title="Doctor Dashboard">
      <div className="flex flex-col gap-6">
        {/* Doctor Profile Summary */}
        {doctor && (
          <section className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-headline text-headline-sm shrink-0">
                {(doctor.userId?.name || "D").charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="font-headline text-headline-sm text-on-surface">
                  {doctor.userId?.name}
                </h2>
                <p className="font-label text-label-lg text-primary">
                  {doctor.specialization} &middot;{" "}
                  {(doctor.qualifications || []).join(", ")}
                </p>
                <p className="font-body text-body-md text-on-surface-variant">
                  {doctor.departmentId?.name} &middot; {doctor.hospitalId?.name}{" "}
                  &bull; Fee: &#8377;{doctor.consultationFee}
                </p>
              </div>
            </div>
            <span className="self-start md:self-center px-3 py-1 rounded-full bg-accent-container text-on-accent-container font-label text-label-md">
              Verified &amp; Active
            </span>
          </section>
        )}

        {statusMessage && (
          <div className="rounded-md bg-primary-container text-on-primary-container px-4 py-3 text-body-md">
            {statusMessage}
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-surface rounded-lg border border-outline-variant p-5 shadow-sm">
            <p className="font-label text-label-md text-on-surface-variant">
              Total Assigned
            </p>
            <p className="font-headline text-headline-md text-on-surface tabular-nums mt-1">
              {appointments.length}
            </p>
          </div>
          <div className="bg-surface rounded-lg border border-outline-variant p-5 shadow-sm">
            <p className="font-label text-label-md text-on-surface-variant">
              Scheduled
            </p>
            <p className="font-headline text-headline-md text-primary tabular-nums mt-1">
              {scheduledCount}
            </p>
          </div>
          <div className="bg-surface rounded-lg border border-outline-variant p-5 shadow-sm">
            <p className="font-label text-label-md text-on-surface-variant">
              In Progress
            </p>
            <p className="font-headline text-headline-md text-on-secondary-container tabular-nums mt-1">
              {inProgressCount}
            </p>
          </div>
          <div className="bg-surface rounded-lg border border-outline-variant p-5 shadow-sm">
            <p className="font-label text-label-md text-on-surface-variant">
              Completed
            </p>
            <p className="font-headline text-headline-md text-on-accent-container tabular-nums mt-1">
              {completedCount}
            </p>
          </div>
        </div>

        {/* Assigned Appointments List */}
        <section className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm flex flex-col gap-4">
          <h2 className="font-headline text-title-lg text-on-surface">
            Assigned Patient Appointments
          </h2>

          {loading ? (
            <p className="text-body-md text-on-surface-variant">
              Loading assigned appointments...
            </p>
          ) : appointments.length === 0 ? (
            <p className="text-body-md text-on-surface-variant">
              No appointments assigned to you yet.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {appointments.map((appt) => (
                <div
                  key={appt._id}
                  className="p-4 rounded-lg bg-surface-container-low border border-outline-variant flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-label text-label-lg text-on-surface">
                        {appt.patientId?.userId?.name || "Patient"}
                      </p>
                      <span className="font-mono text-label-md text-primary">
                        {appt.bookingCode}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
                        {appt.status}
                      </span>
                    </div>
                    <p className="font-body text-body-md text-on-surface-variant">
                      {new Date(appt.appointmentDate).toLocaleDateString()} at{" "}
                      {appt.timeSlot}
                      {appt.patientId?.bloodGroup
                        ? ` · Blood Group: ${appt.patientId.bloodGroup}`
                        : ""}
                      {appt.reason ? ` · Reason: ${appt.reason}` : ""}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <select
                      aria-label={`Update status for ${appt.bookingCode}`}
                      value={appt.status}
                      onChange={(e) =>
                        handleStatusChange(appt._id, e.target.value)
                      }
                      className="px-3 py-2 rounded-md border border-outline-variant bg-surface font-body text-label-md"
                    >
                      <option value="Scheduled">Scheduled</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                      <option value="No-Show">No-Show</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                    <Link
                      to={`/doctor/appointments/${appt._id}`}
                      className="px-4 py-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"
                    >
                      Consult &amp; Prescribe
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </DoctorLayout>
  );
}
