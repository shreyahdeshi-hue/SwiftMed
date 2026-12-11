import { useCallback, useEffect, useState } from "react";
import PatientLayout from "../layouts/PatientLayout";
import {
  downloadMedicalRecordApi,
  getMyMedicalRecordsApi,
  uploadMedicalRecordApi,
} from "../services/api";

export default function PatientMedicalRecordsPage() {
  const [records, setRecords] = useState([]);
  const [title, setTitle] = useState("");
  const [recordType, setRecordType] = useState("Lab Report");
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const loadRecords = useCallback(async () => {
    try {
      const res = await getMyMedicalRecordsApi();
      setRecords(res.data || []);
    } catch {
      setError("Failed to load medical records.");
    }
  }, []);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  const handleUpload = async (e) => {
    e.preventDefault();
    setMsg("");
    setError("");
    if (!file) {
      setError("Please select a PDF or image file.");
      return;
    }

    setUploading(true);
    try {
      const fileBase64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      await uploadMedicalRecordApi({
        title,
        recordType,
        originalName: file.name,
        mimeType: file.type,
        fileBase64,
      });

      setMsg("Medical record uploaded securely.");
      setTitle("");
      setFile(null);
      await loadRecords();
    } catch (err) {
      setError(err?.response?.data?.message || "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (rec) => {
    setError("");
    try {
      const response = await downloadMedicalRecordApi(rec._id);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", rec.originalName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      setError("Could not download medical record.");
    }
  };

  return (
    <PatientLayout title="Medical Records">
      <div className="flex flex-col gap-6">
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

        <form
          onSubmit={handleUpload}
          className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end"
        >
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Report Title *</span>
            <input
              required
              placeholder="e.g. Blood Sugar Fasting"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="px-3 py-2.5 rounded-md border border-outline-variant text-body-md"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Record Type</span>
            <select
              value={recordType}
              onChange={(e) => setRecordType(e.target.value)}
              className="px-3 py-2.5 rounded-md border border-outline-variant text-body-md"
            >
              <option>Lab Report</option>
              <option>Imaging / X-Ray</option>
              <option>Discharge Summary</option>
              <option>Other</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">
              File (PDF / Image, max 5MB) *
            </span>
            <input
              type="file"
              accept=".pdf,image/png,image/jpeg,image/webp"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="text-body-md"
            />
          </label>
          <button
            type="submit"
            disabled={uploading}
            className="px-5 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-lg disabled:opacity-60"
          >
            {uploading ? "Uploading..." : "Upload Record"}
          </button>
        </form>

        <section className="bg-surface rounded-xl border border-outline-variant p-6 shadow-sm space-y-3">
          <h2 className="font-headline text-title-lg">My Uploaded Records</h2>
          {records.length === 0 ? (
            <p className="text-body-md text-on-surface-variant">
              No medical records uploaded yet.
            </p>
          ) : (
            records.map((rec) => (
              <div
                key={rec._id}
                className="p-4 rounded-lg bg-surface-container-low border border-outline-variant flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <p className="font-label text-label-lg">{rec.title}</p>
                  <p className="text-body-md text-on-surface-variant">
                    {rec.recordType} &bull; {rec.originalName} &bull;{" "}
                    {Math.ceil(rec.fileSize / 1024)} KB
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDownload(rec)}
                  className="px-4 py-2 rounded-md border border-primary text-primary hover:bg-primary-container font-label text-label-md"
                >
                  Download
                </button>
              </div>
            ))
          )}
        </section>
      </div>
    </PatientLayout>
  );
}
