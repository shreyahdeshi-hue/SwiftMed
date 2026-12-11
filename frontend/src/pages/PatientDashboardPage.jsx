import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PatientLayout from "../layouts/PatientLayout";
import { useAuth } from "../context/AuthContext";
import {
  cancelAppointmentApi,
  getDoctorsApi,
  getDoctorSlotsApi,
  getMyAppointmentsApi,
  rescheduleAppointmentApi,
} from "../services/api";

export default function PatientDashboardPage() {
  const { user, profile } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState("");
  const [reschedAppt, setReschedAppt] = useState(null);
  const [reschedDate, setReschedDate] = useState("");
  const [reschedSlots, setReschedSlots] = useState([]);
  const [reschedSlot, setReschedSlot] = useState("");

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const [apptRes, docRes] = await Promise.all([
        getMyAppointmentsApi(),
        getDoctorsApi(),
      ]);
      setAppointments(apptRes.data || []);
      setDoctors((docRes.data || []).slice(0, 4));
    } catch {
      // Errors handled gracefully via empty state
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const handleCancel = async (id) => {
    setActionMsg("");
    try {
      await cancelAppointmentApi(id, "Cancelled by patient from dashboard");
      setActionMsg("Appointment cancelled.");
      await loadDashboardData();
    } catch (err) {
      setActionMsg(
        err?.response?.data?.message || "Failed to cancel appointment."
      );
    }
  };

  const openReschedule = async (appt) => {
    const iso = new Date(appt.appointmentDate).toISOString().split("T")[0];
    setReschedAppt(appt);
    setReschedDate(iso);
    setReschedSlot("");
    try {
      const res = await getDoctorSlotsApi(appt.doctorId?._id, iso);
      setReschedSlots(res.data?.slots || []);
    } catch {
      setReschedSlots([]);
    }
  };

  const handleRescheduleDateChange = async (newDate) => {
    setReschedDate(newDate);
    setReschedSlot("");
    if (!reschedAppt?.doctorId?._id || !newDate) return;
    try {
      const res = await getDoctorSlotsApi(reschedAppt.doctorId._id, newDate);
      setReschedSlots(res.data?.slots || []);
    } catch {
      setReschedSlots([]);
    }
  };

  const submitReschedule = async (e) => {
    e.preventDefault();
    if (!reschedAppt || !reschedDate || !reschedSlot) return;
    setActionMsg("");
    try {
      await rescheduleAppointmentApi(reschedAppt._id, {
        appointmentDate: reschedDate,
        timeSlot: reschedSlot,
      });
      setActionMsg("Appointment rescheduled successfully.");
      setReschedAppt(null);
      await loadDashboardData();
    } catch (err) {
      setActionMsg(
        err?.response?.data?.message || "Failed to reschedule appointment."
      );
    }
  };

  const upcomingAppointments = appointments.filter(
    (a) => a.status === "Scheduled"
  );

  return (
    <PatientLayout title="Patient Overview">
      <div className="flex flex-col gap-6">
        {/* Welcome & Profile Summary */}
        <section className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-primary-container text-primary flex items-center justify-center font-headline text-headline-sm shrink-0">
              {(user?.name || "P").charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="font-headline text-headline-sm text-on-surface">
                Namaskara, {user?.name}
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                {user?.email} &bull; Phone: {user?.phone}
                {profile?.bloodGroup ? ` · Blood Group: ${profile.bloodGroup}` : ""}
                {profile?.address?.city ? ` · ${profile.address.city}` : ""}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/patient/book"
              className="px-5 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"
            >
              Book Appointment
            </Link>
            <Link
              to="/doctors"
              className="px-4 py-2.5 rounded-md bg-surface text-primary border border-outline-variant hover:bg-primary-container font-label text-label-lg"
            >
              Find Doctors
            </Link>
          </div>
        </section>

        {actionMsg && (
          <div className="rounded-md bg-primary-container text-on-primary-container px-4 py-3 text-body-md">
            {actionMsg}
          </div>
        )}

        {/* Top Summary Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-surface rounded-lg border border-outline-variant p-6 shadow-sm flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-full bg-accent-container text-on-accent-container font-label text-label-md">
                Upcoming Visit
              </span>
              <span className="font-mono text-mono-md text-on-surface-variant">
                {upcomingAppointments[0]
                  ? `${new Date(upcomingAppointments[0].appointmentDate).toLocaleDateString()} · ${upcomingAppointments[0].timeSlot}`
                  : "None"}
              </span>
            </div>
            {upcomingAppointments[0] ? (
              <div>
                <h3 className="font-headline text-title-lg text-on-surface">
                  {upcomingAppointments[0].doctorId?.userId?.name || "Doctor"}
                </h3>
                <p className="font-body text-body-md text-on-surface-variant">
                  {upcomingAppointments[0].departmentId?.name} &middot;{" "}
                  {upcomingAppointments[0].hospitalId?.name}
                </p>
              </div>
            ) : (
              <p className="font-body text-body-md text-on-surface-variant">
                You have no scheduled appointments yet.
              </p>
            )}
            <Link
              to="/patient/book"
              className="font-label text-label-lg text-on-primary-container hover:underline"
            >
              Schedule New Appointment
            </Link>
          </div>

          <div className="bg-surface rounded-lg border border-outline-variant p-6 shadow-sm flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-md">
                Total Bookings
              </span>
              <span className="font-mono text-mono-md text-on-surface-variant">
                {appointments.length}
              </span>
            </div>
            <div>
              <h3 className="font-headline text-title-lg text-on-surface">
                {upcomingAppointments.length} Scheduled
              </h3>
              <p className="font-body text-body-md text-on-surface-variant">
                Manage or cancel upcoming visits directly below.
              </p>
            </div>
            <Link
              to="/hospitals"
              className="font-label text-label-lg text-on-primary-container hover:underline"
            >
              Browse Hospitals
            </Link>
          </div>

          <div className="bg-emergency-container rounded-lg border border-emergency/30 p-6 flex flex-col justify-between gap-4">
            <div>
              <h3 className="font-headline text-title-lg text-on-emergency-container">
                24/7 Emergency Assistance
              </h3>
              <p className="font-body text-body-md text-on-emergency-container mt-1">
                In an urgent medical emergency, call India&apos;s National
                Emergency Number directly.
              </p>
            </div>
            <a
              href="tel:112"
              className="w-full py-2.5 px-4 rounded-md bg-emergency text-on-emergency font-label text-label-lg text-center hover:opacity-90"
            >
              Call 112 Now
            </a>
          </div>
        </div>

        {/* My Appointments & Available Doctors */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-surface rounded-lg border border-outline-variant p-6 shadow-sm flex flex-col gap-4">
            <h3 className="font-headline text-title-lg text-on-surface">
              My Appointments
            </h3>
            {loading ? (
              <p className="text-body-md text-on-surface-variant">
                Loading appointments...
              </p>
            ) : appointments.length === 0 ? (
              <p className="text-body-md text-on-surface-variant">
                No appointments booked yet.
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {appointments.map((appt) => (
                  <div
                    key={appt._id}
                    className="p-4 rounded-lg bg-surface-container-low border border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-label text-label-lg text-on-surface">
                        {appt.doctorId?.userId?.name || "Doctor"} &middot;{" "}
                        <span className="font-mono text-label-md text-primary">
                          {appt.bookingCode}
                        </span>
                      </p>
                      <p className="font-body text-body-md text-on-surface-variant">
                        {appt.departmentId?.name} &middot;{" "}
                        {appt.hospitalId?.name}
                      </p>
                      <p className="font-mono text-mono-md text-on-surface-variant">
                        {new Date(appt.appointmentDate).toLocaleDateString()} at{" "}
                        {appt.timeSlot} &bull; {appt.status}
                      </p>
                    </div>
                    {appt.status === "Scheduled" && (
                      <div className="flex flex-wrap gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => openReschedule(appt)}
                          className="px-3.5 py-2 rounded-md border border-primary text-primary hover:bg-primary-container font-label text-label-md"
                        >
                          Reschedule
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCancel(appt._id)}
                          className="px-3.5 py-2 rounded-md border border-emergency text-emergency hover:bg-emergency-container font-label text-label-md"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {reschedAppt && (
            <form
              onSubmit={submitReschedule}
              className="lg:col-span-2 bg-surface rounded-xl border border-primary p-6 shadow-sm space-y-4"
            >
              <div className="flex justify-between items-center">
                <h3 className="font-headline text-title-lg">
                  Reschedule {reschedAppt.bookingCode} ({reschedAppt.doctorId?.userId?.name})
                </h3>
                <button
                  type="button"
                  onClick={() => setReschedAppt(null)}
                  className="text-label-md text-on-surface-variant hover:underline"
                >
                  Close
                </button>
              </div>
              <div className="flex flex-wrap gap-4 items-end">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">New Date</span>
                  <input
                    type="date"
                    min={new Date().toISOString().split("T")[0]}
                    value={reschedDate}
                    onChange={(e) => handleRescheduleDateChange(e.target.value)}
                    className="px-3 py-2 rounded-md border border-outline-variant text-body-md"
                  />
                </label>
                <div className="flex flex-wrap gap-2">
                  {reschedSlots.map((s) => (
                    <button
                      key={s.time}
                      type="button"
                      disabled={!s.available}
                      onClick={() => setReschedSlot(s.time)}
                      className={`px-3 py-2 rounded-md font-mono text-label-md ${
                        !s.available
                          ? "bg-surface-container-low text-outline line-through cursor-not-allowed"
                          : reschedSlot === s.time
                          ? "bg-primary text-on-primary"
                          : "border border-outline-variant"
                      }`}
                    >
                      {s.time}
                    </button>
                  ))}
                </div>
                <button
                  type="submit"
                  disabled={!reschedSlot}
                  className="px-5 py-2 rounded-md bg-primary text-on-primary font-label text-label-md disabled:opacity-50"
                >
                  Confirm Reschedule
                </button>
              </div>
            </form>
          )}

          <section className="bg-surface rounded-lg border border-outline-variant p-6 shadow-sm flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-title-lg text-on-surface">
                Available Doctors
              </h3>
              <Link
                to="/doctors"
                className="font-label text-label-md text-on-primary-container hover:underline"
              >
                Search All
              </Link>
            </div>
            {loading ? (
              <p className="text-body-md text-on-surface-variant">
                Loading doctors...
              </p>
            ) : doctors.length === 0 ? (
              <p className="text-body-md text-on-surface-variant">
                No verified active doctors available yet.
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {doctors.map((doc) => (
                  <div
                    key={doc._id}
                    className="p-4 rounded-lg bg-surface-container-low border border-outline-variant flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-label text-label-lg text-on-surface">
                        {doc.userId?.name || "Doctor"}
                      </p>
                      <p className="font-body text-body-md text-on-surface-variant">
                        {doc.specialization} &middot; {doc.hospitalId?.name}
                      </p>
                      <p className="font-mono text-mono-md text-on-surface">
                        Fee: &#8377;{doc.consultationFee}
                      </p>
                    </div>
                    <Link
                      to={`/patient/book?doctorId=${doc._id}`}
                      className="px-3.5 py-2 rounded-md bg-primary text-on-primary font-label text-label-md shrink-0"
                    >
                      Book
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </PatientLayout>
  );
}
