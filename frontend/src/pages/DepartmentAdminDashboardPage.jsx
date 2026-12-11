import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DepartmentAdminLayout from "../layouts/DepartmentAdminLayout";
import { getDeptDashboardApi } from "../services/api";

export default function DepartmentAdminDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getDeptDashboardApi()
      .then((res) => setDashboard(res.data || null))
      .catch((err) =>
        setError(
          err?.response?.data?.message || "Failed to load department dashboard."
        )
      )
      .finally(() => setLoading(false));
  }, []);

  const stats = dashboard?.stats || {};

  return (
    <DepartmentAdminLayout
      title="Dashboard"
      departmentName={dashboard?.department?.name}
      hospitalName={dashboard?.hospital?.name}
    >
      {loading ? (
        <p className="text-body-md text-on-surface-variant">
          Loading department dashboard...
        </p>
      ) : error ? (
        <div className="rounded-md bg-emergency-container text-on-emergency-container p-4 text-body-md">
          {error}
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {/* Verified Department Banner */}
          <section className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-md">
                Department Code: {dashboard?.department?.code}
              </span>
              <h2 className="font-headline text-headline-sm text-on-surface mt-2">
                {dashboard?.department?.name} Department
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                {dashboard?.hospital?.name} &bull;{" "}
                {dashboard?.hospital?.address?.city}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/department-admin/doctors"
                className="px-5 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"
              >
                Manage Doctors
              </Link>
              <Link
                to="/department-admin/appointments"
                className="px-4 py-2.5 rounded-md border border-outline-variant text-primary hover:bg-primary-container font-label text-label-lg"
              >
                View Appointments
              </Link>
            </div>
          </section>

          {/* KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="bg-surface rounded-lg border border-outline-variant p-4 shadow-sm">
              <p className="font-label text-label-sm text-on-surface-variant">
                Total Doctors
              </p>
              <p className="font-headline text-headline-sm text-on-surface tabular-nums mt-1">
                {stats.totalDoctors ?? 0}
              </p>
            </div>
            <div className="bg-surface rounded-lg border border-outline-variant p-4 shadow-sm">
              <p className="font-label text-label-sm text-on-surface-variant">
                Active Doctors
              </p>
              <p className="font-headline text-headline-sm text-on-accent-container tabular-nums mt-1">
                {stats.activeDoctors ?? 0}
              </p>
            </div>
            <div className="bg-surface rounded-lg border border-outline-variant p-4 shadow-sm">
              <p className="font-label text-label-sm text-on-surface-variant">
                Pending / Inactive
              </p>
              <p className="font-headline text-headline-sm text-warning tabular-nums mt-1">
                {stats.inactiveDoctors ?? 0}
              </p>
            </div>
            <div className="bg-surface rounded-lg border border-outline-variant p-4 shadow-sm">
              <p className="font-label text-label-sm text-on-surface-variant">
                Scheduled Appts
              </p>
              <p className="font-headline text-headline-sm text-primary tabular-nums mt-1">
                {stats.scheduledAppointments ?? 0}
              </p>
            </div>
            <div className="bg-surface rounded-lg border border-outline-variant p-4 shadow-sm">
              <p className="font-label text-label-sm text-on-surface-variant">
                Available Beds
              </p>
              <p className="font-headline text-headline-sm text-on-accent-container tabular-nums mt-1">
                {stats.availableBeds ?? 0} / {stats.totalBeds ?? 0}
              </p>
            </div>
            <div className="bg-surface rounded-lg border border-outline-variant p-4 shadow-sm">
              <p className="font-label text-label-sm text-on-surface-variant">
                Active Emergencies
              </p>
              <p className="font-headline text-headline-sm text-emergency tabular-nums mt-1">
                {stats.activeEmergencies ?? 0}
              </p>
            </div>
          </div>
        </div>
      )}
    </DepartmentAdminLayout>
  );
}
