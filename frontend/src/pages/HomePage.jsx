import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PublicHeader from "../components/PublicHeader";
import PublicFooter from "../components/PublicFooter";
import {
  getDepartmentsApi,
  getDoctorsApi,
  getHospitalsApi,
} from "../services/api";

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [hospitals, setHospitals] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    const loadPublicData = async () => {
      try {
        const [hospRes, deptRes, docRes] = await Promise.all([
          getHospitalsApi(),
          getDepartmentsApi(),
          getDoctorsApi(),
        ]);
        if (!active) return;
        setHospitals((hospRes.data || []).slice(0, 3));
        setDepartments((deptRes.data || []).slice(0, 8));
        setDoctors((docRes.data || []).slice(0, 4));
      } catch {
        // Keep empty states cleanly if backend is offline
      } finally {
        if (active) setLoading(false);
      }
    };
    loadPublicData();
    return () => {
      active = false;
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/doctors?search=${encodeURIComponent(q)}` : "/doctors");
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <PublicHeader />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-surface-secondary border-b border-outline-variant">
          <div className="max-w-7xl mx-auto px-6 py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 flex flex-col gap-6">
              <span className="inline-flex items-center gap-2 self-start px-3.5 py-1.5 rounded-full bg-accent-container text-on-accent-container">
                <span className="w-2 h-2 rounded-full bg-accent" aria-hidden="true" />
                <span className="font-label text-label-md">
                  24/7 Rural &amp; Urban Care Network
                </span>
              </span>

              <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface">
                Healthcare Within Everyone&apos;s Reach
              </h1>

              <p className="font-body text-body-lg text-on-surface-variant max-w-prose">
                Connecting rural and remote communities with trusted doctors,
                nearby hospitals, digital medical records, and rapid ambulance
                dispatch — all in one clear, easy-to-use platform.
              </p>

              {/* Search Bar */}
              <form
                onSubmit={handleSearch}
                className="bg-surface p-2 rounded-lg border border-outline-variant shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
              >
                <div className="relative flex-1 flex items-center">
                  <span
                    className="material-symbols-outlined absolute left-3.5 text-on-surface-variant text-xl pointer-events-none"
                    aria-hidden="true"
                  >
                    search
                  </span>
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    aria-label="Search doctors, hospitals, or specializations"
                    placeholder="Search doctor, hospital, or specialization (e.g. Cardiology)..."
                    className="w-full pl-11 pr-4 py-3 rounded-md border-0 bg-transparent text-on-surface placeholder:text-on-surface-variant/70 font-body text-body-md focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg transition-colors duration-state-change shrink-0"
                >
                  Search Care
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/doctors"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg transition-colors duration-state-change shadow-sm"
                >
                  <span className="material-symbols-outlined text-lg" aria-hidden="true">
                    person_search
                  </span>
                  <span>Find a Doctor</span>
                </Link>
                <Link
                  to="/patient/book"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-surface text-primary border border-primary hover:bg-primary-container font-label text-label-lg transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-lg" aria-hidden="true">
                    calendar_month
                  </span>
                  <span>Book Appointment</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-xl border border-outline-variant bg-surface p-8 shadow-md flex flex-col gap-5">
                <div className="w-14 h-14 rounded-lg bg-primary-container text-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-3xl">
                    health_and_safety
                  </span>
                </div>
                <h2 className="font-headline text-headline-sm text-on-surface">
                  Immediate Care &amp; Emergency Support
                </h2>
                <p className="font-body text-body-md text-on-surface-variant">
                  Book verified specialists online, view your medical history,
                  or call national emergency services directly in critical
                  situations.
                </p>
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="p-3.5 rounded-lg bg-surface-container-low border border-outline-variant">
                    <span className="font-headline text-title-lg text-primary block">
                      {hospitals.length}
                    </span>
                    <span className="font-body text-label-md text-on-surface-variant">
                      Partner Hospitals
                    </span>
                  </div>
                  <div className="p-3.5 rounded-lg bg-surface-container-low border border-outline-variant">
                    <span className="font-headline text-title-lg text-secondary block">
                      {doctors.length}
                    </span>
                    <span className="font-body text-label-md text-on-surface-variant">
                      Verified Doctors
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Nearby Hospitals Section */}
        <section className="max-w-7xl mx-auto px-6 py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
                Partner Hospitals
              </h2>
              <p className="font-body text-body-md text-on-surface-variant mt-1">
                Verified partner hospitals with specialist care and facilities.
              </p>
            </div>
            <Link
              to="/hospitals"
              className="inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:underline"
            >
              <span>View All Hospitals</span>
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                arrow_forward
              </span>
            </Link>
          </div>

          {loading ? (
            <p className="text-body-md text-on-surface-variant">
              Loading hospitals...
            </p>
          ) : hospitals.length === 0 ? (
            <div className="rounded-lg border border-outline-variant bg-surface-container-low p-6 text-body-md text-on-surface-variant">
              No active hospitals registered in the database yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {hospitals.map((hospital) => (
                <article
                  key={hospital._id}
                  className="bg-surface rounded-lg border border-outline-variant overflow-hidden shadow-sm flex flex-col justify-between h-full p-6 gap-4"
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-accent-container text-on-accent-container font-label text-label-md">
                        {hospital.operatingHours || "24/7"}
                      </span>
                      <span className="font-mono text-mono-md text-on-surface-variant">
                        {hospital.address?.city}
                      </span>
                    </div>
                    <h3 className="font-headline text-title-lg text-on-surface">
                      {hospital.name}
                    </h3>
                    <p className="font-body text-body-md text-on-surface-variant">
                      {hospital.address?.street}, {hospital.address?.city},{" "}
                      {hospital.address?.district}
                    </p>
                    {hospital.facilities?.length > 0 && (
                      <p className="font-body text-label-md text-on-surface-variant">
                        Facilities: {hospital.facilities.slice(0, 3).join(" · ")}
                      </p>
                    )}
                  </div>
                  <footer>
                    <Link
                      to={`/doctors?hospitalId=${hospital._id}`}
                      className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-md bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary font-label text-label-lg transition-colors duration-state-change"
                    >
                      View Doctors
                    </Link>
                  </footer>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Medical Departments */}
        <section
          id="departments"
          className="bg-surface-secondary border-y border-outline-variant"
        >
          <div className="max-w-7xl mx-auto px-6 py-16">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
                  Medical Departments
                </h2>
                <p className="font-body text-body-md text-on-surface-variant mt-1">
                  Choose a specialty to browse verified doctors and available slots.
                </p>
              </div>
              <Link
                to="/doctors"
                className="inline-flex items-center gap-1.5 font-label text-label-lg text-on-primary-container hover:underline"
              >
                <span>Find Doctors</span>
                <span className="material-symbols-outlined text-lg" aria-hidden="true">
                  arrow_forward
                </span>
              </Link>
            </div>

            {departments.length === 0 ? (
              <div className="rounded-lg border border-outline-variant bg-surface p-6 text-body-md text-on-surface-variant">
                No active departments registered yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {departments.map((dept) => (
                  <Link
                    key={dept._id}
                    to={`/doctors?departmentId=${dept._id}`}
                    className="bg-surface rounded-lg border border-outline-variant p-5 hover:border-primary shadow-sm transition-colors duration-state-change flex items-start gap-4"
                  >
                    <span className="w-11 h-11 rounded-md bg-primary-container text-primary flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined" aria-hidden="true">
                        stethoscope
                      </span>
                    </span>
                    <div>
                      <h3 className="font-headline text-title-md text-on-surface">
                        {dept.name}
                      </h3>
                      <p className="font-body text-body-md text-on-surface-variant mt-0.5">
                        {dept.hospitalId?.name || dept.code}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* How SwiftMed Works */}
        <section id="about" className="max-w-7xl mx-auto px-6 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
                How SwiftMed Works
              </h2>
              <p className="font-body text-body-lg text-on-surface-variant mt-3">
                Designed for simplicity so anyone — even first-time smartphone
                users — can find care in three straightforward steps.
              </p>
            </div>
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="bg-surface-container-low rounded-lg border border-outline-variant p-6 flex flex-col gap-3">
                <span className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center font-headline text-title-md">
                  1
                </span>
                <h3 className="font-headline text-title-md text-on-surface">
                  Search Nearby Care
                </h3>
                <p className="font-body text-body-md text-on-surface-variant">
                  Find verified doctors and hospitals by city, hospital, or
                  specialization.
                </p>
              </div>
              <div className="bg-surface-container-low rounded-lg border border-outline-variant p-6 flex flex-col gap-3">
                <span className="w-10 h-10 rounded-full bg-secondary text-on-secondary flex items-center justify-center font-headline text-title-md">
                  2
                </span>
                <h3 className="font-headline text-title-md text-on-surface">
                  Pick a Time Slot
                </h3>
                <p className="font-body text-body-md text-on-surface-variant">
                  Book an exact appointment time without waiting in long hospital
                  queues.
                </p>
              </div>
              <div className="bg-surface-container-low rounded-lg border border-outline-variant p-6 flex flex-col gap-3">
                <span className="w-10 h-10 rounded-full bg-accent text-on-accent flex items-center justify-center font-headline text-title-md">
                  3
                </span>
                <h3 className="font-headline text-title-md text-on-surface">
                  Manage Appointments
                </h3>
                <p className="font-body text-body-md text-on-surface-variant">
                  Track upcoming visits and manage bookings from your Patient
                  Portal.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
