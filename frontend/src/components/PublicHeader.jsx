import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function PublicHeader() {
  const { isAuthenticated, user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate("/");
  };

  const navLinkClass = ({ isActive }) =>
    isActive
      ? "font-label text-label-lg text-primary border-b-2 border-primary py-1"
      : "font-label text-label-lg text-on-surface-variant hover:text-primary transition-colors duration-state-change";

  return (
    <header className="sticky top-0 z-40 bg-surface border-b border-outline-variant">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
        <Link to="/" className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-md bg-primary text-on-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-xl sm:text-2xl" aria-hidden="true">
              local_hospital
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-headline text-title-md sm:text-title-lg text-on-surface leading-none">
              SwiftMed
            </span>
            <span className="hidden sm:block font-label text-label-sm text-on-surface-variant">
              Smart Healthcare
            </span>
          </div>
        </Link>

        <nav aria-label="Primary" className="hidden lg:flex items-center gap-6">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <a
            href="/#about"
            className="font-label text-label-lg text-on-surface-variant hover:text-primary transition-colors duration-state-change"
          >
            About
          </a>
          <NavLink to="/hospitals" className={navLinkClass}>
            Hospitals
          </NavLink>
          <a
            href="/#departments"
            className="font-label text-label-lg text-on-surface-variant hover:text-primary transition-colors duration-state-change"
          >
            Departments
          </a>
          <NavLink to="/doctors" className={navLinkClass}>
            Find Doctors
          </NavLink>
          <NavLink to="/portals" className={navLinkClass}>
            Portals
          </NavLink>
          <a
            href="/#contact"
            className="font-label text-label-lg text-on-surface-variant hover:text-primary transition-colors duration-state-change"
          >
            Contact
          </a>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {isAuthenticated && user?.role === "patient" ? (
            <>
              <Link
                to="/patient/dashboard"
                className="px-3.5 py-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg transition-colors duration-state-change"
              >
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="hidden sm:inline-flex px-3.5 py-2 rounded-md text-on-surface-variant border border-outline-variant hover:bg-surface-container-low font-label text-label-lg transition-colors duration-state-change"
              >
                Logout
              </button>
            </>
          ) : isAuthenticated && user?.role === "doctor" ? (
            <>
              <Link
                to="/doctor/dashboard"
                className="px-3.5 py-2 rounded-md bg-secondary text-on-secondary hover:opacity-90 font-label text-label-lg transition-opacity duration-state-change"
              >
                Doctor Portal
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="hidden sm:inline-flex px-3.5 py-2 rounded-md text-on-surface-variant border border-outline-variant hover:bg-surface-container-low font-label text-label-lg transition-colors duration-state-change"
              >
                Logout
              </button>
            </>
          ) : isAuthenticated && user?.role === "department_admin" ? (
            <>
              <Link
                to="/department-admin/dashboard"
                className="px-3.5 py-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg transition-colors duration-state-change"
              >
                Dept Admin
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="hidden sm:inline-flex px-3.5 py-2 rounded-md text-on-surface-variant border border-outline-variant hover:bg-surface-container-low font-label text-label-lg transition-colors duration-state-change"
              >
                Logout
              </button>
            </>
          ) : isAuthenticated && user?.role === "super_admin" ? (
            <>
              <Link
                to="/super-admin/dashboard"
                className="px-3.5 py-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg transition-colors duration-state-change"
              >
                Super Admin
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="hidden sm:inline-flex px-3.5 py-2 rounded-md text-on-surface-variant border border-outline-variant hover:bg-surface-container-low font-label text-label-lg transition-colors duration-state-change"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/portals"
                className="px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-md text-primary border border-outline-variant hover:bg-primary-container font-label text-xs sm:text-label-lg whitespace-nowrap transition-colors duration-state-change"
              >
                Portal Login
              </Link>
              <Link
                to="/register"
                className="hidden sm:inline-flex px-3.5 py-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg transition-colors duration-state-change"
              >
                Register
              </Link>
            </>
          )}

          <Link
            to="/emergency"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-md bg-emergency text-on-emergency hover:opacity-90 font-label text-label-lg transition-opacity duration-state-change shadow-sm"
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">
              emergency
            </span>
            <span className="hidden sm:inline">Emergency</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="lg:hidden p-1.5 sm:p-2 rounded-md border border-outline-variant text-on-surface-variant hover:bg-surface-container-low"
          >
            <span className="material-symbols-outlined text-xl">
              {mobileOpen ? "close" : "menu"}
            </span>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="lg:hidden border-t border-outline-variant bg-surface px-4 py-4 flex flex-col gap-3">
          <Link to="/" onClick={() => setMobileOpen(false)} className="font-label text-label-lg text-on-surface py-1">
            Home
          </Link>
          <Link to="/hospitals" onClick={() => setMobileOpen(false)} className="font-label text-label-lg text-on-surface py-1">
            Hospitals
          </Link>
          <Link to="/doctors" onClick={() => setMobileOpen(false)} className="font-label text-label-lg text-on-surface py-1">
            Find Doctors
          </Link>
          <Link to="/portals" onClick={() => setMobileOpen(false)} className="font-label text-label-lg text-on-surface py-1">
            Portal Login
          </Link>
          {isAuthenticated && user?.role === "patient" ? (
            <>
              <Link to="/patient/dashboard" onClick={() => setMobileOpen(false)} className="font-label text-label-lg text-primary py-1">
                Patient Dashboard
              </Link>
              <button type="button" onClick={handleLogout} className="text-left font-label text-label-lg text-emergency py-1">
                Logout
              </button>
            </>
          ) : isAuthenticated && user?.role === "department_admin" ? (
            <>
              <Link
                to="/department-admin/dashboard"
                className="px-3.5 py-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg transition-colors duration-state-change"
              >
                Dept Admin
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="hidden sm:inline-flex px-3.5 py-2 rounded-md text-on-surface-variant border border-outline-variant hover:bg-surface-container-low font-label text-label-lg transition-colors duration-state-change"
              >
                Logout
              </button>
            </>
          ) : (
            <Link to="/register" onClick={() => setMobileOpen(false)} className="font-label text-label-lg text-primary py-1">
              Create Patient Account
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}
