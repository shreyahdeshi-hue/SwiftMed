import { Link } from "react-router-dom";

const PORTAL_CARDS = [
  {
    title: "Patient Portal",
    description:
      "Book doctor appointments, view rooms and bills, track emergency requests, and manage your health profile.",
    icon: "personal_injury",
    iconBg: "bg-primary-container text-primary",
    loginTo: "/login",
    loginLabel: "Patient Login",
    secondaryTo: "/register",
    secondaryLabel: "Register",
  },
  {
    title: "Doctor Portal",
    description:
      "Manage assigned patient appointments, record clinical consultations, and issue digital prescriptions.",
    icon: "stethoscope",
    iconBg: "bg-secondary-container text-on-secondary-container",
    loginTo: "/doctor/login",
    loginLabel: "Doctor Login",
    secondaryTo: "/doctor/register",
    secondaryLabel: "Register",
  },
  {
    title: "Department Admin Portal",
    description:
      "Manage doctors, room & ICU bed availability, appointments, and emergency dispatch for your assigned department.",
    icon: "domain",
    iconBg: "bg-accent-container text-on-accent-container",
    loginTo: "/department-admin/login",
    loginLabel: "Department Admin Login",
  },
  {
    title: "Super Admin Portal",
    description:
      "Platform-wide governance across hospitals, departments, department administrators, doctors, and audit logs.",
    icon: "admin_panel_settings",
    iconBg: "bg-primary-container text-on-primary-container",
    loginTo: "/super-admin/login",
    loginLabel: "Super Admin Login",
  },
];

export default function PortalLoginSelectionPage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface-secondary text-on-surface">
      <header className="bg-surface border-b border-outline-variant">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-primary text-on-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                local_hospital
              </span>
            </div>
            <span className="font-headline text-title-lg text-on-surface">
              SwiftMed
            </span>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-label text-label-lg text-primary hover:underline"
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to Home</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-6 py-12 sm:py-16 flex flex-col justify-center gap-10">
        <div className="text-center max-w-2xl mx-auto flex flex-col gap-3">
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
            Choose Your SwiftMed Portal
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant">
            Select your role below to sign in securely or register a new patient
            account.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {PORTAL_CARDS.map((card) => (
            <article
              key={card.title}
              className="bg-surface rounded-lg border border-outline-variant p-8 shadow-sm flex flex-col justify-between gap-6 h-full"
            >
              <div className="flex items-start gap-4">
                <span
                  className={`w-14 h-14 rounded-lg ${card.iconBg} flex items-center justify-center shrink-0`}
                >
                  <span className="material-symbols-outlined text-3xl" aria-hidden="true">
                    {card.icon}
                  </span>
                </span>
                <div>
                  <h2 className="font-headline text-headline-sm text-on-surface">
                    {card.title}
                  </h2>
                  <p className="font-body text-body-md text-on-surface-variant mt-1">
                    {card.description}
                  </p>
                </div>
              </div>

              <footer className="flex flex-wrap items-center gap-3 pt-4 border-t border-outline-variant">
                <Link
                  to={card.loginTo}
                  className="flex-1 text-center py-3 px-4 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg transition-colors duration-state-change"
                >
                  {card.loginLabel}
                </Link>
                {card.secondaryTo && (
                  <Link
                    to={card.secondaryTo}
                    className="py-3 px-5 rounded-md bg-surface text-primary border border-primary hover:bg-primary-container font-label text-label-lg transition-colors duration-state-change"
                  >
                    {card.secondaryLabel}
                  </Link>
                )}
              </footer>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
