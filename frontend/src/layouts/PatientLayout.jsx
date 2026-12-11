import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NAV_ITEMS = [
  { to: "/patient/dashboard", icon: "dashboard", label: "Overview" },
  { to: "/patient/profile", icon: "person", label: "My Profile" },
  { to: "/doctors", icon: "person_search", label: "Find Doctors" },
  { to: "/patient/book", icon: "calendar_add_on", label: "Book Appointment" },
  { to: "/patient/prescriptions", icon: "prescriptions", label: "Prescriptions" },
  { to: "/patient/records", icon: "folder_shared", label: "Medical Records" },
  { to: "/patient/rooms", icon: "bed", label: "Rooms & Beds" },
  { to: "/patient/billing", icon: "receipt_long", label: "Billing & Payments" },
  { to: "/patient/notifications", icon: "notifications", label: "Notifications" },
  { to: "/emergency", icon: "emergency", label: "Emergency & Ambulance" },
  { to: "/hospitals", icon: "local_hospital", label: "Hospitals" },
];

export default function PatientLayout({ title = "Patient Overview", children }) {
  const { user, logout } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navClass = ({ isActive }) =>
    isActive
      ? "flex items-center gap-3 px-3 py-2.5 rounded-md bg-primary-container text-on-primary-container font-label text-label-lg"
      : "flex items-center gap-3 px-3 py-2.5 rounded-md text-on-surface-variant hover:bg-surface-container-low font-label text-label-lg";

  return (
    <div className="min-h-screen flex bg-surface-secondary text-on-surface">
      {/* Desktop Sidebar */}
      <aside className="w-64 shrink-0 bg-surface border-r border-outline-variant min-h-screen hidden lg:flex flex-col justify-between p-4">
        <div className="flex flex-col gap-6">
          <Link to="/" className="flex items-center gap-3 px-2 py-1">
            <div className="w-9 h-9 rounded-md bg-primary text-on-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-xl" aria-hidden="true">
                local_hospital
              </span>
            </div>
            <div>
              <span className="font-headline text-title-lg text-on-surface block leading-none">
                SwiftMed
              </span>
              <span className="font-label text-label-sm text-on-surface-variant">
                Patient Portal
              </span>
            </div>
          </Link>

          <nav aria-label="Patient Sidebar" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.to} to={item.to} className={navClass}>
                <span className="material-symbols-outlined text-xl" aria-hidden="true">
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-md text-on-surface-variant hover:bg-emergency-container hover:text-on-emergency-container font-label text-label-lg transition-colors"
        >
          <span className="material-symbols-outlined text-xl" aria-hidden="true">
            logout
          </span>
          <span>Logout</span>
        </button>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-on-surface/40"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative w-64 bg-surface h-full flex flex-col justify-between p-4 z-10">
            <div className="flex flex-col gap-6">
              <div className="flex items-center justify-between">
                <span className="font-headline text-title-lg text-on-surface">
                  SwiftMed
                </span>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="p-1.5 rounded-md text-on-surface-variant"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
              <nav className="flex flex-col gap-1">
                {NAV_ITEMS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setDrawerOpen(false)}
                    className={navClass}
                  >
                    <span className="material-symbols-outlined text-xl">
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </nav>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-3 px-3 py-2.5 rounded-md text-emergency hover:bg-emergency-container font-label text-label-lg"
            >
              <span className="material-symbols-outlined text-xl">logout</span>
              <span>Logout</span>
            </button>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-surface border-b border-outline-variant px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open patient menu"
              className="lg:hidden p-2 rounded-md border border-outline-variant text-on-surface-variant"
            >
              <span className="material-symbols-outlined">menu</span>
            </button>
            <h1 className="font-headline text-title-lg text-on-surface">
              {title}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="tel:112"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-emergency text-on-emergency font-label text-label-md hover:opacity-90"
            >
              <span className="material-symbols-outlined text-base" aria-hidden="true">
                emergency
              </span>
              <span>Emergency 112</span>
            </a>
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-full bg-primary-container text-primary flex items-center justify-center font-label text-label-lg">
                {(user?.name || "P").charAt(0).toUpperCase()}
              </div>
              <span className="hidden sm:inline font-label text-label-lg text-on-surface">
                {user?.name}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
