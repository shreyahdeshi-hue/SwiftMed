import { useCallback, useEffect, useState } from "react";
import DepartmentAdminLayout from "../layouts/DepartmentAdminLayout";
import {
  addDeptDoctorApi,
  deleteDeptDoctorApi,
  getDeptDoctorsApi,
  toggleDeptDoctorStatusApi,
} from "../services/api";

const INITIAL_FORM = {
  name: "",
  email: "",
  phone: "",
  password: "",
  qualifications: "MBBS",
  specialization: "",
  registrationNumber: "",
  experienceYears: 1,
  consultationFee: 500,
};

export default function DepartmentDoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadDoctors = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getDeptDoctorsApi();
      setDoctors(res.data || []);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load doctors.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDoctors();
  }, [loadDoctors]);

  const handleAddDoctor = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);
    try {
      await addDeptDoctorApi(form);
      setMessage("Doctor added and activated in your department.");
      setForm(INITIAL_FORM);
      setShowAdd(false);
      await loadDoctors();
    } catch (err) {
      setError(err?.response?.data?.message || "Could not add doctor.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (doc) => {
    setError("");
    setMessage("");
    try {
      await toggleDeptDoctorStatusApi(doc._id, !doc.isActive);
      setMessage(
        `Doctor ${!doc.isActive ? "activated" : "deactivated"} successfully.`
      );
      await loadDoctors();
    } catch (err) {
      setError(err?.response?.data?.message || "Status update failed.");
    }
  };

  const handleDelete = async (doc) => {
    setError("");
    setMessage("");
    try {
      await deleteDeptDoctorApi(doc._id);
      setMessage("Doctor removed from department.");
      await loadDoctors();
    } catch (err) {
      setError(err?.response?.data?.message || "Could not remove doctor.");
    }
  };

  return (
    <DepartmentAdminLayout title="Manage Doctors">
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="font-body text-body-md text-on-surface-variant">
            Approve, add, activate, deactivate, or remove doctors strictly
            within your assigned department.
          </p>
          <button
            type="button"
            onClick={() => setShowAdd((prev) => !prev)}
            className="px-5 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"
          >
            {showAdd ? "Close Form" : "+ Add Doctor"}
          </button>
        </div>

        {message && (
          <div className="rounded-md bg-accent-container text-on-accent-container px-4 py-3 text-body-md">
            {message}
          </div>
        )}
        {error && (
          <div className="rounded-md bg-emergency-container text-on-emergency-container px-4 py-3 text-body-md">
            {error}
          </div>
        )}

        {showAdd && (
          <form
            onSubmit={handleAddDoctor}
            className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            <input
              type="text"
              required
              placeholder="Full Name *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="px-3.5 py-2.5 rounded-md border border-outline-variant text-body-md"
            />
            <input
              type="email"
              required
              placeholder="Email *"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="px-3.5 py-2.5 rounded-md border border-outline-variant text-body-md"
            />
            <input
              type="tel"
              required
              placeholder="Phone *"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="px-3.5 py-2.5 rounded-md border border-outline-variant text-body-md"
            />
            <input
              type="password"
              required
              minLength={8}
              placeholder="Password (min 8 chars) *"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="px-3.5 py-2.5 rounded-md border border-outline-variant text-body-md"
            />
            <input
              type="text"
              required
              placeholder="Specialization *"
              value={form.specialization}
              onChange={(e) =>
                setForm({ ...form, specialization: e.target.value })
              }
              className="px-3.5 py-2.5 rounded-md border border-outline-variant text-body-md"
            />
            <input
              type="text"
              required
              placeholder="Qualifications (e.g. MBBS, MD) *"
              value={form.qualifications}
              onChange={(e) =>
                setForm({ ...form, qualifications: e.target.value })
              }
              className="px-3.5 py-2.5 rounded-md border border-outline-variant text-body-md"
            />
            <input
              type="text"
              required
              placeholder="Registration No *"
              value={form.registrationNumber}
              onChange={(e) =>
                setForm({ ...form, registrationNumber: e.target.value })
              }
              className="px-3.5 py-2.5 rounded-md border border-outline-variant text-body-md"
            />
            <input
              type="number"
              min={0}
              placeholder="Experience (Years)"
              value={form.experienceYears}
              onChange={(e) =>
                setForm({ ...form, experienceYears: e.target.value })
              }
              className="px-3.5 py-2.5 rounded-md border border-outline-variant text-body-md"
            />
            <input
              type="number"
              min={0}
              required
              placeholder="Consultation Fee (INR) *"
              value={form.consultationFee}
              onChange={(e) =>
                setForm({ ...form, consultationFee: e.target.value })
              }
              className="px-3.5 py-2.5 rounded-md border border-outline-variant text-body-md"
            />
            <div className="sm:col-span-2 lg:col-span-3 flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-lg disabled:opacity-60"
              >
                {submitting ? "Adding..." : "Save Doctor"}
              </button>
            </div>
          </form>
        )}

        <section className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm">
          {loading ? (
            <p className="text-body-md text-on-surface-variant">
              Loading department doctors...
            </p>
          ) : doctors.length === 0 ? (
            <p className="text-body-md text-on-surface-variant">
              No doctors found in this department.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {doctors.map((doc) => (
                <div
                  key={doc._id}
                  className="p-4 rounded-lg bg-surface-container-low border border-outline-variant flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-headline text-title-md text-on-surface">
                        {doc.userId?.name}
                      </h3>
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                          doc.isActive && doc.isVerified
                            ? "bg-accent-container text-on-accent-container"
                            : "bg-warning-container text-on-warning-container"
                        }`}
                      >
                        {doc.isActive && doc.isVerified
                          ? "Active"
                          : "Pending / Inactive"}
                      </span>
                    </div>
                    <p className="font-body text-body-md text-on-surface-variant">
                      {doc.specialization} &middot;{" "}
                      {(doc.qualifications || []).join(", ")} &bull; Reg:{" "}
                      {doc.registrationNumber} &bull; Fee: &#8377;
                      {doc.consultationFee}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggle(doc)}
                      className={`px-3.5 py-2 rounded-md font-label text-label-md ${
                        doc.isActive
                          ? "border border-warning text-warning hover:bg-warning-container"
                          : "bg-accent text-on-accent"
                      }`}
                    >
                      {doc.isActive ? "Deactivate" : "Approve & Activate"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(doc)}
                      className="px-3.5 py-2 rounded-md border border-emergency text-emergency hover:bg-emergency-container font-label text-label-md"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </DepartmentAdminLayout>
  );
}
