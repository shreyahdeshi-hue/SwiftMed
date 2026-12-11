import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import SuperAdminLayout from "../layouts/SuperAdminLayout";
import { getSuperDashboardApi } from "../services/api";

export default function SuperAdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSuperDashboardApi()
      .then((res) => setStats(res.data || null))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <SuperAdminLayout title="Platform Overview">
      {loading ? (
        <p className="text-body-md text-on-surface-variant">
          Loading global platform metrics...
        </p>
      ) : (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3.5">
            <div className="bg-surface rounded-lg border border-outline-variant p-4 shadow-sm">
              <p className="font-label text-label-sm text-on-surface-variant">Hospitals</p>
              <p className="font-headline text-headline-sm text-on-surface tabular-nums mt-1">
                {stats?.hospitalsCount ?? 0}
              </p>
            </div>
            <div className="bg-surface rounded-lg border border-outline-variant p-4 shadow-sm">
              <p className="font-label text-label-sm text-on-surface-variant">Departments</p>
              <p className="font-headline text-headline-sm text-on-surface tabular-nums mt-1">
                {stats?.departmentsCount ?? 0}
              </p>
            </div>
            <div className="bg-surface rounded-lg border border-outline-variant p-4 shadow-sm">
              <p className="font-label text-label-sm text-on-surface-variant">Doctors</p>
              <p className="font-headline text-headline-sm text-primary tabular-nums mt-1">
                {stats?.doctorsCount ?? 0}
              </p>
            </div>
            <div className="bg-surface rounded-lg border border-outline-variant p-4 shadow-sm">
              <p className="font-label text-label-sm text-on-surface-variant">Patients</p>
              <p className="font-headline text-headline-sm text-on-surface tabular-nums mt-1">
                {stats?.patientsCount ?? 0}
              </p>
            </div>
            <div className="bg-surface rounded-lg border border-outline-variant p-4 shadow-sm">
              <p className="font-label text-label-sm text-on-surface-variant">Appointments</p>
              <p className="font-headline text-headline-sm text-on-secondary-container tabular-nums mt-1">
                {stats?.appointmentsCount ?? 0}
              </p>
            </div>
            <div className="bg-surface rounded-lg border border-outline-variant p-4 shadow-sm">
              <p className="font-label text-label-sm text-on-surface-variant">Emergencies</p>
              <p className="font-headline text-headline-sm text-emergency tabular-nums mt-1">
                {stats?.activeEmergenciesCount ?? 0}
              </p>
            </div>
            <div className="bg-surface rounded-lg border border-outline-variant p-4 shadow-sm">
              <p className="font-label text-label-sm text-on-surface-variant">Revenue</p>
              <p className="font-headline text-headline-sm text-on-accent-container tabular-nums mt-1">
                &#8377;{stats?.totalRevenue ?? 0}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link
              to="/super-admin/manage?tab=hospitals"
              className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm hover:border-primary transition-colors"
            >
              <h2 className="font-headline text-title-lg text-on-surface">
                Manage Hospitals
              </h2>
              <p className="font-body text-body-md text-on-surface-variant mt-1">
                Register hospitals, addresses, contacts, and facilities.
              </p>
            </Link>
            <Link
              to="/super-admin/manage?tab=departments"
              className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm hover:border-primary transition-colors"
            >
              <h2 className="font-headline text-title-lg text-on-surface">
                Manage Departments
              </h2>
              <p className="font-body text-body-md text-on-surface-variant mt-1">
                Create and configure medical departments per hospital.
              </p>
            </Link>
            <Link
              to="/super-admin/manage?tab=admins"
              className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm hover:border-primary transition-colors"
            >
              <h2 className="font-headline text-title-lg text-on-surface">
                Department Admins
              </h2>
              <p className="font-body text-body-md text-on-surface-variant mt-1">
                Create, assign, activate, or deactivate Department Admins.
              </p>
            </Link>
          </div>
        </div>
      )}
    </SuperAdminLayout>
  );
}
