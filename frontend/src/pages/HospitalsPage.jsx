import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PublicHeader from "../components/PublicHeader";
import PublicFooter from "../components/PublicFooter";
import { getHospitalsApi } from "../services/api";

export default function HospitalsPage() {
  const [search, setSearch] = useState("");
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getHospitalsApi(search ? { search } : {})
      .then((res) => {
        if (active) setHospitals(res.data || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search]);

  return (
    <div className="min-h-screen flex flex-col bg-surface-secondary text-on-surface">
      <PublicHeader />

      <main className="flex-1">
        <section className="bg-surface border-b border-outline-variant">
          <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col gap-4">
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
              Hospitals Directory
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant">
              Browse registered hospitals, departments, and emergency facilities.
            </p>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by hospital name, city, district, or facility..."
              className="max-w-md px-4 py-2.5 rounded-md bg-surface-container-low border border-outline-variant font-body text-body-md focus:border-primary focus:outline-none"
            />
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-6 py-12">
          {loading ? (
            <p className="text-body-md text-on-surface-variant">
              Loading hospitals...
            </p>
          ) : hospitals.length === 0 ? (
            <div className="rounded-lg border border-outline-variant bg-surface p-8 text-center text-body-md text-on-surface-variant">
              No active hospitals found.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {hospitals.map((hospital) => (
                <article
                  key={hospital._id}
                  className="bg-surface rounded-lg border border-outline-variant p-6 shadow-sm flex flex-col justify-between gap-4"
                >
                  <div className="flex flex-col gap-2">
                    <span className="self-start px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-md">
                      {hospital.address?.city}, {hospital.address?.district}
                    </span>
                    <h2 className="font-headline text-title-lg text-on-surface">
                      {hospital.name}
                    </h2>
                    <p className="font-body text-body-md text-on-surface-variant">
                      {hospital.address?.street}, {hospital.address?.state} -{" "}
                      {hospital.address?.pincode}
                    </p>
                    <p className="font-mono text-mono-md text-on-surface">
                      Phone: {hospital.contact?.phone}
                    </p>
                    {hospital.departments?.length > 0 && (
                      <p className="font-body text-label-md text-on-surface-variant">
                        Departments:{" "}
                        {hospital.departments.map((d) => d.name).join(", ")}
                      </p>
                    )}
                  </div>
                  <Link
                    to={`/doctors?hospitalId=${hospital._id}`}
                    className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"
                  >
                    Browse Doctors
                  </Link>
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
