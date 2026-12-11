import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import PublicHeader from "../components/PublicHeader";
import PublicFooter from "../components/PublicFooter";
import {
  getDoctorsApi,
  getHospitalsApi,
  getSpecializationsApi,
} from "../services/api";

export default function FindDoctorsPage() {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [hospitalId, setHospitalId] = useState(
    searchParams.get("hospitalId") || ""
  );
  const [specialization, setSpecialization] = useState(
    searchParams.get("specialization") || ""
  );
  const [specQuery, setSpecQuery] = useState(
    searchParams.get("specialization") || ""
  );
  const [specOpen, setSpecOpen] = useState(false);
  const [specializations, setSpecializations] = useState([]);
  const specDropdownRef = useRef(null);
  const [city, setCity] = useState("");
  const [doctors, setDoctors] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getHospitalsApi()
      .then((res) => setHospitals(res.data || []))
      .catch(() => {});
    getSpecializationsApi()
      .then((res) => setSpecializations(res.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        specDropdownRef.current &&
        !specDropdownRef.current.contains(event.target)
      ) {
        setSpecOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredSpecializations = specializations.filter((item) =>
    item.toLowerCase().includes(specQuery.trim().toLowerCase())
  );

  const handleSelectSpecialization = (value) => {
    setSpecialization(value);
    setSpecQuery(value);
    setSpecOpen(false);
  };

  useEffect(() => {
    let active = true;
    const loadDoctors = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await getDoctorsApi({
          ...(search ? { search } : {}),
          ...(hospitalId ? { hospitalId } : {}),
          ...(specialization ? { specialization } : {}),
          ...(city ? { city } : {}),
          ...(searchParams.get("departmentId")
            ? { departmentId: searchParams.get("departmentId") }
            : {}),
        });
        if (active) setDoctors(res.data || []);
      } catch (err) {
        if (active) {
          setError(
            err?.response?.data?.message || "Failed to load doctors list."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadDoctors();
    return () => {
      active = false;
    };
  }, [search, hospitalId, specialization, city, searchParams]);

  return (
    <div className="min-h-screen flex flex-col bg-surface-secondary text-on-surface">
      <PublicHeader />

      <main className="flex-1">
        {/* Filter Header */}
        <section className="bg-surface border-b border-outline-variant">
          <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col gap-6">
            <div>
              <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
                Find Doctors
              </h1>
              <p className="font-body text-body-lg text-on-surface-variant mt-1">
                Search verified specialists by name, specialization, hospital,
                and location.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-surface-container-low p-4 rounded-lg border border-outline-variant">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search doctor or specialty..."
                aria-label="Search doctor or specialty"
                className="px-4 py-2.5 rounded-md bg-surface border border-outline-variant font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
              />
              <div ref={specDropdownRef} className="relative">
                <div className="relative flex items-center">
                  <input
                    type="text"
                    role="combobox"
                    aria-expanded={specOpen}
                    aria-autocomplete="list"
                    aria-label="Specialization"
                    value={specQuery}
                    onFocus={() => setSpecOpen(true)}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSpecQuery(val);
                      setSpecOpen(true);
                      if (!val.trim()) {
                        setSpecialization("");
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") {
                        setSpecOpen(false);
                      } else if (
                        e.key === "Enter" &&
                        filteredSpecializations.length > 0
                      ) {
                        e.preventDefault();
                        handleSelectSpecialization(filteredSpecializations[0]);
                      }
                    }}
                    placeholder="All Specializations"
                    className="w-full pl-4 pr-16 py-2.5 rounded-md bg-surface border border-outline-variant font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                  />
                  {specQuery && (
                    <button
                      type="button"
                      onClick={() => handleSelectSpecialization("")}
                      aria-label="Clear specialization"
                      className="absolute right-8 p-1 text-on-surface-variant hover:text-on-surface"
                    >
                      <span className="material-symbols-outlined text-base">
                        close
                      </span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setSpecOpen((prev) => !prev)}
                    aria-label="Toggle specialization dropdown"
                    className="absolute right-2 p-1 text-on-surface-variant hover:text-primary"
                  >
                    <span className="material-symbols-outlined text-lg">
                      {specOpen ? "expand_less" : "expand_more"}
                    </span>
                  </button>
                </div>

                {specOpen && (
                  <ul
                    role="listbox"
                    aria-label="Specialization options"
                    className="absolute left-0 right-0 mt-1 max-h-60 overflow-y-auto rounded-md bg-surface border border-outline-variant shadow-lg z-30 py-1"
                  >
                    <li>
                      <button
                        type="button"
                        role="option"
                        aria-selected={specialization === ""}
                        onClick={() => handleSelectSpecialization("")}
                        className={`w-full text-left px-4 py-2 font-body text-body-md hover:bg-surface-container-low ${
                          specialization === ""
                            ? "bg-primary-container text-primary font-label"
                            : "text-on-surface"
                        }`}
                      >
                        All Specializations
                      </button>
                    </li>
                    {filteredSpecializations.length === 0 ? (
                      <li className="px-4 py-2 font-body text-body-sm text-on-surface-variant">
                        No matching specialization
                      </li>
                    ) : (
                      filteredSpecializations.map((spec) => (
                        <li key={spec}>
                          <button
                            type="button"
                            role="option"
                            aria-selected={specialization === spec}
                            onClick={() => handleSelectSpecialization(spec)}
                            className={`w-full text-left px-4 py-2 font-body text-body-md hover:bg-surface-container-low ${
                              specialization === spec
                                ? "bg-primary-container text-primary font-label"
                                : "text-on-surface"
                            }`}
                          >
                            {spec}
                          </button>
                        </li>
                      ))
                    )}
                  </ul>
                )}
              </div>
              <select
                value={hospitalId}
                onChange={(e) => setHospitalId(e.target.value)}
                aria-label="Hospital"
                className="px-4 py-2.5 rounded-md bg-surface border border-outline-variant font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
              >
                <option value="">All Hospitals</option>
                {hospitals.map((h) => (
                  <option key={h._id} value={h._id}>
                    {h.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City / Town (e.g. Mysuru)"
                aria-label="City"
                className="px-4 py-2.5 rounded-md bg-surface border border-outline-variant font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* Doctor Cards */}
        <section className="max-w-7xl mx-auto px-6 py-12">
          {loading ? (
            <p className="text-body-md text-on-surface-variant">
              Loading verified doctors...
            </p>
          ) : error ? (
            <div className="rounded-lg bg-emergency-container text-on-emergency-container p-4 text-body-md">
              {error}
            </div>
          ) : doctors.length === 0 ? (
            <div className="rounded-lg border border-outline-variant bg-surface p-8 text-center text-body-md text-on-surface-variant">
              No verified active doctors matched your filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              {doctors.map((doctor) => (
                <article
                  key={doctor._id}
                  className="bg-surface rounded-lg border border-outline-variant p-6 shadow-sm flex flex-col justify-between gap-5 h-full"
                >
                  <div className="flex flex-col sm:flex-row items-start gap-5">
                    <div className="w-20 h-20 rounded-lg bg-primary-container text-primary flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-4xl">
                        person
                      </span>
                    </div>
                    <div className="flex-1 flex flex-col gap-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="font-headline text-title-lg text-on-surface">
                          {doctor.userId?.name || "Doctor"}
                        </h2>
                        <span className="px-2.5 py-1 rounded-full bg-accent-container text-on-accent-container font-label text-label-md">
                          Verified
                        </span>
                      </div>
                      <p className="font-label text-label-lg text-primary">
                        {doctor.specialization} &middot;{" "}
                        {(doctor.qualifications || []).join(", ")}
                      </p>
                      <p className="font-body text-body-md text-on-surface-variant">
                        {doctor.experienceYears ?? 0} Years Experience &middot;{" "}
                        {doctor.hospitalId?.name || "Hospital"}
                        {doctor.hospitalId?.address?.city
                          ? `, ${doctor.hospitalId.address.city}`
                          : ""}
                      </p>
                      <p className="font-body text-label-md text-on-surface-variant">
                        Department: {doctor.departmentId?.name || "General"}
                      </p>
                      <div className="flex flex-wrap items-center gap-4 pt-2">
                        <span className="font-mono text-mono-md text-on-surface tabular-nums">
                          Fee: &#8377;{doctor.consultationFee}
                        </span>
                        <span className="font-body text-body-md text-on-surface-variant">
                          Days:{" "}
                          {(doctor.availability?.workingDays || []).join(", ") ||
                            "Mon–Sat"}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-outline-variant flex justify-end">
                    <Link
                      to={`/patient/book?doctorId=${doctor._id}`}
                      className="px-5 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg transition-colors duration-state-change"
                    >
                      Book Appointment
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
