import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  getDepartmentsApi,
  getHospitalsApi,
  registerDoctorApi,
} from "../services/api";

export default function DoctorRegisterPage() {
  const [hospitals, setHospitals] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    hospitalId: "",
    departmentId: "",
    qualifications: "MBBS, MD",
    specialization: "",
    registrationNumber: "",
    experienceYears: 1,
    consultationFee: 500,
    bio: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    Promise.all([getHospitalsApi(), getDepartmentsApi()])
      .then(([hRes, dRes]) => {
        setHospitals(hRes.data || []);
        setDepartments(dRes.data || []);
      })
      .catch(() => {});
  }, []);

  const filteredDepts = departments.filter(
    (d) => !form.hospitalId || d.hospitalId?._id === form.hospitalId
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await registerDoctorApi({
        ...form,
        qualifications: form.qualifications
          .split(",")
          .map((q) => q.trim())
          .filter(Boolean),
        experienceYears: Number(form.experienceYears) || 0,
        consultationFee: Number(form.consultationFee) || 0,
      });
      setSubmitted(true);
    } catch (err) {
      setError(
        err?.response?.data?.message || "Doctor registration failed."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface-secondary text-on-surface">
      <header className="bg-surface border-b border-outline-variant">
        <div className="max-w-5xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-primary text-on-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-2xl">local_hospital</span>
            </div>
            <span className="font-headline text-title-lg text-on-surface">
              SwiftMed
            </span>
          </Link>
          <Link
            to="/doctor/login"
            className="font-label text-label-lg text-on-primary-container hover:underline"
          >
            Already approved? Doctor Login
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-10">
        {submitted ? (
          <div className="bg-surface rounded-xl border border-outline-variant p-8 shadow-sm text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center">
              <span className="material-symbols-outlined text-3xl">verified_user</span>
            </div>
            <h1 className="font-headline text-headline-sm text-on-surface">
              Registration Submitted for Approval
            </h1>
            <p className="font-body text-body-md text-on-surface-variant max-w-lg mx-auto">
              Your doctor account has been created with inactive status. An
              authorized Department Admin or Super Admin must verify and activate
              your account before you can sign in.
            </p>
            <Link
              to="/portals"
              className="inline-block px-6 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-lg"
            >
              Return to Portals
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-surface rounded-xl border border-outline-variant p-6 sm:p-8 shadow-sm flex flex-col gap-5"
          >
            <div className="pb-4 border-b border-outline-variant">
              <h1 className="font-headline text-headline-md text-on-surface">
                Doctor Registration
              </h1>
              <p className="font-body text-body-md text-on-surface-variant mt-1">
                Submit your medical credentials for department verification.
              </p>
            </div>

            {error && (
              <div className="rounded-md bg-emergency-container text-on-emergency-container px-4 py-3 text-body-md">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input required placeholder="Full Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-4 py-3 rounded-md border border-outline-variant text-body-md" />
              <input required type="email" placeholder="Medical Email *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="px-4 py-3 rounded-md border border-outline-variant text-body-md" />
              <input required type="tel" placeholder="Phone Number *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="px-4 py-3 rounded-md border border-outline-variant text-body-md" />
              <input required type="password" minLength={8} placeholder="Password (min 8 chars) *" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="px-4 py-3 rounded-md border border-outline-variant text-body-md" />
              <select required value={form.hospitalId} onChange={(e) => setForm({ ...form, hospitalId: e.target.value, departmentId: "" })} className="px-4 py-3 rounded-md border border-outline-variant text-body-md">
                <option value="">Select Hospital *</option>
                {hospitals.map((h) => (
                  <option key={h._id} value={h._id}>{h.name}</option>
                ))}
              </select>
              <select required value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })} className="px-4 py-3 rounded-md border border-outline-variant text-body-md">
                <option value="">Select Department *</option>
                {filteredDepts.map((d) => (
                  <option key={d._id} value={d._id}>{d.name}</option>
                ))}
              </select>
              <input required placeholder="Specialization *" value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} className="px-4 py-3 rounded-md border border-outline-variant text-body-md" />
              <input required placeholder="Qualifications (comma-separated) *" value={form.qualifications} onChange={(e) => setForm({ ...form, qualifications: e.target.value })} className="px-4 py-3 rounded-md border border-outline-variant text-body-md" />
              <input required placeholder="Medical Registration No *" value={form.registrationNumber} onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })} className="px-4 py-3 rounded-md border border-outline-variant text-body-md" />
              <input required type="number" min={0} placeholder="Consultation Fee (INR) *" value={form.consultationFee} onChange={(e) => setForm({ ...form, consultationFee: e.target.value })} className="px-4 py-3 rounded-md border border-outline-variant text-body-md" />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg disabled:opacity-60"
            >
              {submitting ? "Submitting..." : "Register as Doctor"}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
