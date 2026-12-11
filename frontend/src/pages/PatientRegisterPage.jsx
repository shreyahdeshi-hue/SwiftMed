import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function PatientRegisterPage() {
  const [form, setForm] = useState({
    name: "",
    dob: "",
    gender: "Female",
    bloodGroup: "O+",
    phone: "",
    email: "",
    password: "",
    guardianName: "",
    guardianPhone: "",
    street: "",
    city: "",
    district: "",
    state: "Karnataka",
    pincode: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { registerPatient } = useAuth();
  const navigate = useNavigate();

  const updateField = (key) => (e) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    setSubmitting(true);
    try {
      await registerPatient({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
        dob: form.dob || undefined,
        gender: form.gender,
        bloodGroup: form.bloodGroup,
        address: {
          street: form.street.trim(),
          city: form.city.trim(),
          district: form.district.trim(),
          state: form.state.trim(),
          pincode: form.pincode.trim(),
        },
        guardian: {
          name: form.guardianName.trim(),
          phone: form.guardianPhone.trim(),
        },
      });
      navigate("/patient/dashboard", { replace: true });
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Registration failed. Please check your details and try again."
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
              <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                local_hospital
              </span>
            </div>
            <span className="font-headline text-title-lg text-on-surface">
              SwiftMed
            </span>
          </Link>
          <Link
            to="/login"
            className="font-label text-label-lg text-on-primary-container hover:underline"
          >
            Already registered? Login
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-10">
        <form
          onSubmit={handleSubmit}
          className="bg-surface rounded-xl border border-outline-variant p-6 sm:p-8 shadow-sm flex flex-col gap-6"
        >
          <div className="pb-6 border-b border-outline-variant">
            <h1 className="font-headline text-headline-md text-on-surface">
              Patient Registration
            </h1>
            <p className="font-body text-body-md text-on-surface-variant mt-1">
              Create your SwiftMed health profile to book doctors and manage
              appointments.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-md bg-emergency-container text-on-emergency-container px-4 py-3 text-body-md"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="sm:col-span-2 flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-on-surface">
                Full Name *
              </span>
              <input
                type="text"
                required
                value={form.name}
                onChange={updateField("name")}
                placeholder="Enter full name"
                className="px-4 py-3 rounded-md border border-outline-variant font-body text-body-md focus:border-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-on-surface">
                Date of Birth
              </span>
              <input
                type="date"
                value={form.dob}
                onChange={updateField("dob")}
                className="px-4 py-3 rounded-md border border-outline-variant font-body text-body-md focus:border-primary focus:outline-none"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-on-surface">
                Gender *
              </span>
              <select
                value={form.gender}
                onChange={updateField("gender")}
                className="px-4 py-3 rounded-md border border-outline-variant font-body text-body-md focus:border-primary focus:outline-none"
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-on-surface">
                Blood Group *
              </span>
              <select
                value={form.bloodGroup}
                onChange={updateField("bloodGroup")}
                className="px-4 py-3 rounded-md border border-outline-variant font-body text-body-md focus:border-primary focus:outline-none"
              >
                {["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"].map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-on-surface">
                Contact Number *
              </span>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={updateField("phone")}
                placeholder="9876543210"
                className="px-4 py-3 rounded-md border border-outline-variant font-body text-body-md focus:border-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-on-surface">
                Email Address *
              </span>
              <input
                type="email"
                required
                value={form.email}
                onChange={updateField("email")}
                placeholder="patient@example.com"
                className="px-4 py-3 rounded-md border border-outline-variant font-body text-body-md focus:border-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-on-surface">
                Password *
              </span>
              <input
                type="password"
                required
                minLength={8}
                value={form.password}
                onChange={updateField("password")}
                placeholder="Min. 8 characters"
                className="px-4 py-3 rounded-md border border-outline-variant font-body text-body-md focus:border-primary focus:outline-none"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-on-surface">
                Guardian Name
              </span>
              <input
                type="text"
                value={form.guardianName}
                onChange={updateField("guardianName")}
                placeholder="Family member / guardian"
                className="px-4 py-3 rounded-md border border-outline-variant font-body text-body-md focus:border-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-on-surface">
                Guardian Contact Number
              </span>
              <input
                type="tel"
                value={form.guardianPhone}
                onChange={updateField("guardianPhone")}
                placeholder="9876500000"
                className="px-4 py-3 rounded-md border border-outline-variant font-body text-body-md focus:border-primary focus:outline-none"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <label className="sm:col-span-2 flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-on-surface">
                Street / Village
              </span>
              <input
                type="text"
                value={form.street}
                onChange={updateField("street")}
                placeholder="House No, Village/Street"
                className="px-4 py-3 rounded-md border border-outline-variant font-body text-body-md focus:border-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-on-surface">
                City / Town
              </span>
              <input
                type="text"
                value={form.city}
                onChange={updateField("city")}
                placeholder="Mysuru"
                className="px-4 py-3 rounded-md border border-outline-variant font-body text-body-md focus:border-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-on-surface">
                District
              </span>
              <input
                type="text"
                value={form.district}
                onChange={updateField("district")}
                placeholder="Mysuru"
                className="px-4 py-3 rounded-md border border-outline-variant font-body text-body-md focus:border-primary focus:outline-none"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 px-6 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg transition-colors duration-state-change disabled:opacity-60"
          >
            {submitting ? "Creating Account..." : "Create Patient Account"}
          </button>
        </form>
      </main>
    </div>
  );
}
