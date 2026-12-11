import { useEffect, useState } from "react";
import PatientLayout from "../layouts/PatientLayout";
import { useAuth } from "../context/AuthContext";
import {
  getPatientProfileApi,
  updatePatientProfileApi,
} from "../services/api";

export default function PatientProfilePage() {
  const { refreshUser } = useAuth();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    gender: "Female",
    bloodGroup: "O+",
    street: "",
    city: "",
    district: "",
    state: "",
    pincode: "",
    guardianName: "",
    guardianRelationship: "",
    guardianPhone: "",
    allergies: "",
    chronicConditions: "",
    familyHistory: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    getPatientProfileApi()
      .then((res) => {
        const u = res.data?.user || {};
        const p = res.data?.patient || {};
        setForm({
          name: u.name || "",
          phone: u.phone || "",
          gender: p.gender || "Female",
          bloodGroup: p.bloodGroup || "O+",
          street: p.address?.street || "",
          city: p.address?.city || "",
          district: p.address?.district || "",
          state: p.address?.state || "",
          pincode: p.address?.pincode || "",
          guardianName: p.guardian?.name || "",
          guardianRelationship: p.guardian?.relationship || "",
          guardianPhone: p.guardian?.phone || "",
          allergies: (p.medicalHistory?.allergies || []).join(", "),
          chronicConditions: (p.medicalHistory?.chronicConditions || []).join(
            ", "
          ),
          familyHistory: p.medicalHistory?.familyHistory || "",
        });
      })
      .catch(() => setError("Failed to load profile."))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setMsg("");
    setError("");
    setSaving(true);
    try {
      const splitList = (str) =>
        str
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

      await updatePatientProfileApi({
        name: form.name,
        phone: form.phone,
        gender: form.gender,
        bloodGroup: form.bloodGroup,
        address: {
          street: form.street,
          city: form.city,
          district: form.district,
          state: form.state,
          pincode: form.pincode,
        },
        guardian: {
          name: form.guardianName,
          relationship: form.guardianRelationship,
          phone: form.guardianPhone,
        },
        medicalHistory: {
          allergies: splitList(form.allergies),
          chronicConditions: splitList(form.chronicConditions),
          familyHistory: form.familyHistory,
        },
      });
      await refreshUser();
      setMsg("Profile, guardian info, and medical history updated.");
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <PatientLayout title="My Profile & Medical History">
      {loading ? (
        <p className="text-body-md text-on-surface-variant">Loading profile...</p>
      ) : (
        <form
          onSubmit={handleSave}
          className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm space-y-6"
        >
          {msg && (
            <div className="rounded-md bg-accent-container text-on-accent-container px-4 py-3 text-body-md">
              {msg}
            </div>
          )}
          {error && (
            <div className="rounded-md bg-emergency-container text-on-emergency-container px-4 py-3 text-body-md">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Full Name</span>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-3 py-2 rounded-md border border-outline-variant text-body-md" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Phone</span>
              <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="px-3 py-2 rounded-md border border-outline-variant text-body-md" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Gender</span>
              <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} className="px-3 py-2 rounded-md border border-outline-variant text-body-md">
                <option>Female</option>
                <option>Male</option>
                <option>Other</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Blood Group</span>
              <select value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })} className="px-3 py-2 rounded-md border border-outline-variant text-body-md">
                {["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"].map((bg) => (
                  <option key={bg}>{bg}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-outline-variant">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Guardian Name</span>
              <input value={form.guardianName} onChange={(e) => setForm({ ...form, guardianName: e.target.value })} className="px-3 py-2 rounded-md border border-outline-variant text-body-md" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Relationship</span>
              <input value={form.guardianRelationship} onChange={(e) => setForm({ ...form, guardianRelationship: e.target.value })} className="px-3 py-2 rounded-md border border-outline-variant text-body-md" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Guardian Phone</span>
              <input value={form.guardianPhone} onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })} className="px-3 py-2 rounded-md border border-outline-variant text-body-md" />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-outline-variant">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">
                Allergies (comma-separated)
              </span>
              <input value={form.allergies} onChange={(e) => setForm({ ...form, allergies: e.target.value })} placeholder="Penicillin, Dust" className="px-3 py-2 rounded-md border border-outline-variant text-body-md" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">
                Chronic Conditions (comma-separated)
              </span>
              <input value={form.chronicConditions} onChange={(e) => setForm({ ...form, chronicConditions: e.target.value })} placeholder="Hypertension, Diabetes" className="px-3 py-2 rounded-md border border-outline-variant text-body-md" />
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-lg disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </form>
      )}
    </PatientLayout>
  );
}
