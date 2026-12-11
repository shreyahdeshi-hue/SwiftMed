import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import SuperAdminLayout from "../layouts/SuperAdminLayout";
import {
  createSuperDepartmentApi,
  createSuperDeptAdminApi,
  createSuperHospitalApi,
  getSuperAuditLogsApi,
  getSuperDepartmentsApi,
  getSuperDeptAdminsApi,
  getSuperDoctorsApi,
  getSuperHospitalsApi,
  toggleSuperDeptAdminStatusApi,
  toggleSuperDoctorStatusApi,
} from "../services/api";

export default function SuperAdminManagePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") || "hospitals";

  const [hospitals, setHospitals] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [logs, setLogs] = useState([]);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const [hospForm, setHospForm] = useState({
    name: "",
    street: "",
    city: "",
    district: "",
    state: "Karnataka",
    pincode: "",
    phone: "",
    facilities: "24/7 Emergency, Pharmacy",
  });

  const [deptForm, setDeptForm] = useState({
    hospitalId: "",
    name: "",
    code: "",
    description: "",
  });

  const [adminForm, setAdminForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    hospitalId: "",
    departmentId: "",
  });

  const loadAll = useCallback(async () => {
    try {
      const [hRes, dRes, aRes, docRes, logRes] = await Promise.all([
        getSuperHospitalsApi(),
        getSuperDepartmentsApi(),
        getSuperDeptAdminsApi(),
        getSuperDoctorsApi(),
        getSuperAuditLogsApi(),
      ]);
      setHospitals(hRes.data || []);
      setDepartments(dRes.data || []);
      setAdmins(aRes.data || []);
      setDoctors(docRes.data || []);
      setLogs(logRes.data || []);
    } catch {
      setError("Failed to load platform management data.");
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCreateHospital = async (e) => {
    e.preventDefault();
    setMsg("");
    setError("");
    try {
      await createSuperHospitalApi({
        name: hospForm.name,
        address: {
          street: hospForm.street,
          city: hospForm.city,
          district: hospForm.district,
          state: hospForm.state,
          pincode: hospForm.pincode,
        },
        contact: { phone: hospForm.phone },
        facilities: hospForm.facilities,
      });
      setMsg("Hospital created successfully.");
      setHospForm({
        name: "",
        street: "",
        city: "",
        district: "",
        state: "Karnataka",
        pincode: "",
        phone: "",
        facilities: "24/7 Emergency, Pharmacy",
      });
      await loadAll();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to create hospital.");
    }
  };

  const handleCreateDept = async (e) => {
    e.preventDefault();
    setMsg("");
    setError("");
    try {
      await createSuperDepartmentApi(deptForm);
      setMsg("Department created successfully.");
      setDeptForm({ hospitalId: "", name: "", code: "", description: "" });
      await loadAll();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to create department.");
    }
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    setMsg("");
    setError("");
    try {
      await createSuperDeptAdminApi(adminForm);
      setMsg("Department Admin created and assigned.");
      setAdminForm({
        name: "",
        email: "",
        phone: "",
        password: "",
        hospitalId: "",
        departmentId: "",
      });
      await loadAll();
    } catch (err) {
      setError(
        err?.response?.data?.message || "Failed to assign Department Admin."
      );
    }
  };

  const filteredDeptsForAdmin = departments.filter(
    (d) => !adminForm.hospitalId || d.hospitalId?._id === adminForm.hospitalId
  );

  return (
    <SuperAdminLayout title="Platform Management">
      <div className="flex flex-col gap-6">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-outline-variant pb-3">
          {[
            ["hospitals", "Hospitals"],
            ["departments", "Departments"],
            ["admins", "Department Admins"],
            ["doctors", "All Doctors"],
            ["audit", "Audit Logs"],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setSearchParams({ tab: key })}
              className={`px-4 py-2 rounded-md font-label text-label-md ${
                activeTab === key
                  ? "bg-primary text-on-primary"
                  : "bg-surface border border-outline-variant text-on-surface-variant"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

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

        {/* Hospitals Tab */}
        {activeTab === "hospitals" && (
          <div className="flex flex-col gap-6">
            <form
              onSubmit={handleCreateHospital}
              className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
            >
              <input required placeholder="Hospital Name *" value={hospForm.name} onChange={(e) => setHospForm({ ...hospForm, name: e.target.value })} className="px-3 py-2.5 rounded-md border border-outline-variant text-body-md" />
              <input required placeholder="Street *" value={hospForm.street} onChange={(e) => setHospForm({ ...hospForm, street: e.target.value })} className="px-3 py-2.5 rounded-md border border-outline-variant text-body-md" />
              <input required placeholder="City *" value={hospForm.city} onChange={(e) => setHospForm({ ...hospForm, city: e.target.value })} className="px-3 py-2.5 rounded-md border border-outline-variant text-body-md" />
              <input required placeholder="District *" value={hospForm.district} onChange={(e) => setHospForm({ ...hospForm, district: e.target.value })} className="px-3 py-2.5 rounded-md border border-outline-variant text-body-md" />
              <input required placeholder="State *" value={hospForm.state} onChange={(e) => setHospForm({ ...hospForm, state: e.target.value })} className="px-3 py-2.5 rounded-md border border-outline-variant text-body-md" />
              <input required placeholder="PIN Code *" value={hospForm.pincode} onChange={(e) => setHospForm({ ...hospForm, pincode: e.target.value })} className="px-3 py-2.5 rounded-md border border-outline-variant text-body-md" />
              <input required placeholder="Contact Phone *" value={hospForm.phone} onChange={(e) => setHospForm({ ...hospForm, phone: e.target.value })} className="px-3 py-2.5 rounded-md border border-outline-variant text-body-md" />
              <button type="submit" className="px-4 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-lg">
                + Add Hospital
              </button>
            </form>

            <div className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm space-y-3">
              {hospitals.map((h) => (
                <div key={h._id} className="p-4 rounded-lg bg-surface-container-low border border-outline-variant flex flex-wrap justify-between gap-2">
                  <div>
                    <p className="font-label text-label-lg">{h.name}</p>
                    <p className="text-body-md text-on-surface-variant">{h.address?.city}, {h.address?.district} &bull; {h.contact?.phone}</p>
                  </div>
                  <span className="font-label text-label-md text-primary">
                    {h.departments?.length || 0} Departments
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Departments Tab */}
        {activeTab === "departments" && (
          <div className="flex flex-col gap-6">
            <form
              onSubmit={handleCreateDept}
              className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm grid grid-cols-1 sm:grid-cols-4 gap-4"
            >
              <select required value={deptForm.hospitalId} onChange={(e) => setDeptForm({ ...deptForm, hospitalId: e.target.value })} className="px-3 py-2.5 rounded-md border border-outline-variant text-body-md">
                <option value="">Select Hospital *</option>
                {hospitals.map((h) => (
                  <option key={h._id} value={h._id}>{h.name}</option>
                ))}
              </select>
              <input required placeholder="Department Name *" value={deptForm.name} onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })} className="px-3 py-2.5 rounded-md border border-outline-variant text-body-md" />
              <input required placeholder="Code (e.g. CARD) *" value={deptForm.code} onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })} className="px-3 py-2.5 rounded-md border border-outline-variant text-body-md" />
              <button type="submit" className="px-4 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-lg">
                + Add Department
              </button>
            </form>

            <div className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm space-y-3">
              {departments.map((d) => (
                <div key={d._id} className="p-4 rounded-lg bg-surface-container-low border border-outline-variant flex justify-between">
                  <div>
                    <p className="font-label text-label-lg">{d.name} ({d.code})</p>
                    <p className="text-body-md text-on-surface-variant">{d.hospitalId?.name}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Department Admins Tab */}
        {activeTab === "admins" && (
          <div className="flex flex-col gap-6">
            <form
              onSubmit={handleCreateAdmin}
              className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
            >
              <input required placeholder="Admin Name *" value={adminForm.name} onChange={(e) => setAdminForm({ ...adminForm, name: e.target.value })} className="px-3 py-2.5 rounded-md border border-outline-variant text-body-md" />
              <input required type="email" placeholder="Email *" value={adminForm.email} onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })} className="px-3 py-2.5 rounded-md border border-outline-variant text-body-md" />
              <input required placeholder="Phone *" value={adminForm.phone} onChange={(e) => setAdminForm({ ...adminForm, phone: e.target.value })} className="px-3 py-2.5 rounded-md border border-outline-variant text-body-md" />
              <input required type="password" minLength={8} placeholder="Password (min 8) *" value={adminForm.password} onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })} className="px-3 py-2.5 rounded-md border border-outline-variant text-body-md" />
              <select required value={adminForm.hospitalId} onChange={(e) => setAdminForm({ ...adminForm, hospitalId: e.target.value, departmentId: "" })} className="px-3 py-2.5 rounded-md border border-outline-variant text-body-md">
                <option value="">Select Hospital *</option>
                {hospitals.map((h) => (
                  <option key={h._id} value={h._id}>{h.name}</option>
                ))}
              </select>
              <select required value={adminForm.departmentId} onChange={(e) => setAdminForm({ ...adminForm, departmentId: e.target.value })} className="px-3 py-2.5 rounded-md border border-outline-variant text-body-md">
                <option value="">Select Department *</option>
                {filteredDeptsForAdmin.map((d) => (
                  <option key={d._id} value={d._id}>{d.name}</option>
                ))}
              </select>
              <div className="sm:col-span-2 lg:col-span-3 flex justify-end">
                <button type="submit" className="px-5 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-lg">
                  + Create &amp; Assign Dept Admin
                </button>
              </div>
            </form>

            <div className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm space-y-3">
              {admins.map((a) => (
                <div key={a._id} className="p-4 rounded-lg bg-surface-container-low border border-outline-variant flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-label text-label-lg">{a.userId?.name} ({a.userId?.email})</p>
                    <p className="text-body-md text-on-surface-variant">{a.departmentId?.name} &middot; {a.hospitalId?.name}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await toggleSuperDeptAdminStatusApi(a._id, !a.isActive);
                      await loadAll();
                    }}
                    className={`px-3.5 py-2 rounded-md font-label text-label-md ${
                      a.isActive ? "border border-warning text-warning" : "bg-accent text-on-accent"
                    }`}
                  >
                    {a.isActive ? "Deactivate" : "Activate"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* All Doctors Tab */}
        {activeTab === "doctors" && (
          <div className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm space-y-3">
            {doctors.map((doc) => (
              <div key={doc._id} className="p-4 rounded-lg bg-surface-container-low border border-outline-variant flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-label text-label-lg">{doc.userId?.name}</p>
                  <p className="text-body-md text-on-surface-variant">{doc.specialization} &middot; {doc.departmentId?.name} &middot; {doc.hospitalId?.name}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await toggleSuperDoctorStatusApi(doc._id, !doc.isActive);
                    await loadAll();
                  }}
                  className={`px-3.5 py-2 rounded-md font-label text-label-md ${
                    doc.isActive ? "border border-warning text-warning" : "bg-accent text-on-accent"
                  }`}
                >
                  {doc.isActive ? "Deactivate" : "Approve & Activate"}
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Audit Logs Tab */}
        {activeTab === "audit" && (
          <div className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm space-y-2">
            {logs.map((log) => (
              <div key={log._id} className="p-3 rounded-md bg-surface-container-low border border-outline-variant flex flex-wrap justify-between gap-2 text-body-md">
                <div>
                  <span className="font-mono text-label-md text-primary">{log.action}</span>{" "}
                  &bull; {log.resourceType} &bull; Actor: {log.actorId?.email || log.actorRole || "System"}
                </div>
                <span className={`font-label text-label-sm px-2 py-0.5 rounded-full ${log.outcome === "Denied" ? "bg-emergency-container text-on-emergency-container" : "bg-accent-container text-on-accent-container"}`}>
                  {log.outcome}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </SuperAdminLayout>
  );
}
